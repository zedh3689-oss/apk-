import {
  DIALECT_LABEL_MAP,
  FORMAT_LABEL_MAP,
  GOAL_LABEL_MAP,
  PLATFORM_LABEL_MAP,
  SETUP_LABEL_MAP,
} from '../data/presets';
import type { ProductionPack, SceneItem } from '../types';

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function recalcScenes(scenes: SceneItem[]): SceneItem[] {
  let cursor = 0;
  return scenes.map((scene, index) => {
    const durationSec = Math.max(1, Math.min(30, Math.round(scene.durationSec || 3)));
    const start = formatTimecode(cursor);
    cursor += durationSec;
    const end = formatTimecode(cursor);
    return {
      ...scene,
      order: index + 1,
      durationSec,
      timecodeStart: start,
      timecodeEnd: end,
    };
  });
}

export function getTotalDuration(scenes: SceneItem[]): number {
  return scenes.reduce((sum, s) => sum + Math.max(1, s.durationSec), 0);
}

export function countArabicWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function buildMarkdownSheet(pack: ProductionPack): string {
  const totalSec = getTotalDuration(pack.scenes);
  const lines: string[] = [
    `# ${pack.title}`,
    '',
    `- **المنصة:** ${PLATFORM_LABEL_MAP[pack.brief.platform]}`,
    `- **المدة الفعلية:** ${totalSec} ثانية (المستهدفة: ${pack.brief.durationSec} ثانية)`,
    `- **النوع:** ${FORMAT_LABEL_MAP[pack.brief.format]}`,
    `- **اللهجة:** ${DIALECT_LABEL_MAP[pack.brief.dialect]}`,
    `- **الهدف:** ${GOAL_LABEL_MAP[pack.brief.goal]}`,
    `- **إعداد التصوير:** ${SETUP_LABEL_MAP[pack.brief.shootSetup]}`,
    '',
    `## ملخص الفكرة`,
    pack.conceptSummary,
    '',
    `## استراتيجية الاحتفاظ بالمشاهد`,
    pack.retentionStrategy,
    '',
    `## الخطافات المقترحة (أول 3 ثوانٍ)`,
    ...pack.hooks.map(
      (h, idx) =>
        `${idx + 1}. **${h.angle}**${h.id === pack.selectedHookId ? ' (المعتمد)' : ''}\n   - المنطوق: ${h.spokenLine}\n   - نص الشاشة: ${h.onScreenText}\n   - الحركة البصرية: ${h.visualAction}`,
    ),
    '',
    `## النص الكامل للمُلقّن الصوتي`,
    pack.script,
    '',
    `## جدول المشاهد واللقطات`,
    ...pack.scenes.map(
      (s) =>
        `### مشهد ${s.order} · ${s.timecodeStart} - ${s.timecodeEnd} (${s.durationSec}ث) · ${s.section}\n- **المنطوق:** ${s.spokenLine}\n- **نص الشاشة:** ${s.onScreenText}\n- **التوجيه البصري:** ${s.visualDirection}\n- **الكاميرا:** ${s.cameraAngle}\n- **لقطة B-Roll:** ${s.bRollIdea}\n- **الصوت:** ${s.soundCue}\n- **المونتاج:** ${s.editingNote}\n`,
    ),
    `## النصوص التوضيحية والوسوم`,
    `- **وصف TikTok:** ${pack.tiktokCaption}`,
    `- **وصف Instagram Reels:** ${pack.reelsCaption}`,
    `- **الوسوم:** ${pack.hashtags.join(' ')}`,
    '',
    `## توصية الصوت`,
    pack.audioRecommendation,
    '',
    `## خيارات الدعوة لاتخاذ إجراء (CTA)`,
    ...pack.ctaOptions.map((c) => `- ${c}`),
    '',
    `## قائمة التحقق قبل التصوير`,
    ...pack.shootingChecklist.map((c) => `- [ ] ${c}`),
  ];

  return lines.join('\n');
}

export function downloadProductionMarkdown(pack: ProductionPack): void {
  const content = buildMarkdownSheet(pack);
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = pack.title.replace(/[^\u0600-\u06FFa-zA-Z0-9\s-]/g, '').trim().replace(/\s+/g, '-') || 'kadr-production';
  anchor.href = url;
  anchor.download = `${safeName}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
