import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Minus,
  Play,
  Plus,
  RefreshCw,
  Send,
} from 'lucide-react';
import {
  DIALECT_LABEL_MAP,
  FORMAT_LABEL_MAP,
  GOAL_LABEL_MAP,
  PLATFORM_LABEL_MAP,
  SETUP_LABEL_MAP,
} from '../data/presets';
import type { HookOption, ProductionPack, SceneItem } from '../types';
import {
  countArabicWords,
  downloadProductionMarkdown,
  getTotalDuration,
  recalcScenes,
} from '../utils/export';

interface ScriptWorkspaceViewProps {
  pack: ProductionPack;
  onUpdatePack: (next: ProductionPack) => void;
  onOpenPreview: (sceneIndex?: number) => void;
  onRefinePack: (instruction: string) => Promise<void>;
  onGenerateMoreHooks: () => Promise<void>;
  isRefining: boolean;
  isLoadingHooks: boolean;
  refineError: string | null;
  onNotify: (msg: string) => void;
}

const QUICK_REFINEMENTS = [
  'حوّل اللهجة إلى اللهجة الجزائرية الدارجة السلسة',
  'اجعل الإيقاع أسرع وأكثر حدة مع تقليل الحشو',
  'بسّط المشاهد لتصوير سريع بالهاتف فقط',
  'اجعل الخطاف الافتتاحي أكثر جرأة وإثارة للفضول',
  'عزّز نهاية الفيديو بدعوة أقوى للحفظ والتفاعل',
];

const SEGMENT_TONES = [
  'bg-[#E5483B]',
  'bg-[#3E4554]',
  'bg-[#5A6275]',
  'bg-[#485060]',
  'bg-[#6C7488]',
  'bg-[#383F4D]',
];

export function ScriptWorkspaceView({
  pack,
  onUpdatePack,
  onOpenPreview,
  onRefinePack,
  onGenerateMoreHooks,
  isRefining,
  isLoadingHooks,
  refineError,
  onNotify,
}: ScriptWorkspaceViewProps) {
  const [selectedSceneId, setSelectedSceneId] = useState<string>(
    pack.scenes[0]?.id ?? '',
  );
  const [customInstruction, setCustomInstruction] = useState('');
  const [captionTab, setCaptionTab] = useState<'tiktok' | 'reels'>('tiktok');
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalSec = getTotalDuration(pack.scenes);
  const totalWords = countArabicWords(pack.script);
  const wordsPerSec = totalSec > 0 ? (totalWords / totalSec).toFixed(1) : '0.0';

  const copyText = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`تم نسخ ${label}`);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onNotify('تعذّر النسخ تلقائياً. يرجى النسخ يدوياً.');
    }
  };

  const handleSelectHook = (hook: HookOption) => {
    const updatedScenes = pack.scenes.map((scene, index) => {
      if (index !== 0) return scene;
      return {
        ...scene,
        spokenLine: hook.spokenLine,
        onScreenText: hook.onScreenText,
        visualDirection: hook.visualAction,
      };
    });
    const rebuiltScript = updatedScenes.map((s) => s.spokenLine).join(' ');
    onUpdatePack({
      ...pack,
      selectedHookId: hook.id,
      scenes: updatedScenes,
      script: rebuiltScript,
      updatedAt: new Date().toISOString(),
    });
    onNotify('تم اعتماد الخطاف في المشهد الأول');
  };

  const handleSceneChange = (
    sceneId: string,
    patch: Partial<SceneItem>,
    shouldRecalc = false,
  ) => {
    const nextScenesRaw = pack.scenes.map((s) =>
      s.id === sceneId ? { ...s, ...patch } : s,
    );
    const nextScenes = shouldRecalc ? recalcScenes(nextScenesRaw) : nextScenesRaw;
    const patchUpdatesScript = typeof patch.spokenLine === 'string';
    onUpdatePack({
      ...pack,
      scenes: nextScenes,
      script: patchUpdatesScript
        ? nextScenes.map((s) => s.spokenLine).join(' ')
        : pack.script,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInstruction.trim();
    if (!trimmed || isRefining) return;
    await onRefinePack(trimmed);
    setCustomInstruction('');
  };

  const activeCaptionText =
    captionTab === 'tiktok' ? pack.tiktokCaption : pack.reelsCaption;

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 sm:py-10">
      {/* Header Summary */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#262A33] pb-7 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
            <span>{PLATFORM_LABEL_MAP[pack.brief.platform]}</span>
            <span aria-hidden="true">·</span>
            <span>{FORMAT_LABEL_MAP[pack.brief.format]}</span>
            <span aria-hidden="true">·</span>
            <span>{DIALECT_LABEL_MAP[pack.brief.dialect]}</span>
            <span aria-hidden="true">·</span>
            <span>{GOAL_LABEL_MAP[pack.brief.goal]}</span>
            <span aria-hidden="true">·</span>
            <span>{SETUP_LABEL_MAP[pack.brief.shootSetup]}</span>
            {pack.isTemplate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E5483B]">نموذج استرشادي</span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
            {pack.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#9CA3AF]">
            {pack.conceptSummary}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenPreview(0)}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#E5483B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>معاينة الإطار 9:16</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(pack.script, 'script', 'النص الكامل')}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-4 py-2 text-sm font-medium text-[#F3F4F6] transition-colors hover:border-[#3A404D]"
          >
            {copiedKey === 'script' ? (
              <Check className="h-3.5 w-3.5 text-[#16A34A]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>نسخ السيناريو</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadProductionMarkdown(pack);
              onNotify('تم تنزيل ورقة الإنتاج بصيغة Markdown');
            }}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-4 py-2 text-sm font-medium text-[#F3F4F6] transition-colors hover:border-[#3A404D]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير ملف</span>
          </button>
        </div>
      </div>

      {/* Pacing Metrics Row & Proportional Timeline */}
      <section className="border-b border-[#262A33] py-7">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <span className="text-xs text-[#9CA3AF]">المدة الكلية </span>
              <span className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                {totalSec}ث
              </span>
            </div>
            <div>
              <span className="text-xs text-[#9CA3AF]">عدد المشاهد </span>
              <span className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                {pack.scenes.length}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#9CA3AF]">كلمات النص </span>
              <span className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                {totalWords}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#9CA3AF]">معدل الإلقاء </span>
              <span className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                {wordsPerSec} كلمة/ث
              </span>
            </div>
          </div>

          <span className="max-w-lg text-xs leading-relaxed text-[#9CA3AF]">
            {pack.retentionStrategy}
          </span>
        </div>

        {/* Interactive timeline bar */}
        <div
          className="flex h-11 w-full gap-1 overflow-hidden rounded-lg bg-[#15171C] p-1"
          role="group"
          aria-label="الخط الزمني للمشاهد"
        >
          {pack.scenes.map((scene, idx) => {
            const widthPct = totalSec > 0 ? (scene.durationSec / totalSec) * 100 : 100 / pack.scenes.length;
            const isSelected = selectedSceneId === scene.id;
            const tone = idx === 0 ? SEGMENT_TONES[0] : SEGMENT_TONES[(idx % (SEGMENT_TONES.length - 1)) + 1];
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setSelectedSceneId(scene.id);
                  const el = document.getElementById(`row-${scene.id}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                style={{ width: `${widthPct}%` }}
                title={`${scene.section} (${scene.timecodeStart} - ${scene.timecodeEnd})`}
                className={`relative flex min-w-[36px] items-center justify-center overflow-hidden rounded px-1.5 text-[11px] font-medium text-white transition-opacity ${tone} ${
                  isSelected ? 'ring-2 ring-white/80 opacity-100' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <span className="truncate">{scene.section}</span>
              </button>
            );
          })}
        </div>
        <div className="font-mono tabular-nums mt-2 flex justify-between text-[11px] text-[#6B7280]">
          <span>00:00</span>
          <span>
            {String(Math.floor(totalSec / 2 / 60)).padStart(2, '0')}:
            {String(Math.floor((totalSec / 2) % 60)).padStart(2, '0')}
          </span>
          <span>
            {String(Math.floor(totalSec / 60)).padStart(2, '0')}:
            {String(totalSec % 60).padStart(2, '0')}
          </span>
        </div>
      </section>

      {/* Opening Hooks Lab */}
      <section className="border-b border-[#262A33] py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F3F4F6]">
              الخطافات الافتتاحية (أول 3 ثوانٍ)
            </h2>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              اضغط على أي خطاف لاعتماده مباشرة في بداية جدول المشاهد والسيناريو.
            </p>
          </div>
          <button
            type="button"
            disabled={isLoadingHooks}
            onClick={onGenerateMoreHooks}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#3A404D] disabled:opacity-50"
          >
            {isLoadingHooks ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>اقترح خطافات بديلة</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {pack.hooks.map((hook) => {
            const active = hook.id === pack.selectedHookId;
            return (
              <div
                key={hook.id}
                onClick={() => handleSelectHook(hook)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectHook(hook);
                  }
                }}
                className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-colors ${
                  active
                    ? 'border-[#E5483B] bg-[#1B1E25]'
                    : 'border-[#262A33] bg-[#15171C] hover:border-[#3A404D]'
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                    <span className={active ? 'font-semibold text-[#E5483B]' : 'text-[#9CA3AF]'}>
                      {hook.angle}
                      {active ? ' · معتمد' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyText(hook.spokenLine, hook.id, 'الخطاف');
                      }}
                      className="rounded p-1 text-[#9CA3AF] hover:bg-[#262A33] hover:text-white"
                      aria-label="نسخ الخطاف"
                    >
                      {copiedKey === hook.id ? (
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed font-medium text-[#F3F4F6]">
                    "{hook.spokenLine}"
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[#262A33] pt-3 text-xs text-[#9CA3AF]">
                  <p>
                    <span className="text-[#6B7280]">على الشاشة: </span>
                    <span className="text-[#D1D5DB]">{hook.onScreenText}</span>
                  </p>
                  <p>
                    <span className="text-[#6B7280]">الحركة: </span>
                    {hook.visualAction}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Producer Refinement Bar */}
      <section className="no-print border-b border-[#262A33] py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ml-1 text-xs font-medium text-[#9CA3AF]">
              تعديل سريع:
            </span>
            {QUICK_REFINEMENTS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={isRefining}
                onClick={() => onRefinePack(cmd)}
                className="whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-3 py-1.5 text-xs text-[#D1D5DB] transition-colors hover:border-[#3A404D] hover:text-white disabled:opacity-50"
              >
                {cmd.split(' مع ')[0]}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleRefineSubmit}
            className="flex w-full items-center gap-2 lg:w-[400px]"
          >
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="اطلب تعديلاً مخصصاً على الخطة..."
              disabled={isRefining}
              className="min-h-[40px] flex-1 rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#E5483B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!customInstruction.trim() || isRefining}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#262A33] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#323846] disabled:opacity-50"
            >
              {isRefining ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>تحديث</span>
            </button>
          </form>
        </div>

        {refineError && (
          <p className="mt-3 text-xs text-[#FCA5A5]">{refineError}</p>
        )}
      </section>

      {/* Storyboard Shot List */}
      <section className="border-b border-[#262A33] py-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-[#F3F4F6]">
            جدول المشاهد واللقطات
          </h2>
          <span className="text-xs text-[#9CA3AF]">
            يمكنك تعديل النص المنطوق أو نص الشاشة أو المدة الزمنية مباشرة
          </span>
        </div>

        <div className="divide-y divide-[#262A33] border-y border-[#262A33]">
          {pack.scenes.map((scene, idx) => {
            const isSelected = selectedSceneId === scene.id;
            return (
              <div
                id={`row-${scene.id}`}
                key={scene.id}
                onClick={() => setSelectedSceneId(scene.id)}
                className={`grid grid-cols-1 gap-5 py-6 transition-colors lg:grid-cols-12 ${
                  isSelected ? 'bg-[#15171C]/80 px-4 -mx-4 rounded-lg' : ''
                }`}
              >
                {/* Timecode + section + duration stepper */}
                <div className="flex flex-row items-center justify-between gap-3 lg:col-span-2 lg:flex-col lg:items-start lg:justify-start">
                  <div>
                    <div className="font-mono tabular-nums text-sm font-semibold text-[#F3F4F6]">
                      {scene.timecodeStart} — {scene.timecodeEnd}
                    </div>
                    <div className="mt-0.5 text-xs text-[#9CA3AF]">
                      {String(scene.order).padStart(2, '0')}. {scene.section}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSceneChange(
                          scene.id,
                          { durationSec: Math.max(1, scene.durationSec - 1) },
                          true,
                        );
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded border border-[#262A33] bg-[#0E0F12] text-[#9CA3AF] hover:text-white"
                      aria-label="تقليل المدة"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-mono tabular-nums min-w-[28px] text-center text-xs text-[#F3F4F6]">
                      {scene.durationSec}ث
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSceneChange(
                          scene.id,
                          { durationSec: Math.min(30, scene.durationSec + 1) },
                          true,
                        );
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded border border-[#262A33] bg-[#0E0F12] text-[#9CA3AF] hover:text-white"
                      aria-label="زيادة المدة"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Spoken line & on-screen text (inline editable) */}
                <div className="space-y-3 lg:col-span-5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#6B7280]">
                      النص المنطوق
                    </label>
                    <textarea
                      rows={2}
                      value={scene.spokenLine}
                      onChange={(e) =>
                        handleSceneChange(scene.id, { spokenLine: e.target.value })
                      }
                      className="w-full resize-none rounded-lg border border-transparent bg-[#15171C] px-3 py-2 text-sm leading-relaxed text-[#F3F4F6] transition-colors hover:border-[#262A33] focus:border-[#E5483B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#6B7280]">
                      النص الظاهر على الشاشة
                    </label>
                    <input
                      type="text"
                      value={scene.onScreenText}
                      onChange={(e) =>
                        handleSceneChange(scene.id, { onScreenText: e.target.value })
                      }
                      className="w-full rounded-lg border border-transparent bg-[#15171C] px-3 py-1.5 text-sm font-medium text-[#E5483B] transition-colors hover:border-[#262A33] focus:border-[#E5483B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Production direction metadata */}
                <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs leading-relaxed sm:grid-cols-2 lg:col-span-5">
                  <div>
                    <span className="block text-[11px] text-[#6B7280]">التوجيه البصري</span>
                    <span className="text-[#D1D5DB]">{scene.visualDirection}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B7280]">زاوية الكاميرا</span>
                    <span className="text-[#D1D5DB]">{scene.cameraAngle}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B7280]">لقطة B-Roll</span>
                    <span className="text-[#D1D5DB]">{scene.bRollIdea}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B7280]">الصوت والمونتاج</span>
                    <span className="text-[#D1D5DB]">
                      {scene.soundCue} · {scene.editingNote}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPreview(idx);
                      }}
                      className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
                    >
                      <Play className="h-3 w-3" />
                      <span>معاينة هذا المشهد في الإطار</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Captions, Audio, CTA & Shooting Checklist */}
      <section className="grid grid-cols-1 gap-10 py-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
                <button
                  type="button"
                  onClick={() => setCaptionTab('tiktok')}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    captionTab === 'tiktok'
                      ? 'bg-[#262A33] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  وصف TikTok
                </button>
                <button
                  type="button"
                  onClick={() => setCaptionTab('reels')}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    captionTab === 'reels'
                      ? 'bg-[#262A33] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  وصف Instagram Reels
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  copyText(
                    `${activeCaptionText}\n\n${pack.hashtags.join(' ')}`,
                    'caption',
                    'الوصف والوسوم',
                  )
                }
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#9CA3AF] hover:text-white"
              >
                {copiedKey === 'caption' ? (
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>نسخ الوصف مع الوسوم</span>
              </button>
            </div>

            <div className="rounded-xl border border-[#262A33] bg-[#15171C] p-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#F3F4F6]">
                {activeCaptionText}
              </p>
              <p className="mt-3 border-t border-[#262A33] pt-3 text-xs leading-relaxed text-[#9CA3AF]">
                {pack.hashtags.join(' · ')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-display mb-2 text-sm font-semibold text-[#F3F4F6]">
                توصية الموسيقى والصوت
              </h3>
              <p className="text-xs leading-relaxed text-[#9CA3AF]">
                {pack.audioRecommendation}
              </p>
            </div>
            <div>
              <h3 className="font-display mb-2 text-sm font-semibold text-[#F3F4F6]">
                خيارات الدعوة لاتخاذ إجراء
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#D1D5DB]">
                {pack.ctaOptions.map((cta, i) => (
                  <li key={i}>
                    {i + 1}. {cta}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <h3 className="font-display mb-3 text-sm font-semibold text-[#F3F4F6]">
            قائمة التحقق قبل التصوير
          </h3>
          <div className="divide-y divide-[#262A33] rounded-xl border border-[#262A33] bg-[#15171C] px-4">
            {pack.shootingChecklist.map((item, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <label
                  key={idx}
                  className="flex cursor-pointer items-start gap-3 py-3.5 text-xs leading-relaxed"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#E5483B]"
                  />
                  <span
                    className={
                      checked ? 'line-through text-[#6B7280]' : 'text-[#D1D5DB]'
                    }
                  >
                    {item}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
