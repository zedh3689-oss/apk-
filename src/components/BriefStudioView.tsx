import { useState } from 'react';
import { ArrowLeft, Film, Loader2 } from 'lucide-react';
import {
  DIALECT_OPTIONS,
  DURATION_OPTIONS,
  FORMAT_LABEL_MAP,
  FORMAT_OPTIONS,
  GOAL_OPTIONS,
  PLATFORM_LABEL_MAP,
  PLATFORM_OPTIONS,
  SETUP_OPTIONS,
  STARTER_BLUEPRINTS,
  VISUAL_FRAMES,
} from '../data/presets';
import type { ProductionBrief, ProductionPack } from '../types';

interface BriefStudioViewProps {
  brief: ProductionBrief;
  onChangeBrief: (next: ProductionBrief) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  onOpenTemplate: (pack: ProductionPack) => void;
  onApplyTemplateBrief: (pack: ProductionPack) => void;
}

export function BriefStudioView({
  brief,
  onChangeBrief,
  onSubmit,
  isGenerating,
  errorMessage,
  onOpenTemplate,
  onApplyTemplateBrief,
}: BriefStudioViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const updateField = <K extends keyof ProductionBrief>(
    key: K,
    value: ProductionBrief[K],
  ) => {
    onChangeBrief({ ...brief, [key]: value });
  };

  const canSubmit = brief.topic.trim().length >= 4 && !isGenerating;

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 sm:py-12">
      <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Main Director Brief Column */}
        <section className="flex flex-col lg:col-span-7">
          <div className="mb-8">
            <h1 className="font-display text-3xl leading-[1.2] font-bold tracking-tight text-[#F3F4F6] sm:text-[2.5rem]">
              أخرج الفيديو القصير قبل أن تضغط زر التسجيل
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#9CA3AF]">
              حوّل أي فكرة أولية إلى خطة إنتاج جاهزة للتصوير والمونتاج لمنصتي TikTok وInstagram Reels — خطافات افتتاحية، نص للمُلقّن، جدول لقطات بالثواني، ومعاينة للمنطقة الآمنة في الشاشة العمودية.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (canSubmit) onSubmit();
            }}
            className="flex flex-col gap-7 border-t border-[#262A33] pt-7"
          >
            <div>
              <label
                htmlFor="brief-topic"
                className="mb-2 block text-sm font-semibold text-[#F3F4F6]"
              >
                فكرة الفيديو أو الموضوع الرئيسي
              </label>
              <textarea
                id="brief-topic"
                rows={4}
                value={brief.topic}
                onChange={(e) => updateField('topic', e.target.value)}
                placeholder="مثال: 3 أخطاء يقع فيها أصحاب المتاجر عند تصوير المنتجات بالهاتف، وكيف تحصل على إضاءة سينمائية بلمبة مكتب واحدة..."
                className="w-full resize-none rounded-xl border border-[#262A33] bg-[#15171C] px-4 py-3.5 text-[15px] leading-relaxed text-[#F3F4F6] placeholder-[#6B7280] transition-colors focus:border-[#E5483B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Platform segmented control */}
              <div>
                <span className="mb-2 block text-xs font-medium text-[#9CA3AF]">
                  المنصة المستهدفة
                </span>
                <div className="flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
                  {PLATFORM_OPTIONS.map((opt) => {
                    const active = brief.platform === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateField('platform', opt.value)}
                        className={`flex-1 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#262A33] text-white'
                            : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Duration segmented control */}
              <div>
                <span className="mb-2 block text-xs font-medium text-[#9CA3AF]">
                  المدة المستهدفة
                </span>
                <div className="flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
                  {DURATION_OPTIONS.map((opt) => {
                    const active = brief.durationSec === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateField('durationSec', opt.value)}
                        className={`tabular-nums flex-1 whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#262A33] text-white'
                            : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                        }`}
                      >
                        {opt.value}ث
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brief-format"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  الأسلوب الإنتاجي
                </label>
                <select
                  id="brief-format"
                  value={brief.format}
                  onChange={(e) =>
                    updateField('format', e.target.value as ProductionBrief['format'])
                  }
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] focus:border-[#E5483B] focus:outline-none"
                >
                  {FORMAT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-dialect"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  اللهجة والنبرة
                </label>
                <select
                  id="brief-dialect"
                  value={brief.dialect}
                  onChange={(e) =>
                    updateField('dialect', e.target.value as ProductionBrief['dialect'])
                  }
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] focus:border-[#E5483B] focus:outline-none"
                >
                  {DIALECT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-goal"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  الهدف الأساسي
                </label>
                <select
                  id="brief-goal"
                  value={brief.goal}
                  onChange={(e) =>
                    updateField('goal', e.target.value as ProductionBrief['goal'])
                  }
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] focus:border-[#E5483B] focus:outline-none"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-setup"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  إعداد التصوير المتاح
                </label>
                <select
                  id="brief-setup"
                  value={brief.shootSetup}
                  onChange={(e) =>
                    updateField(
                      'shootSetup',
                      e.target.value as ProductionBrief['shootSetup'],
                    )
                  }
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] focus:border-[#E5483B] focus:outline-none"
                >
                  {SETUP_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brief-audience"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  الجمهور المستهدف (اختياري)
                </label>
                <input
                  id="brief-audience"
                  type="text"
                  value={brief.targetAudience}
                  onChange={(e) => updateField('targetAudience', e.target.value)}
                  placeholder="مثال: رواد الأعمال وأصحاب المقاهي"
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#E5483B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brief-notes"
                  className="mb-2 block text-xs font-medium text-[#9CA3AF]"
                >
                  ملاحظات للمخرج (اختياري)
                </label>
                <input
                  id="brief-notes"
                  type="text"
                  value={brief.extraNotes}
                  onChange={(e) => updateField('extraNotes', e.target.value)}
                  placeholder="مثال: تجنب الموسيقى الصاخبة، اذكر الرابط في البايو"
                  className="w-full rounded-lg border border-[#262A33] bg-[#15171C] px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#E5483B] focus:outline-none"
                />
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-[#E5483B]/40 bg-[#E5483B]/10 px-4 py-3 text-sm text-[#FCA5A5]"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#262A33] pt-6">
              <div className="text-xs text-[#9CA3AF]">
                المخرجات تشمل الخطافات · النص الكامل · جدول اللقطات · وصف النشر
              </div>
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#E5483B] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ بناء خطة الإنتاج...</span>
                  </>
                ) : (
                  <>
                    <span>إنتاج خطة الفيديو</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Visual Blueprint Reference Column */}
        <aside className="flex flex-col lg:col-span-5">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#F3F4F6]">
              نماذج إنتاج جاهزة للمعاينة
            </h2>
            <span className="text-xs text-[#9CA3AF]">اختر قالباً لتجربة الاستوديو</span>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-1">
            {STARTER_BLUEPRINTS.map((bp) => {
              const frame = VISUAL_FRAMES[bp.visualTheme];
              const failed = failedImages[bp.id];
              return (
                <article
                  key={bp.id}
                  className="group grid grid-cols-1 overflow-hidden rounded-xl border border-[#262A33] bg-[#15171C] transition-colors hover:border-[#3A404D] lg:grid-cols-[120px_1fr]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenTemplate(bp)}
                    className="relative aspect-[9/16] w-full overflow-hidden bg-[#1B1E25] lg:aspect-auto lg:h-full"
                    aria-label={`فتح نموذج ${bp.title}`}
                  >
                    {!failed ? (
                      <img
                        src={frame.src}
                        alt={frame.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [bp.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#232732] to-[#12141A]">
                        <Film className="h-6 w-6 text-[#6B7280]" />
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="font-mono tabular-nums pointer-events-none absolute right-2.5 bottom-2.5 text-[11px] font-medium text-white/90">
                      00:{String(bp.brief.durationSec).padStart(2, '0')}
                    </span>
                  </button>

                  <div className="flex flex-col justify-between gap-4 p-4">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#9CA3AF]">
                        <span>{PLATFORM_LABEL_MAP[bp.brief.platform]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{FORMAT_LABEL_MAP[bp.brief.format]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{bp.scenes.length} مشاهد</span>
                      </div>
                      <h3 className="font-display text-[15px] leading-snug font-semibold text-[#F3F4F6]">
                        {bp.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9CA3AF]">
                        {bp.conceptSummary}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 border-t border-[#262A33] pt-3">
                      <button
                        type="button"
                        onClick={() => onOpenTemplate(bp)}
                        className="whitespace-nowrap text-xs font-semibold text-[#F3F4F6] transition-colors hover:text-[#E5483B]"
                      >
                        فتح الخطة الكاملة
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyTemplateBrief(bp)}
                        className="whitespace-nowrap text-xs font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
                      >
                        استخدام كمسودة
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
