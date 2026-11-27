import { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  Pause,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { BayanVideo } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

interface BayanSectionProps {
  videos: BayanVideo[];
  selectedVideo: BayanVideo | null;
  onSelectVideo: (video: BayanVideo | null) => void;
  onLikeVideo: (videoId: string) => Promise<void>;
}

export function BayanVideoModal({
  video,
  onClose,
  onLike,
}: {
  video: BayanVideo;
  onClose: () => void;
  onLike: (id: string) => Promise<void>;
}) {
  const { t, loc } = useLanguage();
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(14);
  const [copied, setCopied] = useState(false);

  const title = loc(video.id, 'title', video.title);
  const description = loc(video.id, 'description', video.description);
  const topic = loc(video.id, 'category', video.topic);

  useEffect(() => {
    setPlaying(true);
    setProgress(12);
  }, [video.id]);

  useEffect(() => {
    if (!playing || video.videoUrl) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.5));
    }, 350);
    return () => window.clearInterval(timer);
  }, [playing, video.videoUrl]);

  const handleShare = async () => {
    const shareText = `${title} — ${video.imamName} (IYCF Bayan)`;
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} · ${window.location.href}`);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // User dismissed share sheet
    }
  };

  const activeHighlightIndex = Math.min(
    video.transcriptHighlights.length - 1,
    Math.floor((progress / 100) * Math.max(1, video.transcriptHighlights.length))
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-[#1C1917] text-white rounded-2xl max-w-4xl w-full overflow-hidden border border-white/15 grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 relative bg-black aspect-[9/14] max-h-[75vh] w-full flex flex-col justify-between overflow-hidden">
          {video.videoUrl ? (
            <video
              src={video.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <SafeImage
                src={video.thumbnailUrl}
                alt={title}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                  playing ? 'scale-105' : 'scale-100'
                }`}
                fallbackTitle={title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/60" />

              <div className="relative z-10 p-4 flex items-center justify-between">
                <span className="text-xs font-medium tracking-wider uppercase text-white/80">
                  {t.bayan.shortTag}
                </span>
                <span className="text-xs font-mono tabular-nums text-white/80">
                  {video.duration}
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center justify-center px-5 text-center">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause Bayan' : 'Play Bayan'}
                  className="w-14 h-14 rounded-full bg-white/90 text-[#1C1917] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                >
                  {playing ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5 fill-current" />
                  )}
                </button>
                {video.transcriptHighlights[activeHighlightIndex] && (
                  <p className="mt-5 text-xs sm:text-sm text-white/95 bg-black/55 rounded-lg px-3.5 py-2.5 leading-relaxed">
                    {video.transcriptHighlights[activeHighlightIndex]}
                  </p>
                )}
              </div>

              <div className="relative z-10 p-4 space-y-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress)}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Seek Bayan playback"
                  className="w-full accent-[#22C55E] cursor-pointer"
                />
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>{video.imamName}</span>
                  <span className="font-mono tabular-nums">{Math.round(progress)}%</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="md:col-span-7 bg-white text-[#1C1917] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#14532D]">{topic}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{video.uploadDate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{video.duration}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.bayan.closePlayer}
                className="p-2 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F7F4EE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
              {title}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#78350F]">{video.imamName}</p>
            <p className="mt-4 text-sm text-[#44403C] leading-relaxed">{description}</p>

            <div className="mt-6 pt-5 border-t border-[#E7E2D8]">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
                {t.bayan.keyTakeaways}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#44403C]">
                {video.transcriptHighlights.map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E7E2D8] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLike(video.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              {t.bayan.like} ({video.likes})
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1C1917] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EBE6DF] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                  {t.bayan.linkCopied}
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  {t.bayan.share}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BayanSection({
  videos,
  selectedVideo,
  onSelectVideo,
  onLikeVideo,
}: BayanSectionProps) {
  const { t, loc } = useLanguage();
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const uniqueTopics = Array.from(new Set(videos.map((v) => v.topic)));
  const filtered =
    selectedTopic === 'ALL' ? videos : videos.filter((v) => v.topic === selectedTopic);

  const handleQuickShare = async (video: BayanVideo) => {
    try {
      const title = loc(video.id, 'title', video.title);
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${title} — ${video.imamName} (${window.location.href})`);
      }
      setCopiedId(video.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-8 pb-16 pt-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E7E2D8] pb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
            {t.bayan.kicker}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            {t.bayan.title}
          </h1>
          <p className="mt-2 text-base text-[#57534E] max-w-2xl">
            {t.bayan.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg">
          <button
            type="button"
            onClick={() => setSelectedTopic('ALL')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedTopic === 'ALL'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.bayan.allTopic}
          </button>
          {uniqueTopics.map((topic) => {
            const sample = videos.find((v) => v.topic === topic);
            const topicLabel = sample ? loc(sample.id, 'category', topic) : topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTopic === topic
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {topicLabel}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-12 text-center">
          <p className="text-sm text-[#57534E]">{t.bayan.empty}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((video) => {
            const title = loc(video.id, 'title', video.title);
            const desc = loc(video.id, 'description', video.description);
            const topic = loc(video.id, 'category', video.topic);
            return (
              <article
                key={video.id}
                className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="group relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF] cursor-pointer text-left"
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackTitle={title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-between p-4">
                      <span className="text-xs font-mono tabular-nums text-white/90">
                        {video.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#1C1917] text-xs font-semibold">
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        {t.bayan.playShort}
                      </span>
                    </div>
                  </button>

                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-medium text-[#14532D]">{topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{video.uploadDate}</span>
                    </div>
                    <h2 className="mt-2 font-serif text-lg font-semibold text-[#1C1917] leading-snug">
                      {title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#78716C]">{video.imamName}</p>
                    <p className="mt-3 text-sm text-[#57534E] line-clamp-3 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#F1EDE5] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onLikeVideo(video.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#44403C] hover:text-[#14532D] cursor-pointer"
                  >
                    <Heart className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{video.likes}</span>
                    <span>{t.home.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickShare(video)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#44403C] hover:text-[#14532D] cursor-pointer"
                  >
                    {copiedId === video.id ? (
                      <>
                        <Check className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                        <span>{t.bayan.copied}</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                        <span>{t.bayan.share}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedVideo && (
        <BayanVideoModal
          video={selectedVideo}
          onClose={() => onSelectVideo(null)}
          onLike={onLikeVideo}
        />
      )}
    </div>
  );
}
