import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  FlipHorizontal2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { VISUAL_FRAMES } from '../data/presets';
import type { ProductionPack } from '../types';
import { formatTimecode, getTotalDuration } from '../utils/export';

interface FramePreviewViewProps {
  pack: ProductionPack;
  initialSceneIndex?: number;
  onBackToScript: () => void;
}

type PreviewMode = 'frame' | 'teleprompter';
type SafeZoneOverlay = 'tiktok' | 'reels' | 'none';

export function FramePreviewView({
  pack,
  initialSceneIndex = 0,
  onBackToScript,
}: FramePreviewViewProps) {
  const [mode, setMode] = useState<PreviewMode>('frame');
  const [overlay, setOverlay] = useState<SafeZoneOverlay>(
    pack.brief.platform === 'reels' ? 'reels' : 'tiktok',
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Teleprompter state
  const [prompterPlaying, setPrompterPlaying] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(32); // px/sec
  const [prompterSize, setPrompterSize] = useState(34);
  const [mirror, setMirror] = useState(false);
  const prompterRef = useRef<HTMLDivElement>(null);

  const totalSec = useMemo(() => getTotalDuration(pack.scenes), [pack.scenes]);

  const sceneOffsets = useMemo(() => {
    let cursor = 0;
    return pack.scenes.map((scene) => {
      const start = cursor;
      cursor += Math.max(1, scene.durationSec);
      return { scene, start, end: cursor };
    });
  }, [pack.scenes]);

  useEffect(() => {
    const target = sceneOffsets[initialSceneIndex];
    if (target) {
      setElapsedSec(target.start);
      setIsPlaying(false);
    }
  }, [initialSceneIndex, sceneOffsets]);

  useEffect(() => {
    if (!isPlaying || mode !== 'frame') return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.1;
        if (next >= totalSec) {
          setIsPlaying(false);
          return totalSec;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, mode, totalSec]);

  useEffect(() => {
    if (!prompterPlaying || mode !== 'teleprompter') return;
    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const el = prompterRef.current;
      if (el) {
        el.scrollTop += prompterSpeed * dt;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
          setPrompterPlaying(false);
          return;
        }
      }
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [prompterPlaying, prompterSpeed, mode]);

  const activeEntry =
    sceneOffsets.find((o) => elapsedSec >= o.start && elapsedSec < o.end) ??
    sceneOffsets[sceneOffsets.length - 1];
  const activeIndex = Math.max(
    0,
    sceneOffsets.findIndex((o) => o.scene.id === activeEntry?.scene.id),
  );
  const activeScene = activeEntry?.scene ?? pack.scenes[0];
  const frameMedia = VISUAL_FRAMES[pack.visualTheme];

  const jumpToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(sceneOffsets.length - 1, index));
    setElapsedSec(sceneOffsets[clamped]?.start ?? 0);
  };

  const resetPrompter = () => {
    setPrompterPlaying(false);
    if (prompterRef.current) prompterRef.current.scrollTop = 0;
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 sm:py-10">
      {/* Header & Mode Switch */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#262A33] pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-[#9CA3AF]">
            <span>{pack.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">9:16 · {formatTimecode(totalSec)}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F3F4F6]">
            معاينة الإطار العمودي والمُلقّن
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
            <button
              type="button"
              onClick={() => {
                setPrompterPlaying(false);
                setMode('frame');
              }}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'frame'
                  ? 'bg-[#262A33] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              معاينة الإطار 9:16
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setMode('teleprompter');
              }}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'teleprompter'
                  ? 'bg-[#262A33] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              المُلقّن الصوتي
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToScript}
            className="whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#3A404D]"
          >
            تعديل السيناريو
          </button>
        </div>
      </div>

      {mode === 'frame' ? (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* 9:16 Vertical Monitor */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="mb-4 flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
              {(
                [
                  { id: 'tiktok', label: 'حدود TikTok' },
                  { id: 'reels', label: 'حدود Reels' },
                  { id: 'none', label: 'صورة صافية' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOverlay(opt.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    overlay === opt.id
                      ? 'bg-[#262A33] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {opt.id === 'none' && <Eye className="h-3 w-3" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <div className="relative aspect-[9/16] w-full max-w-[330px] overflow-hidden rounded-[26px] border border-[#343946] bg-[#0B0C0F] shadow-2xl">
              {!imgFailed ? (
                <img
                  src={frameMedia.src}
                  alt={frameMedia.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#1D2028] to-[#0B0C0F]">
                  <Film className="h-10 w-10 text-[#4B5563]" />
                </div>
              )}

              {/* Measured scrim for 4.5:1+ legibility */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/85" />

              {/* Safe-zone wireframe guide */}
              {overlay !== 'none' && (
                <div className="pointer-events-none absolute inset-0">
                  {/* Top bar exclusion zone */}
                  <div className="absolute inset-x-0 top-0 h-[12%] border-b border-dashed border-white/25 bg-black/25 px-4 pt-3">
                    <div className="flex items-center justify-between text-[10px] text-white/60">
                      <span>{overlay === 'tiktok' ? 'أتابعه · لك' : 'Reels'}</span>
                      <span className="font-mono tabular-nums">
                        {formatTimecode(elapsedSec)}
                      </span>
                    </div>
                  </div>

                  {/* Engagement buttons exclusion stack */}
                  <div
                    className={`absolute bottom-[18%] flex flex-col items-center gap-3 rounded-lg border border-dashed border-white/20 bg-black/25 px-2 py-3 text-[9px] text-white/55 ${
                      overlay === 'tiktok' ? 'left-2.5' : 'left-2.5'
                    }`}
                  >
                    <div className="h-6 w-6 rounded-full border border-white/40" />
                    <div className="h-5 w-5 rounded border border-white/40" />
                    <div className="h-5 w-5 rounded border border-white/40" />
                    <div className="h-5 w-5 rounded border border-white/40" />
                    <span>تفاعل</span>
                  </div>

                  {/* Bottom caption exclusion zone */}
                  <div className="absolute inset-x-0 bottom-0 h-[21%] border-t border-dashed border-white/25 bg-black/30 px-4 pt-3">
                    <div className="mb-1 text-[10px] font-semibold text-white/70">
                      @حسابك_الإنتاجي
                    </div>
                    <p className="line-clamp-2 text-[10px] leading-snug text-white/55">
                      {overlay === 'tiktok' ? pack.tiktokCaption : pack.reelsCaption}
                    </p>
                  </div>
                </div>
              )}

              {/* Active Scene Text Inside Safe Zone */}
              {activeScene && (
                <div className="pointer-events-none absolute inset-x-6 top-[20%] bottom-[25%] flex flex-col items-center justify-center gap-4 text-center">
                  <span className="font-mono tabular-nums text-[11px] tracking-wide text-white/75">
                    {activeScene.timecodeStart} — {activeScene.timecodeEnd} · {activeScene.section}
                  </span>
                  <div className="rounded-lg bg-black/70 px-4 py-2.5 backdrop-blur-sm">
                    <p className="font-display text-lg leading-snug font-bold text-white">
                      {activeScene.onScreenText}
                    </p>
                  </div>
                  <p className="max-w-[92%] text-xs leading-relaxed text-white/90">
                    "{activeScene.spokenLine}"
                  </p>
                </div>
              )}

              {/* Frame progress line */}
              <div className="absolute inset-x-3 bottom-2 h-[3px] overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#E5483B] transition-all duration-100"
                  style={{
                    width: `${totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Playback Controls */}
            <div className="mt-5 w-full max-w-[330px] space-y-3">
              <input
                type="range"
                min={0}
                max={Math.max(1, totalSec)}
                step={0.1}
                value={Math.min(totalSec, elapsedSec)}
                onChange={(e) => {
                  setIsPlaying(false);
                  setElapsedSec(Number(e.target.value));
                }}
                aria-label="شريط زمن المعاينة"
                className="w-full accent-[#E5483B]"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (elapsedSec >= totalSec) setElapsedSec(0);
                      setIsPlaying((p) => !p);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#E5483B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D43B2E]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        <span>إيقاف</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>تشغيل</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setElapsedSec(0);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#262A33] bg-[#15171C] text-[#9CA3AF] hover:text-white"
                    aria-label="إعادة من البداية"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => jumpToIndex(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#262A33] bg-[#15171C] text-[#D1D5DB] disabled:opacity-40"
                    aria-label="المشهد السابق"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="font-mono tabular-nums min-w-[44px] text-center text-xs text-[#9CA3AF]">
                    {activeIndex + 1}/{pack.scenes.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToIndex(activeIndex + 1)}
                    disabled={activeIndex >= pack.scenes.length - 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#262A33] bg-[#15171C] text-[#D1D5DB] disabled:opacity-40"
                    aria-label="المشهد التالي"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active Scene Direction & Scene Switcher */}
          <div className="space-y-8 lg:col-span-7">
            {activeScene && (
              <div className="border-b border-[#262A33] pb-7">
                <div className="mb-2 flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="font-mono tabular-nums">
                    {activeScene.timecodeStart} — {activeScene.timecodeEnd}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScene.section}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeScene.durationSec} ثوانٍ</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#F3F4F6]">
                  {activeScene.onScreenText}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#E5E7EB]">
                  "{activeScene.spokenLine}"
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#262A33] pt-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#6B7280]">التوجيه البصري</dt>
                    <dd className="mt-1 text-[#D1D5DB]">{activeScene.visualDirection}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280]">زاوية وحركة الكاميرا</dt>
                    <dd className="mt-1 text-[#D1D5DB]">{activeScene.cameraAngle}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280]">لقطة B-Roll مقترحة</dt>
                    <dd className="mt-1 text-[#D1D5DB]">{activeScene.bRollIdea}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280]">الصوت والمونتاج</dt>
                    <dd className="mt-1 text-[#D1D5DB]">
                      {activeScene.soundCue} · {activeScene.editingNote}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div>
              <h3 className="font-display mb-3 text-sm font-semibold text-[#F3F4F6]">
                التنقل السريع بين المشاهد
              </h3>
              <div className="divide-y divide-[#262A33] border-y border-[#262A33]">
                {sceneOffsets.map((entry, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={entry.scene.id}
                      type="button"
                      onClick={() => jumpToIndex(idx)}
                      className={`flex w-full items-center justify-between gap-4 px-3 py-3.5 text-right transition-colors ${
                        isCurrent
                          ? 'bg-[#1B1E25] text-white'
                          : 'text-[#9CA3AF] hover:bg-[#15171C] hover:text-[#F3F4F6]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono tabular-nums shrink-0 text-xs text-[#6B7280]">
                          {entry.scene.timecodeStart}
                        </span>
                        <span className="truncate text-sm font-medium">
                          {entry.scene.section}: {entry.scene.onScreenText}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums shrink-0 text-xs">
                        {entry.scene.durationSec}ث
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Full-width High-Contrast Teleprompter Mode */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#262A33] bg-[#15171C] p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPrompterPlaying((p) => !p)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#E5483B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E]"
              >
                {prompterPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    <span>إيقاف التمرير</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>بدء القراءة</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetPrompter}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#262A33] bg-[#0E0F12] px-3.5 py-2 text-xs font-medium text-[#D1D5DB] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>إعادة</span>
              </button>
              <button
                type="button"
                onClick={() => setMirror((m) => !m)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  mirror
                    ? 'border-[#E5483B] bg-[#E5483B]/15 text-white'
                    : 'border-[#262A33] bg-[#0E0F12] text-[#D1D5DB] hover:text-white'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span>عكس للمرآة</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#9CA3AF]">
              <label className="flex items-center gap-2.5">
                <span>السرعة</span>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={prompterSpeed}
                  onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                  className="w-28 accent-[#E5483B]"
                />
                <span className="font-mono tabular-nums w-8 text-[#F3F4F6]">
                  {prompterSpeed}
                </span>
              </label>
              <label className="flex items-center gap-2.5">
                <span>حجم الخط</span>
                <input
                  type="range"
                  min={22}
                  max={56}
                  value={prompterSize}
                  onChange={(e) => setPrompterSize(Number(e.target.value))}
                  className="w-28 accent-[#E5483B]"
                />
                <span className="font-mono tabular-nums w-8 text-[#F3F4F6]">
                  {prompterSize}
                </span>
              </label>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#262A33] bg-[#050608]">
            {/* Center reading focus guide line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[34%] h-[2px] bg-[#E5483B]/50"
            />
            <div
              ref={prompterRef}
              style={{ fontSize: `${prompterSize}px` }}
              className={`font-display h-[540px] overflow-y-auto px-8 py-44 text-center leading-[1.85] font-semibold text-white sm:px-20 ${
                mirror ? 'scale-x-[-1]' : ''
              }`}
            >
              <div className="mx-auto max-w-3xl space-y-12">
                {pack.scenes.map((scene) => (
                  <p key={scene.id}>
                    <span className="font-mono mb-2 block text-xs font-normal text-[#9CA3AF]">
                      {scene.timecodeStart} · {scene.section}
                    </span>
                    {scene.spokenLine}
                  </p>
                ))}
              </div>
              <div className="h-64" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
