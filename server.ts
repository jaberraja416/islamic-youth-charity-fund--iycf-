import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  extractAuthUser,
  hashPassword,
  requireAdminOnly,
  requireManagementAccess,
  requireMemberAccess,
  signAuthToken,
  verifyAuthToken,
  verifyPasswordHash,
  verifyPlainPasscode,
  type AuthRequest,
  type AuthUser,
} from './src/server/auth.ts';
import {
  appendAuditLog,
  getState,
  resetDemoState,
  sanitizeText,
  sanitizeUrl,
  saveState,
} from './src/server/store.ts';
import type { Member, WafathAnnouncement } from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);

const ALLOWED_PST_DESIGNATIONS = new Set(['President', 'Secretary', 'Trustee']);
const ALLOWED_VIDEO_EXTS = new Set(['mp4', 'webm', 'mov']);
const VIDEO_MIME_BY_EXT: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};
const inMemoryDemoVideos = new Map<string, { buf: Buffer; mime: string }>();

interface SseClient {
  id: string;
  res: Response;
  userSub: string;
}

const sseClients = new Set<SseClient>();

function broadcastNotification(eventName: string, payload: unknown): number {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  let delivered = 0;
  for (const client of sseClients) {
    try {
      client.res.write(serialized);
      delivered += 1;
    } catch {
      sseClients.delete(client);
    }
  }
  return delivered;
}

function hasManagementAccess(user: AuthUser | null): boolean {
  return Boolean(user && (user.role === 'admin' || user.role === 'pst'));
}

function normalizePstDesignation(raw: unknown): string {
  if (typeof raw === 'string' && ALLOWED_PST_DESIGNATIONS.has(raw.trim())) {
    return raw.trim();
  }
  return 'President';
}

function redactMembersForPublic(members: Member[], isManager: boolean): Member[] {
  if (isManager) return members;
  return members.map((m) =>
    m.publicConsent
      ? m
      : {
          ...m,
          age: null,
          maritalStatus: 'Private',
          mobile: null,
        }
  );
}

function getAuthStatus(authUser: AuthUser | null) {
  const envAdminPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
  const envPstPass = process.env.PST_PASSCODE?.trim() ?? '';
  const state = getState();
  return {
    envPasscodeConfigured: envAdminPass.length > 0,
    envPstPasscodeConfigured: envPstPass.length > 0,
    adminClaimed: Boolean(state.adminPasswordHash),
    pstClaimed: Boolean(state.pstPasswordHash),
    isAuthenticated: Boolean(authUser),
    role: authUser?.role ?? null,
    userName: authUser?.sub ?? null,
    memberId: authUser?.memberId ?? null,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Serve uploaded Bayan demo videos from memory (zero disk/database storage)
  app.get('/uploads/videos/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    const ext = path.extname(rawName).slice(1).toLowerCase();
    if (!rawName || rawName !== req.params.filename || !ALLOWED_VIDEO_EXTS.has(ext)) {
      res.status(400).json({ error: 'Invalid video filename.' });
      return;
    }
    const stored = inMemoryDemoVideos.get(rawName);
    if (!stored) {
      res.status(404).json({ error: 'Demo video clip not found.' });
      return;
    }
    res.setHeader('Content-Type', stored.mime);
    res.setHeader('Content-Length', String(stored.buf.length));
    res.send(stored.buf);
  });

  // Bootstrap payload: return only login-gate branding before authentication; unlock all portals once signed in
  app.get('/api/bootstrap', (req, res) => {
    const authUser = extractAuthUser(req);
    const state = getState();

    if (!authUser) {
      res.json({
        organization: {
          ...state.organization,
          upiId: '',
        },
        prayerTimings: [],
        bayanVideos: [],
        achievements: [],
        charityProjects: [],
        contributions: [],
        transactions: [],
        auditLogs: [],
        members: [],
        leadership: [],
        announcements: [],
        wafathAnnouncements: [],
        advertisements: [],
        mapsApiKey: '',
        auth: getAuthStatus(null),
      });
      return;
    }

    const isManager = hasManagementAccess(authUser);
    const mapsApiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ||
      process.env.GOOGLE_MAPS_API_KEY?.trim() ||
      '';

    res.json({
      organization: state.organization,
      prayerTimings: state.prayerTimings,
      bayanVideos: state.bayanVideos,
      achievements: state.achievements,
      charityProjects: state.charityProjects,
      contributions: isManager
        ? state.contributions
        : state.contributions.map((c) => ({
            ...c,
            donorPhone: 'Private',
          })),
      transactions: state.transactions,
      auditLogs: state.auditLogs,
      members: redactMembersForPublic(state.members, isManager),
      leadership: state.leadership,
      announcements: state.announcements,
      wafathAnnouncements: state.wafathAnnouncements,
      advertisements: isManager
        ? state.advertisements
        : state.advertisements.filter((a) => a.active),
      mapsApiKey,
      auth: getAuthStatus(authUser),
    });
  });

  // Real-time Push Notification Stream (SSE) for all authenticated users
  app.get('/api/notifications/stream', (req, res) => {
    const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const authUser = queryToken ? verifyAuthToken(queryToken) : extractAuthUser(req);
    if (!authUser) {
      res.status(401).json({ error: 'Authentication required for live notification stream.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const client: SseClient = {
      id: crypto.randomBytes(6).toString('hex'),
      res,
      userSub: authUser.sub,
    };
    sseClients.add(client);

    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, activeUsers: sseClients.size })}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(client);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(client);
    });
  });

  // Auth status & multi-role authentication (Admin, PST, General Member, General Public)
  app.get('/api/auth/status', (req, res) => {
    res.json(getAuthStatus(extractAuthUser(req)));
  });

  // 0. 1-Click Demo Login (for previewing any role with pre-seeded dummy data)
  app.post('/api/auth/demo', (req, res) => {
    const role = req.body?.role;

    if (role === 'admin') {
      const token = signAuthToken('IYCF Demo Admin', 'admin');
      res.json({
        token,
        auth: getAuthStatus({ sub: 'IYCF Demo Admin', role: 'admin' }),
      });
      return;
    }

    if (role === 'pst') {
      const designation = normalizePstDesignation(req.body?.designation);
      const subject = `PST (${designation})`;
      const token = signAuthToken(subject, 'pst');
      res.json({
        token,
        auth: getAuthStatus({ sub: subject, role: 'pst' }),
      });
      return;
    }

    if (role === 'member') {
      const state = getState();
      const demoMember = state.members.find((m) => m.id === 'mem-4') || state.members[0];
      if (!demoMember) {
        res.status(404).json({ error: 'No demo member profile available.' });
        return;
      }
      const token = signAuthToken(demoMember.name, 'member', demoMember.id);
      res.json({
        token,
        auth: getAuthStatus({ sub: demoMember.name, role: 'member', memberId: demoMember.id }),
      });
      return;
    }

    if (role === 'public') {
      const state = getState();
      const demoVisitor = state.publicAccounts[0]?.name || 'Demo Community Visitor';
      const token = signAuthToken(demoVisitor, 'public');
      res.json({
        token,
        auth: getAuthStatus({ sub: demoVisitor, role: 'public' }),
      });
      return;
    }

    res.status(400).json({ error: 'Invalid demo role selected.' });
  });

  // 1. Admin setup & sign-in
  app.post('/api/auth/setup', (req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
    const state = getState();

    if (envPass.length > 0) {
      res.status(409).json({
        error: 'An administrator passcode is already configured via environment secrets.',
      });
      return;
    }
    if (state.adminPasswordHash) {
      res.status(409).json({
        error: 'Admin access has already been claimed. Please sign in with your password.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    state.adminPasswordHash = hashPassword(password);
    appendAuditLog(state, {
      actor: 'System',
      action: 'CLAIM_ADMIN',
      entityType: 'auth',
      entityId: 'admin',
      summary: 'First-run administrator password claimed.',
    });
    saveState(state);

    const token = signAuthToken('IYCF Admin', 'admin');
    res.status(201).json({
      token,
      auth: getAuthStatus({ sub: 'IYCF Admin', role: 'admin' }),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim() ?? '';
    const state = getState();

    let valid = false;
    if (envPass.length > 0) {
      valid = verifyPlainPasscode(password, envPass);
    } else if (state.adminPasswordHash) {
      valid = verifyPasswordHash(password, state.adminPasswordHash);
    } else {
      res.status(400).json({ error: 'Admin access has not been initialized yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = signAuthToken('IYCF Admin', 'admin');
    res.json({
      token,
      auth: getAuthStatus({ sub: 'IYCF Admin', role: 'admin' }),
    });
  });

  // 2. PST (President / Secretary / Trustee) setup & sign-in
  app.post('/api/auth/pst/setup', (req, res) => {
    const envPstPass = process.env.PST_PASSCODE?.trim() ?? '';
    const state = getState();

    if (envPstPass.length > 0) {
      res.status(409).json({
        error: 'A PST passcode is already configured via environment secrets.',
      });
      return;
    }
    if (state.pstPasswordHash) {
      res.status(409).json({
        error: 'PST access has already been initialized. Please sign in with the PST passcode.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const designation = normalizePstDesignation(req.body?.designation);
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'PST password must be between 6 and 128 characters.' });
      return;
    }

    state.pstPasswordHash = hashPassword(password);
    const subject = `PST (${designation})`;
    appendAuditLog(state, {
      actor: 'System',
      action: 'CLAIM_PST',
      entityType: 'auth',
      entityId: 'pst',
      summary: `First-run PST (President/Secretary/Trustee) access claimed by ${subject}.`,
    });
    saveState(state);

    const token = signAuthToken(subject, 'pst');
    res.status(201).json({
      token,
      auth: getAuthStatus({ sub: subject, role: 'pst' }),
    });
  });

  app.post('/api/auth/pst/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const designation = normalizePstDesignation(req.body?.designation);
    if (!password) {
      res.status(400).json({ error: 'PST passcode is required.' });
      return;
    }

    const envPstPass = process.env.PST_PASSCODE?.trim() ?? '';
    const state = getState();

    let valid = false;
    if (envPstPass.length > 0) {
      valid = verifyPlainPasscode(password, envPstPass);
    } else if (state.pstPasswordHash) {
      valid = verifyPasswordHash(password, state.pstPasswordHash);
    } else {
      res.status(400).json({ error: 'PST passcode has not been initialized yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid PST passcode.' });
      return;
    }

    const subject = `PST (${designation})`;
    const token = signAuthToken(subject, 'pst');
    res.json({
      token,
      auth: getAuthStatus({ sub: subject, role: 'pst' }),
    });
  });

  // Admin-only route to set or rotate PST passcode from inside the console
  app.put('/api/admin/pst-passcode', requireAdminOnly, (req: AuthRequest, res) => {
    const envPstPass = process.env.PST_PASSCODE?.trim() ?? '';
    if (envPstPass.length > 0) {
      res.status(409).json({
        error: 'PST_PASSCODE is managed via environment secrets.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'New PST passcode must be between 6 and 128 characters.' });
      return;
    }
    const state = getState();
    state.pstPasswordHash = hashPassword(password);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Admin',
      action: 'UPDATE_PST_PASSCODE',
      entityType: 'auth',
      entityId: 'pst',
      summary: 'Administrator updated the PST office bearers passcode.',
    });
    saveState(state);
    res.json({ ok: true, pstClaimed: true });
  });

  // 3. IYCF Member Registration (with all required Member details) & Sign-in
  app.post('/api/auth/member/register', (req, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const ageNum = Number(req.body?.age);
    const maritalRaw = req.body?.maritalStatus;
    const maritalStatus =
      maritalRaw === 'Married' || maritalRaw === 'Unmarried' ? maritalRaw : null;
    const profession = sanitizeText(req.body?.profession, 100);
    const mobileRaw = sanitizeText(req.body?.mobile, 25);
    const mobileNormalized = mobileRaw.replace(/[^\d+]/g, '');
    const committeeRole = sanitizeText(req.body?.committeeRole, 80) || 'Member';
    const joinedYear = sanitizeText(req.body?.joinedYear, 10) || String(new Date().getFullYear());
    const publicConsent = Boolean(req.body?.publicConsent);
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!name) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (!Number.isFinite(ageNum) || ageNum < 16 || ageNum > 110) {
      res.status(400).json({ error: 'Valid age (16–110) is required.' });
      return;
    }
    if (!maritalStatus) {
      res.status(400).json({ error: 'Marital status (Married or Unmarried) is required.' });
      return;
    }
    if (!profession) {
      res.status(400).json({ error: 'Profession / occupation is required.' });
      return;
    }
    if (mobileNormalized.length < 7) {
      res.status(400).json({ error: 'A valid mobile number is required.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const state = getState();
    const existing = state.memberAccounts.find(
      (acc) => acc.mobile.replace(/[^\d+]/g, '') === mobileNormalized
    );
    if (existing) {
      res.status(409).json({ error: 'A member account with this mobile number already exists. Please sign in.' });
      return;
    }

    const age = Math.round(ageNum);
    let directoryMember = state.members.find(
      (m) => m.mobile && m.mobile.replace(/[^\d+]/g, '') === mobileNormalized
    );
    if (!directoryMember) {
      directoryMember = {
        id: `mem-${crypto.randomBytes(4).toString('hex')}`,
        name,
        age,
        maritalStatus,
        profession,
        mobile: mobileRaw,
        photoUrl: '/src/assets/images/leader_secretary_1795690173756.jpg',
        joinedYear,
        committeeRole,
        publicConsent,
      };
      state.members.push(directoryMember);
    } else {
      directoryMember.name = name;
      directoryMember.age = age;
      directoryMember.maritalStatus = maritalStatus;
      directoryMember.profession = profession;
      directoryMember.committeeRole = committeeRole;
      directoryMember.joinedYear = joinedYear;
      directoryMember.publicConsent = publicConsent;
    }

    const account = {
      id: `mu-${crypto.randomBytes(4).toString('hex')}`,
      memberId: directoryMember.id,
      name,
      age,
      maritalStatus,
      mobile: mobileRaw,
      profession,
      committeeRole,
      joinedYear,
      publicConsent,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    state.memberAccounts.push(account);
    appendAuditLog(state, {
      actor: account.name,
      action: 'MEMBER_SELF_REGISTER',
      entityType: 'member',
      entityId: directoryMember.id,
      summary: `Member ${account.name} completed registration and joined IYCF directory.`,
    });
    saveState(state);

    const token = signAuthToken(account.name, 'member', directoryMember.id);
    res.status(201).json({
      token,
      auth: getAuthStatus({ sub: account.name, role: 'member', memberId: directoryMember.id }),
    });
  });

  app.post('/api/auth/member/login', (req, res) => {
    const mobileRaw = sanitizeText(req.body?.mobile, 25);
    const mobileNormalized = mobileRaw.replace(/[^\d+]/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!mobileNormalized || !password) {
      res.status(400).json({ error: 'Mobile number and password are required.' });
      return;
    }

    const state = getState();
    const account = state.memberAccounts.find(
      (acc) => acc.mobile.replace(/[^\d+]/g, '') === mobileNormalized
    );
    if (!account || !account.passwordHash || !verifyPasswordHash(password, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid mobile number or password. You can use Quick Demo Entry or register a new member.' });
      return;
    }

    const memberId = account.memberId || account.id;
    const token = signAuthToken(account.name, 'member', memberId);
    res.json({
      token,
      auth: getAuthStatus({ sub: account.name, role: 'member', memberId }),
    });
  });

  // Member Own-Profile View & Update (strictly scoped to authenticated member's own record)
  app.get('/api/member/profile', requireMemberAccess, (req: AuthRequest, res) => {
    const state = getState();
    const member = state.members.find((m) => m.id === req.authUser?.memberId);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found.' });
      return;
    }
    res.json(member);
  });

  app.put('/api/member/profile', requireMemberAccess, (req: AuthRequest, res) => {
    const state = getState();
    const memberId = req.authUser?.memberId;
    const member = state.members.find((m) => m.id === memberId);
    const account = state.memberAccounts.find((a) => a.memberId === memberId);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 100);
    const ageNum = Number(req.body?.age);
    const maritalRaw = req.body?.maritalStatus;
    const profession = sanitizeText(req.body?.profession, 100);
    const committeeRole = sanitizeText(req.body?.committeeRole, 80);
    const joinedYear = sanitizeText(req.body?.joinedYear, 10);

    if (!name || !profession || !Number.isFinite(ageNum) || ageNum < 16 || ageNum > 110) {
      res.status(400).json({ error: 'Name, valid age (16–110), and profession are required.' });
      return;
    }
    if (maritalRaw !== 'Married' && maritalRaw !== 'Unmarried') {
      res.status(400).json({ error: 'Marital status must be Married or Unmarried.' });
      return;
    }

    member.name = name;
    member.age = Math.round(ageNum);
    member.maritalStatus = maritalRaw;
    member.profession = profession;
    if (committeeRole) member.committeeRole = committeeRole;
    if (joinedYear) member.joinedYear = joinedYear;
    if (typeof req.body?.publicConsent === 'boolean') {
      member.publicConsent = req.body.publicConsent;
    }

    if (account) {
      account.name = member.name;
      account.age = member.age ?? 25;
      account.maritalStatus = maritalRaw;
      account.profession = member.profession;
      account.committeeRole = member.committeeRole;
      account.joinedYear = member.joinedYear;
      account.publicConsent = member.publicConsent;
    }

    saveState(state);
    res.json(member);
  });

  // 4. General Public Registration & Sign-in (read-only community access)
  app.post('/api/auth/public/register', (req, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const contact = sanitizeText(req.body?.contact, 100);
    const contactNormalized = contact.toLowerCase();
    const area = sanitizeText(req.body?.area, 100) || 'Ponnamaravathy';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!name || contact.length < 4) {
      res.status(400).json({ error: 'Full name and a valid mobile number or email are required.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const state = getState();
    const existing = state.publicAccounts.find(
      (acc) => acc.contact.toLowerCase() === contactNormalized
    );
    if (existing) {
      res.status(409).json({ error: 'A public account with this mobile/email already exists. Please sign in.' });
      return;
    }

    const account = {
      id: `pub-${crypto.randomBytes(4).toString('hex')}`,
      name,
      contact,
      area,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    state.publicAccounts.push(account);
    saveState(state);

    const token = signAuthToken(account.name, 'public');
    res.status(201).json({
      token,
      auth: getAuthStatus({ sub: account.name, role: 'public' }),
    });
  });

  app.post('/api/auth/public/login', (req, res) => {
    const contact = sanitizeText(req.body?.contact, 100);
    const contactNormalized = contact.toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!contactNormalized || !password) {
      res.status(400).json({ error: 'Mobile/email and password are required.' });
      return;
    }

    const state = getState();
    const account = state.publicAccounts.find(
      (acc) => acc.contact.toLowerCase() === contactNormalized
    );
    if (!account || !account.passwordHash || !verifyPasswordHash(password, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid contact or password. You can use Quick Demo Entry or create a public account.' });
      return;
    }

    const token = signAuthToken(account.name, 'public');
    res.json({
      token,
      auth: getAuthStatus({ sub: account.name, role: 'public' }),
    });
  });

  // Authenticated interactions: Like Bayan Video
  app.post('/api/bayan/:id/like', (req, res) => {
    const authUser = extractAuthUser(req);
    if (!authUser) {
      res.status(401).json({ error: 'Please sign in first.' });
      return;
    }
    const state = getState();
    const video = state.bayanVideos.find((v) => v.id === req.params.id);
    if (!video) {
      res.status(404).json({ error: 'Bayan video not found.' });
      return;
    }
    video.likes += 1;
    saveState(state);
    res.json(video);
  });

  // Authenticated interactions: Submit Charity Contribution
  app.post('/api/contributions', (req, res) => {
    const authUser = extractAuthUser(req);
    if (!authUser) {
      res.status(401).json({ error: 'Please sign in first.' });
      return;
    }
    const state = getState();
    const donorName = sanitizeText(req.body?.donorName, 80) || 'Anonymous Well-Wisher';
    const donorPhone = sanitizeText(req.body?.donorPhone, 25) || 'Not provided';
    const projectId = sanitizeText(req.body?.projectId, 60);
    const amount = Number(req.body?.amount);
    const paymentMethod = req.body?.paymentMethod;
    const referenceCode = sanitizeText(req.body?.referenceCode, 60);
    const note = sanitizeText(req.body?.note, 240);

    if (!Number.isFinite(amount) || amount < 10 || amount > 10000000) {
      res.status(400).json({ error: 'Please enter a valid contribution amount (₹10 – ₹1,00,00,000).' });
      return;
    }
    if (paymentMethod !== 'UPI' && paymentMethod !== 'Bank Transfer' && paymentMethod !== 'Cash') {
      res.status(400).json({ error: 'Invalid payment method.' });
      return;
    }
    if (!referenceCode) {
      res.status(400).json({ error: 'Transaction / UPI reference number is required for verification.' });
      return;
    }

    const project = state.charityProjects.find((p) => p.id === projectId);
    const projectTitle = project ? project.title : 'General IYCF Welfare Fund';
    const receiptNo = `IYCF-${new Date().getFullYear()}-${crypto.randomInt(1050, 9999)}`;

    const contribution = {
      id: `c-${crypto.randomBytes(4).toString('hex')}`,
      receiptNo,
      donorName,
      donorPhone,
      projectId: project ? project.id : 'general',
      projectTitle,
      amount: Math.round(amount),
      paymentMethod,
      referenceCode,
      note,
      date: new Date().toISOString().slice(0, 10),
      verified: false,
      verifiedAt: null,
    };

    state.contributions.unshift(contribution);
    saveState(state);

    res.status(201).json({
      ...contribution,
      donorPhone: 'Private',
    });
  });

  // ---------------- MANAGEMENT ROUTES (Admin & PST Access Required) ----------------

  // Update Prayer Timings
  app.put('/api/admin/prayers', requireManagementAccess, (req: AuthRequest, res) => {
    const incoming = req.body?.prayerTimings;
    if (!Array.isArray(incoming) || incoming.length === 0) {
      res.status(400).json({ error: 'Valid prayerTimings array is required.' });
      return;
    }
    const state = getState();
    const today = new Date().toISOString().slice(0, 10);

    for (const item of incoming) {
      const existing = state.prayerTimings.find((p) => p.id === item.id);
      if (existing) {
        const adhan = sanitizeText(item.adhan, 20);
        const iqamah = sanitizeText(item.iqamah, 20);
        if (adhan) existing.adhan = adhan;
        if (iqamah) existing.iqamah = iqamah;
        existing.notes = sanitizeText(item.notes, 200);
        existing.updatedAt = today;
      }
    }

    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'UPDATE_PRAYERS',
      entityType: 'prayerTimings',
      entityId: 'schedule',
      summary: 'Updated daily Salah Adhan and Iqamah timings.',
    });
    saveState(state);
    res.json(state.prayerTimings);
  });

  // Upload Bayan video file into memory (zero disk/database persistence)
  app.post(
    '/api/admin/bayan/upload',
    requireManagementAccess,
    express.raw({
      type: ['video/mp4', 'video/webm', 'video/quicktime', 'application/octet-stream'],
      limit: '50mb',
    }),
    (req: AuthRequest, res) => {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        res.status(400).json({ error: 'Valid video file payload is required.' });
        return;
      }
      const rawExt = typeof req.query.ext === 'string' ? req.query.ext.toLowerCase().replace(/[^a-z0-9]/g, '') : 'mp4';
      const ext = ALLOWED_VIDEO_EXTS.has(rawExt) ? rawExt : 'mp4';
      const filename = `bayan-${crypto.randomBytes(8).toString('hex')}.${ext}`;
      if (inMemoryDemoVideos.size >= 5) {
        const oldestKey = inMemoryDemoVideos.keys().next().value;
        if (oldestKey) inMemoryDemoVideos.delete(oldestKey);
      }
      inMemoryDemoVideos.set(filename, {
        buf,
        mime: VIDEO_MIME_BY_EXT[ext] || 'video/mp4',
      });
      res.status(201).json({ videoUrl: `/uploads/videos/${filename}` });
    }
  );

  // Reset in-memory dummy data back to initial demo snapshot
  app.post('/api/admin/demo-reset', requireManagementAccess, (_req: AuthRequest, res) => {
    inMemoryDemoVideos.clear();
    resetDemoState();
    res.json({ ok: true });
  });

  // Bayan Videos CRUD
  app.post('/api/admin/bayan', requireManagementAccess, (req: AuthRequest, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const imamName = sanitizeText(req.body?.imamName, 100);
    const topic = sanitizeText(req.body?.topic, 60) || 'General Reminder';
    const duration = sanitizeText(req.body?.duration, 20) || '03:00';
    const description = sanitizeText(req.body?.description, 600);
    const videoUrl = sanitizeUrl(req.body?.videoUrl);
    const thumbnailUrl =
      sanitizeUrl(req.body?.thumbnailUrl) || '/src/assets/images/bayan_imam_lecture_1795690172240.jpg';

    if (!title || !imamName || !description) {
      res.status(400).json({ error: 'Title, Imam name, and description are required.' });
      return;
    }

    const state = getState();
    const created = {
      id: `bayan-${crypto.randomBytes(4).toString('hex')}`,
      title,
      imamName,
      topic,
      duration,
      uploadDate: new Date().toISOString().slice(0, 10),
      description,
      thumbnailUrl,
      videoUrl,
      likes: 0,
      views: 1,
      featured: Boolean(req.body?.featured),
      transcriptHighlights: Array.isArray(req.body?.transcriptHighlights)
        ? req.body.transcriptHighlights.map((t: unknown) => sanitizeText(t, 200)).filter(Boolean)
        : ['Recorded at Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal, Indhra Nagar.'],
    };
    state.bayanVideos.unshift(created);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'ADD_BAYAN',
      entityType: 'bayanVideo',
      entityId: created.id,
      summary: `Published Bayan video: "${created.title}".`,
    });
    saveState(state);
    res.status(201).json(created);
  });

  app.delete('/api/admin/bayan/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const idx = state.bayanVideos.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Video not found.' });
      return;
    }
    const [removed] = state.bayanVideos.splice(idx, 1);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'DELETE_BAYAN',
      entityType: 'bayanVideo',
      entityId: removed.id,
      summary: `Removed Bayan video: "${removed.title}".`,
    });
    saveState(state);
    res.json({ ok: true });
  });

  // Verify Charity Contribution (auto-posts to Income Ledger + Audit Log)
  app.patch('/api/admin/contributions/:id/verify', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const contribution = state.contributions.find((c) => c.id === req.params.id);
    if (!contribution) {
      res.status(404).json({ error: 'Contribution not found.' });
      return;
    }
    if (contribution.verified) {
      res.json(contribution);
      return;
    }

    contribution.verified = true;
    contribution.verifiedAt = new Date().toISOString();

    const project = state.charityProjects.find((p) => p.id === contribution.projectId);
    if (project) {
      project.raisedAmount += contribution.amount;
    }

    const txId = `tx-${crypto.randomBytes(4).toString('hex')}`;
    const nowIso = new Date().toISOString();
    state.transactions.unshift({
      id: txId,
      type: 'income',
      category: 'Public Donations',
      description: `Verified ${contribution.paymentMethod} contribution (${contribution.receiptNo}) — ${contribution.projectTitle}`,
      amount: contribution.amount,
      date: contribution.date,
      recordedBy: req.authUser?.sub || 'IYCF Manager',
      reference: contribution.referenceCode,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'VERIFY_CONTRIBUTION',
      entityType: 'contribution',
      entityId: contribution.id,
      summary: `Verified ₹${contribution.amount.toLocaleString('en-IN')} (${contribution.receiptNo}) and added to Public Donations ledger.`,
    });

    saveState(state);
    res.json({ contribution, transactions: state.transactions, charityProjects: state.charityProjects, auditLogs: state.auditLogs });
  });

  // Financial Transactions (Income & Expense) with mandatory Audit Trail
  app.post('/api/admin/transactions', requireManagementAccess, (req: AuthRequest, res) => {
    const type = req.body?.type;
    const category = sanitizeText(req.body?.category, 80);
    const description = sanitizeText(req.body?.description, 240);
    const amount = Number(req.body?.amount);
    const date = sanitizeText(req.body?.date, 20) || new Date().toISOString().slice(0, 10);
    const reference = sanitizeText(req.body?.reference, 60) || `VCH-${crypto.randomInt(1000, 9999)}`;

    if (type !== 'income' && type !== 'expense') {
      res.status(400).json({ error: 'Transaction type must be income or expense.' });
      return;
    }
    if (!category || !description || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid category, description, and positive amount are required.' });
      return;
    }

    const state = getState();
    const nowIso = new Date().toISOString();
    const tx = {
      id: `tx-${crypto.randomBytes(4).toString('hex')}`,
      type,
      category,
      description,
      amount: Math.round(amount),
      date,
      recordedBy: req.authUser?.sub || 'IYCF Manager',
      reference,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    state.transactions.unshift(tx);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'CREATE_TRANSACTION',
      entityType: 'transaction',
      entityId: tx.id,
      summary: `Recorded ₹${tx.amount.toLocaleString('en-IN')} ${tx.type} under ${tx.category} (${tx.description}).`,
    });
    saveState(state);
    res.status(201).json({ transaction: tx, auditLogs: state.auditLogs });
  });

  // Update existing transaction (logged immutably with old -> new values)
  app.put('/api/admin/transactions/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const tx = state.transactions.find((t) => t.id === req.params.id);
    if (!tx) {
      res.status(404).json({ error: 'Transaction not found.' });
      return;
    }
    const prevAmount = tx.amount;
    const prevDesc = tx.description;

    const amount = Number(req.body?.amount ?? tx.amount);
    const description = sanitizeText(req.body?.description ?? tx.description, 240);
    const category = sanitizeText(req.body?.category ?? tx.category, 80);

    if (!Number.isFinite(amount) || amount <= 0 || !description || !category) {
      res.status(400).json({ error: 'Valid amount, category, and description are required.' });
      return;
    }

    tx.amount = Math.round(amount);
    tx.description = description;
    tx.category = category;
    tx.updatedAt = new Date().toISOString();

    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'EDIT_TRANSACTION',
      entityType: 'transaction',
      entityId: tx.id,
      summary: `Amended ${tx.type} (${tx.reference}): ₹${prevAmount.toLocaleString('en-IN')} → ₹${tx.amount.toLocaleString('en-IN')} ("${prevDesc}" → "${tx.description}").`,
    });
    saveState(state);
    res.json({ transaction: tx, auditLogs: state.auditLogs });
  });

  // Members CRUD
  app.post('/api/admin/members', requireManagementAccess, (req: AuthRequest, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const ageNum = Number(req.body?.age);
    const maritalStatus = req.body?.maritalStatus === 'Unmarried' ? 'Unmarried' : 'Married';
    const profession = sanitizeText(req.body?.profession, 100);
    const mobile = sanitizeText(req.body?.mobile, 25);
    const committeeRole = sanitizeText(req.body?.committeeRole, 80) || 'Member';
    const joinedYear = sanitizeText(req.body?.joinedYear, 10) || String(new Date().getFullYear());
    const publicConsent = Boolean(req.body?.publicConsent);
    const photoUrl =
      sanitizeUrl(req.body?.photoUrl) || '/src/assets/images/leader_secretary_1795690173756.jpg';

    if (!name || !profession || !mobile || !Number.isFinite(ageNum) || ageNum < 16 || ageNum > 110) {
      res.status(400).json({ error: 'Name, valid age (16–110), profession, and mobile are required.' });
      return;
    }

    const state = getState();
    const member: Member = {
      id: `mem-${crypto.randomBytes(4).toString('hex')}`,
      name,
      age: Math.round(ageNum),
      maritalStatus,
      profession,
      mobile,
      photoUrl,
      joinedYear,
      committeeRole,
      publicConsent,
    };

    state.members.push(member);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'ADD_MEMBER',
      entityType: 'member',
      entityId: member.id,
      summary: `Added member ${member.name} (public consent: ${member.publicConsent ? 'yes' : 'no'}).`,
    });
    saveState(state);
    res.status(201).json(member);
  });

  app.put('/api/admin/members/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const member = state.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      member.name = sanitizeText(req.body.name, 100);
    }
    if (req.body?.age !== undefined && Number.isFinite(Number(req.body.age))) {
      member.age = Math.round(Number(req.body.age));
    }
    if (req.body?.maritalStatus === 'Married' || req.body?.maritalStatus === 'Unmarried') {
      member.maritalStatus = req.body.maritalStatus;
    }
    if (typeof req.body?.profession === 'string' && req.body.profession.trim()) {
      member.profession = sanitizeText(req.body.profession, 100);
    }
    if (typeof req.body?.mobile === 'string' && req.body.mobile.trim()) {
      member.mobile = sanitizeText(req.body.mobile, 25);
    }
    if (typeof req.body?.committeeRole === 'string') {
      member.committeeRole = sanitizeText(req.body.committeeRole, 80) || 'Member';
    }
    if (typeof req.body?.publicConsent === 'boolean') {
      member.publicConsent = req.body.publicConsent;
    }
    saveState(state);
    res.json(member);
  });

  app.delete('/api/admin/members/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const idx = state.members.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const [removed] = state.members.splice(idx, 1);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'REMOVE_MEMBER',
      entityType: 'member',
      entityId: removed.id,
      summary: `Removed member ${removed.name} from directory.`,
    });
    saveState(state);
    res.json({ ok: true });
  });

  // Update Leadership (President, Secretary, Trustee)
  app.put('/api/admin/leadership/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const leader = state.leadership.find((l) => l.id === req.params.id);
    if (!leader) {
      res.status(404).json({ error: 'Leadership role not found.' });
      return;
    }
    const name = sanitizeText(req.body?.name, 100);
    const mobile = sanitizeText(req.body?.mobile, 25);
    const bio = sanitizeText(req.body?.bio, 300);
    const sinceYear = sanitizeText(req.body?.sinceYear, 10);

    if (name) leader.name = name;
    if (mobile) leader.mobile = mobile;
    if (bio) leader.bio = bio;
    if (sinceYear) leader.sinceYear = sinceYear;

    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'UPDATE_LEADERSHIP',
      entityType: 'leadership',
      entityId: leader.id,
      summary: `Updated ${leader.role} details to ${leader.name}.`,
    });
    saveState(state);
    res.json(leader);
  });

  // Publish Achievement
  app.post('/api/admin/achievements', requireManagementAccess, (req: AuthRequest, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const category = sanitizeText(req.body?.category, 60) || 'Community Welfare';
    const summary = sanitizeText(req.body?.summary, 500);
    const impactMetric = sanitizeText(req.body?.impactMetric, 120);
    const imageUrl =
      sanitizeUrl(req.body?.imageUrl) || '/src/assets/images/charity_community_drive_1795690171545.jpg';

    if (!title || !summary) {
      res.status(400).json({ error: 'Title and summary are required.' });
      return;
    }

    const state = getState();
    const achievement = {
      id: `ach-${crypto.randomBytes(4).toString('hex')}`,
      title,
      date: new Date().toISOString().slice(0, 10),
      category,
      summary,
      impactMetric: impactMetric || 'Community Initiative Completed',
      imageUrl,
      videoUrl: sanitizeUrl(req.body?.videoUrl),
    };
    state.achievements.unshift(achievement);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'PUBLISH_ACHIEVEMENT',
      entityType: 'achievement',
      entityId: achievement.id,
      summary: `Published community achievement: "${achievement.title}".`,
    });
    saveState(state);
    res.status(201).json(achievement);
  });

  // Update About Us Info
  app.put('/api/admin/about', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    if (typeof req.body?.intro === 'string' && req.body.intro.trim()) {
      state.organization.intro = sanitizeText(req.body.intro, 1000);
    }
    if (typeof req.body?.vision === 'string' && req.body.vision.trim()) {
      state.organization.vision = sanitizeText(req.body.vision, 500);
    }
    if (typeof req.body?.mission === 'string' && req.body.mission.trim()) {
      state.organization.mission = sanitizeText(req.body.mission, 500);
    }
    if (typeof req.body?.upiId === 'string' && req.body.upiId.trim()) {
      state.organization.upiId = sanitizeText(req.body.upiId, 100);
    }
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'UPDATE_ABOUT',
      entityType: 'organization',
      entityId: 'about',
      summary: 'Updated IYCF About Us & organizational profile.',
    });
    saveState(state);
    res.json(state.organization);
  });

  // Announcements
  app.post('/api/admin/announcements', requireManagementAccess, (req: AuthRequest, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const category = sanitizeText(req.body?.category, 60) || 'Mosque Notice';
    const body = sanitizeText(req.body?.body, 500);
    if (!title || !body) {
      res.status(400).json({ error: 'Title and announcement text are required.' });
      return;
    }
    const state = getState();
    const ann = {
      id: `ann-${crypto.randomBytes(4).toString('hex')}`,
      title,
      date: new Date().toISOString().slice(0, 10),
      category,
      body,
      pinned: Boolean(req.body?.pinned),
    };
    state.announcements.unshift(ann);
    saveState(state);
    res.status(201).json(ann);
  });

  // Wafath (Death News) Posting + Real-Time Push Notification Broadcast to All Users
  app.post('/api/admin/wafath', requireManagementAccess, (req: AuthRequest, res) => {
    const deceasedName = sanitizeText(req.body?.deceasedName, 140);
    const relationOrParent = sanitizeText(req.body?.relationOrParent, 140);
    const ageRaw = req.body?.age;
    const ageNum = ageRaw !== '' && ageRaw !== null && ageRaw !== undefined ? Number(ageRaw) : NaN;
    const age = Number.isFinite(ageNum) && ageNum >= 0 && ageNum <= 125 ? Math.round(ageNum) : null;
    const area = sanitizeText(req.body?.area, 140) || 'Indhra Nagar, Ponnamaravathy';
    const janazahDate = sanitizeText(req.body?.janazahDate, 30) || new Date().toISOString().slice(0, 10);
    const janazahTime = sanitizeText(req.body?.janazahTime, 80);
    const burialPlace =
      sanitizeText(req.body?.burialPlace, 140) || 'Ponnamaravathy Muslim Kabarasthan';
    const notes = sanitizeText(req.body?.notes, 500);

    if (!deceasedName || !janazahTime) {
      res.status(400).json({ error: 'Deceased name and Namaz-e-Janazah timing are required.' });
      return;
    }

    const state = getState();
    const wafath: WafathAnnouncement = {
      id: `wafath-${crypto.randomBytes(4).toString('hex')}`,
      deceasedName,
      relationOrParent,
      age,
      area,
      janazahDate,
      janazahTime,
      burialPlace,
      notes:
        notes ||
        "Namaz-e-Janazah will be offered at Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal. Kindly make dua for Maghfirah.",
      postedBy: req.authUser?.sub || 'IYCF Admin',
      postedAt: new Date().toISOString(),
    };

    state.wafathAnnouncements.unshift(wafath);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Admin',
      action: 'POST_WAFATH_NEWS',
      entityType: 'wafath',
      entityId: wafath.id,
      summary: `Posted Wafath notice for ${wafath.deceasedName} (Janazah: ${wafath.janazahDate} ${wafath.janazahTime}) and pushed notification to community.`,
    });
    saveState(state);

    const notifiedClients = broadcastNotification('wafath:posted', {
      wafath,
    });

    res.status(201).json({ wafath, notifiedClients });
  });

  app.put('/api/admin/wafath/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const wafath = state.wafathAnnouncements.find((w) => w.id === req.params.id);
    if (!wafath) {
      res.status(404).json({ error: 'Wafath announcement not found.' });
      return;
    }

    const deceasedName = sanitizeText(req.body?.deceasedName, 140);
    const relationOrParent = sanitizeText(req.body?.relationOrParent, 140);
    const ageRaw = req.body?.age;
    const ageNum = ageRaw !== '' && ageRaw !== null && ageRaw !== undefined ? Number(ageRaw) : NaN;
    const age = Number.isFinite(ageNum) && ageNum >= 0 && ageNum <= 125 ? Math.round(ageNum) : null;
    const area = sanitizeText(req.body?.area, 140) || wafath.area;
    const janazahDate = sanitizeText(req.body?.janazahDate, 30) || wafath.janazahDate;
    const janazahTime = sanitizeText(req.body?.janazahTime, 80);
    const burialPlace = sanitizeText(req.body?.burialPlace, 140) || wafath.burialPlace;
    const notes = sanitizeText(req.body?.notes, 500);
    const pushAlert = req.body?.pushAlert !== false;

    if (!deceasedName || !janazahTime) {
      res.status(400).json({ error: 'Deceased name and Namaz-e-Janazah timing are required.' });
      return;
    }

    wafath.deceasedName = deceasedName;
    wafath.relationOrParent = relationOrParent;
    wafath.age = age;
    wafath.area = area;
    wafath.janazahDate = janazahDate;
    wafath.janazahTime = janazahTime;
    wafath.burialPlace = burialPlace;
    wafath.notes =
      notes ||
      "Namaz-e-Janazah will be offered at Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal. Kindly make dua for Maghfirah.";
    wafath.postedBy = req.authUser?.sub || wafath.postedBy;
    if (pushAlert) {
      wafath.postedAt = new Date().toISOString();
    }

    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Admin',
      action: 'EDIT_WAFATH_NEWS',
      entityType: 'wafath',
      entityId: wafath.id,
      summary: `Updated Wafath notice for ${wafath.deceasedName} (Janazah: ${wafath.janazahDate} ${wafath.janazahTime}).`,
    });
    saveState(state);

    const notifiedClients = broadcastNotification('wafath:updated', {
      wafath,
      pushAlert,
    });

    res.json({ wafath, notifiedClients });
  });

  app.delete('/api/admin/wafath/:id', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const idx = state.wafathAnnouncements.findIndex((w) => w.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Wafath announcement not found.' });
      return;
    }
    const [removed] = state.wafathAnnouncements.splice(idx, 1);
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Admin',
      action: 'DELETE_WAFATH_NEWS',
      entityType: 'wafath',
      entityId: removed.id,
      summary: `Removed Wafath notice for ${removed.deceasedName}.`,
    });
    saveState(state);
    broadcastNotification('wafath:deleted', { id: removed.id });
    res.json({ ok: true });
  });

  // Advertisements & Sponsorships
  app.post('/api/admin/advertisements', requireManagementAccess, (req: AuthRequest, res) => {
    const businessName = sanitizeText(req.body?.businessName, 120);
    const category = sanitizeText(req.body?.category, 60) || 'Local Business';
    const tagline = sanitizeText(req.body?.tagline, 200);
    const offer = sanitizeText(req.body?.offer, 160);
    const contactPhone = sanitizeText(req.body?.contactPhone, 25);
    const location = sanitizeText(req.body?.location, 100) || 'Ponnamaravathy';
    const monthlyContribution = Number(req.body?.monthlyContribution || 2000);

    if (!businessName || !tagline || !contactPhone) {
      res.status(400).json({ error: 'Business name, tagline, and phone are required.' });
      return;
    }

    const state = getState();
    const ad = {
      id: `ad-${crypto.randomBytes(4).toString('hex')}`,
      businessName,
      category,
      tagline,
      offer: offer || 'Community Sponsor',
      contactPhone,
      location,
      slotType: req.body?.slotType === 'Home Spotlight' ? 'Home Spotlight' : 'Community Directory',
      monthlyContribution: Number.isFinite(monthlyContribution) ? Math.max(0, monthlyContribution) : 2000,
      active: true,
    } as const;

    state.advertisements.unshift({ ...ad });
    appendAuditLog(state, {
      actor: req.authUser?.sub || 'IYCF Manager',
      action: 'ADD_ADVERTISEMENT',
      entityType: 'advertisement',
      entityId: ad.id,
      summary: `Added community sponsor slot for ${ad.businessName}.`,
    });
    saveState(state);
    res.status(201).json(ad);
  });

  app.patch('/api/admin/advertisements/:id/toggle', requireManagementAccess, (req: AuthRequest, res) => {
    const state = getState();
    const ad = state.advertisements.find((a) => a.id === req.params.id);
    if (!ad) {
      res.status(404).json({ error: 'Sponsor slot not found.' });
      return;
    }
    ad.active = !ad.active;
    saveState(state);
    res.json(ad);
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd || !fs.existsSync(distDir)) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IYCF server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start IYCF server:', err);
  process.exit(1);
});
