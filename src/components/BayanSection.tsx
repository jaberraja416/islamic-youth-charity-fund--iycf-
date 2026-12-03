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
import { Button, Card, SectionHeader, SegmentedTabs } from './ui/Primitives.tsx';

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
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-[#1C1917] text-white rounded-t-3xl sm:rounded-2xl max-w-4xl w-full overflow-hidden border border-white/15 grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto animate-sheet-up">
        <div className="md:col-span-5 relative bg-black aspect-[16/11] sm:aspect-[9/14] max-h-[42vh] md:max-h-[75vh] w-full flex flex-col justify-between overflow-hidden">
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
                <span className="text-[12px] font-semibold tracking-wider uppercase text-white/85">
                  {t.bayan.shortTag}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-mono tabular-nums text-white/90">
                    {video.duration}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t.bayan.closePlayer}
                    className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-black/50 text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-center justify-center px-5 text-center">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause Bayan' : 'Play Bayan'}
                  className="w-14 h-14 rounded-full bg-white/95 text-[#1C1917] flex items-center justify-center hover:bg-white transition-colors cursor-pointer shadow-lg"
                >
                  {playing ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5 fill-current" />
                  )}
                </button>
                {video.transcriptHighlights[activeHighlightIndex] && (
                  <p className="mt-3 text-[13px] sm:text-[14px] text-white/95 bg-black/65 rounded-xl px-3.5 py-2 leading-relaxed line-clamp-2">
                    {video.transcriptHighlights[activeHighlightIndex]}
                  </p>
                )}
              </div>

              <div className="relative z-10 p-4 space-y-1.5">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress)}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Seek Bayan playback"
                  className="w-full accent-[#22C55E] cursor-pointer"
                />
                <div className="flex items-center justify-between text-[12px] text-white/80">
                  <span>{video.imamName}</span>
                  <span className="font-mono tabular-nums">{Math.round(progress)}%</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="md:col-span-7 bg-white text-[#1C1917] p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#57534E]">
                <span className="font-semibold text-[#14532D]">{topic}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{video.uploadDate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{video.duration}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.bayan.closePlayer}
                className="hidden md:flex min-w-[44px] min-h-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-[#57534E] hover:text-[#1C1917] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="mt-2 font-serif text-[22px] sm:text-[26px] font-semibold text-[#1C1917] leading-snug">
              {title}
            </h3>
            <p className="mt-1 text-[14px] font-semibold text-[#78350F]">{video.imamName}</p>
            <p className="mt-3 text-[15px] text-[#44403C] leading-relaxed">{description}</p>

            <div className="mt-5 pt-4 border-t border-[#E5DFD3]">
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[#57534E] mb-2.5">
                {t.bayan.keyTakeaways}
              </h4>
              <ul className="space-y-2 text-[14px] text-[#44403C]">
                {video.transcriptHighlights.map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E5DFD3] grid grid-cols-2 gap-3">
            <Button variant="primary" fullWidth onClick={() => onLike(video.id)}>
              <Heart className="w-4 h-4" aria-hidden="true" />
              {t.bayan.like} ({video.likes})
            </Button>
            <Button variant="secondary" fullWidth onClick={handleShare}>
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
            </Button>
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

  const topicTabs = [
    { id: 'ALL', label: t.bayan.allTopic },
    ...uniqueTopics.map((topic) => {
      const sample = videos.find((v) => v.topic === topic);
      return {
        id: topic,
        label: sample ? loc(sample.id, 'category', topic) : topic,
      };
    }),
  ];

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
    <div className="space-y-6 pb-8 pt-2">
      <div className="space-y-4">
        <SectionHeader
          as="h1"
          kicker={t.bayan.kicker}
          title={t.bayan.title}
          subtitle={t.bayan.subtitle}
        />

        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <SegmentedTabs
            ariaLabel="Filter Bayan topics"
            items={topicTabs}
            activeId={selectedTopic}
            onChange={setSelectedTopic}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <p className="text-[15px] text-[#57534E]">{t.bayan.empty}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((video) => {
            const title = loc(video.id, 'title', video.title);
            const desc = loc(video.id, 'description', video.description);
            const topic = loc(video.id, 'category', video.topic);
            return (
              <Card
                key={video.id}
                padding="none"
                className="overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="group relative aspect-[16/10] w-full overflow-hidden bg-[#EBE6DF] cursor-pointer text-left block"
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackTitle={title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-between p-4">
                      <span className="text-[13px] font-mono tabular-nums text-white/95 font-medium">
                        {video.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-[#1C1917] text-[13px] font-semibold">
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        {t.bayan.playShort}
                      </span>
                    </div>
                  </button>

                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[13px] text-[#57534E]">
                      <span className="font-semibold text-[#14532D]">{topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{video.uploadDate}</span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-[19px] sm:text-[20px] font-semibold text-[#1C1917] leading-snug">
                      {title}
                    </h2>
                    <p className="mt-1 text-[13px] font-semibold text-[#78350F]">{video.imamName}</p>
                    <p className="mt-2 text-[14px] text-[#44403C] line-clamp-3 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>

                <div className="px-4 sm:px-5 py-2 border-t border-[#F1EDE5] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onLikeVideo(video.id)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 text-[13px] font-semibold text-[#44403C] hover:text-[#14532D] cursor-pointer"
                  >
                    <Heart className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{video.likes}</span>
                    <span>{t.home.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickShare(video)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -mr-2 text-[13px] font-semibold text-[#44403C] hover:text-[#14532D] cursor-pointer"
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
              </Card>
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
