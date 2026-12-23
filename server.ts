import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('MISSING_API_KEY');
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const PLATFORM_LABELS: Record<string, string> = {
  tiktok: 'TikTok',
  reels: 'Instagram Reels',
  both: 'TikTok وInstagram Reels معاً',
};

const FORMAT_LABELS: Record<string, string> = {
  educational: 'تعليمي سريع',
  story: 'قصة مشوّقة',
  product_review: 'مراجعة منتج',
  hot_take: 'رأي جريء ومثير للنقاش',
  behind_scenes: 'كواليس وتجربة واقعية',
  direct_ad: 'إعلاني مباشر محفّز للتحويل',
};

const DIALECT_LABELS: Record<string, string> = {
  white_arabic: 'عربية بيضاء سلسة ومفهومة للجميع',
  gulf: 'لهجة خليجية طبيعية وغير متكلفة',
  egyptian: 'لهجة مصرية خفيفة وطبيعية',
  levantine: 'لهجة شامية قريبة من المشاهد',
  algerian: 'لهجة جزائرية دارجة طبيعية وواضحة ومفهومة بدون تكلف',
  maghrebi: 'لهجة مغاربية واضحة وسلسة',
  modern_standard: 'فصحى معاصرة سريعة الإيقاع',
};

const GOAL_LABELS: Record<string, string> = {
  reach: 'أعلى انتشار ومشاهدات',
  saves: 'زيادة الحفظ والمشاركة',
  comments: 'تحفيز التعليقات والنقاش',
  conversion: 'المبيعات والتحويل المباشر',
};

const SETUP_LABELS: Record<string, string> = {
  phone_only: 'تصوير بالهاتف فقط بدون معدات معقدة',
  talking_head: 'مقدّم يتحدث مباشرة أمام الكاميرا',
  voiceover_broll: 'تعليق صوتي مع لقطات B-Roll متلاحقة',
  studio: 'استوديو بإضاءة احترافية وكاميرا سينمائية',
};

const PRODUCTION_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'عنوان إنتاجي جذاب وواضح للفيديو بالعربية' },
    conceptSummary: { type: 'string', description: 'ملخص الفكرة والزاوية الإبداعية في جملتين' },
    retentionStrategy: {
      type: 'string',
      description: 'خطة الاحتفاظ بالمشاهد (متى تتغير اللقطات، أين تقع الفجوة الفضولية، وكيف يُبنى الإيقاع)',
    },
    hooks: {
      type: 'array',
      description: 'ثلاثة خطافات افتتاحية مختلفة لأول 3 ثوانٍ',
      items: {
        type: 'object',
        properties: {
          angle: { type: 'string', description: 'نوع الخطاف مثل: صدمة رقمية أو سؤال عكسي أو نتيجة مسبقة' },
          spokenLine: { type: 'string', description: 'الجملة المنطوقة باللهجة المطلوبة' },
          onScreenText: { type: 'string', description: 'النص الظاهر على الشاشة في أول 3 ثوانٍ (قصير جداً وحاد)' },
          visualAction: { type: 'string', description: 'الحركة البصرية الدقيقة في بداية الفيديو' },
        },
        required: ['angle', 'spokenLine', 'onScreenText', 'visualAction'],
      },
    },
    script: {
      type: 'string',
      description: 'النص الكامل للمُلقّن الصوتي متصلاً وطبيعياً باللهجة المطلوبة مع علامات توقف بسيطة مثل (وقفة) عند الحاجة',
    },
    scenes: {
      type: 'array',
      description: 'قائمة المشاهد واللقطات المرتبة زمنياً بحيث يساوي مجموع durations مدة الفيديو المستهدفة تقريباً',
      items: {
        type: 'object',
        properties: {
          order: { type: 'integer' },
          timecodeStart: { type: 'string', description: 'مثل 00:00' },
          timecodeEnd: { type: 'string', description: 'مثل 00:03' },
          durationSec: { type: 'integer', description: 'مدة المشهد بالثواني' },
          section: { type: 'string', description: 'القسم مثل: خطاف، تمهيد، قيمة أساسية، ذروة، دعوة لاتخاذ إجراء' },
          spokenLine: { type: 'string', description: 'الجملة المنطوقة في هذا المشهد تحديداً' },
          onScreenText: { type: 'string', description: 'العنوان أو الكلمات المفتاحية الظاهرة على الشاشة' },
          visualDirection: { type: 'string', description: 'ما يحدث أمام الكاميرا بدقة' },
          cameraAngle: { type: 'string', description: 'زاوية وحركة الكاميرا مثل: لقطة قريبة ثابتة، تتبع يدوي، تقريب مفاجئ' },
          bRollIdea: { type: 'string', description: 'فكرة لقطة داعمة B-Roll أو عنصر بصري' },
          soundCue: { type: 'string', description: 'توجيه صوتي مثل: Whoosh خفيف أو صمت مفاجئ أو نبض إيقاعي' },
          editingNote: { type: 'string', description: 'ملاحظة مونتاجية عملية مثل: قطع حاد على الكلمة أو Zoom-in بنسبة 112%' },
        },
        required: [
          'order',
          'timecodeStart',
          'timecodeEnd',
          'durationSec',
          'section',
          'spokenLine',
          'onScreenText',
          'visualDirection',
          'cameraAngle',
          'bRollIdea',
          'soundCue',
          'editingNote',
        ],
      },
    },
    tiktokCaption: { type: 'string', description: 'وصف قصير ومباشر لمنصة TikTok' },
    reelsCaption: { type: 'string', description: 'وصف منظم ومناسب لمنصة Instagram Reels' },
    hashtags: {
      type: 'array',
      items: { type: 'string' },
      description: 'من 6 إلى 8 وسوم مناسبة بدون تكرار عشوائي',
    },
    audioRecommendation: {
      type: 'string',
      description: 'توصية بالموسيقى والإيقاع ومستوى الصوت الخلفي مقارنة بالصوت البشري',
    },
    ctaOptions: {
      type: 'array',
      items: { type: 'string' },
      description: 'خياران أو ثلاثة طبيعية للدعوة لاتخاذ إجراء مناسبة للهدف',
    },
    shootingChecklist: {
      type: 'array',
      items: { type: 'string' },
      description: 'قائمة تحقق عملية من 4 إلى 6 بنود قبل بدء التصوير',
    },
  },
  required: [
    'title',
    'conceptSummary',
    'retentionStrategy',
    'hooks',
    'script',
    'scenes',
    'tiktokCaption',
    'reelsCaption',
    'hashtags',
    'audioRecommendation',
    'ctaOptions',
    'shootingChecklist',
  ],
};

const HOOKS_SCHEMA = {
  type: 'object',
  properties: {
    hooks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          angle: { type: 'string' },
          spokenLine: { type: 'string' },
          onScreenText: { type: 'string' },
          visualAction: { type: 'string' },
        },
        required: ['angle', 'spokenLine', 'onScreenText', 'visualAction'],
      },
    },
  },
  required: ['hooks'],
};

const PRODUCER_SYSTEM_INSTRUCTION = `أنت منتج ومخرج فيديو قصير محترف متخصص في منصتي TikTok وInstagram Reels للجمهور العربي.
تكتب بأسلوب عملي، حاد، بعيد عن الكليشيهات أو الجمل الإنشائية المملة (تجنب تماماً عبارات مثل "مرحباً بكم في فيديو جديد" أو "هل سبق وتساءلت").
قواعدك الإنتاجية:
1. افتح الفيديو مباشرة بخطاف بصري ومنطوق يخلق فضولاً حقيقياً خلال أول 2 إلى 3 ثوانٍ.
2. احرص على أن يكون الإيقاع سريعاً وواقعياً بحيث تتطابق مدة الكلمات المنطوقة في كل مشهد مع durationSec بالثواني (حوالي 2 إلى 2.5 كلمة عربية في الثانية).
3. اجعل النصوص الظاهرة على الشاشة قصيرة جداً (3 إلى 7 كلمات) ومناسبة للمنطقة الآمنة في الشاشة العمودية 9:16.
4. قدّم توجيهات تصوير ومونتاج عملية قابلة للتنفيذ فعلاً حسب إمكانية التصوير المحددة.
5. التزم التزاماً كاملاً باللهجة والنبرة المطلوبة واجعل النص يبدو وكأن صانع محتوى حقيقياً يقوله أمام الكاميرا.
6. أرجع جميع النصوص باللغة العربية (مع إبقاء أسماء المنصات مثل TikTok وInstagram Reels والمصطلحات السينمائية القياسية مثل B-Roll أو Jump Cut عند الحاجة فقط).`;

function formatError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('MISSING_API_KEY')) {
    return {
      status: 500,
      message: 'مفتاح Gemini API غير مفعّل في الخادم. يرجى التحقق من إعدادات المفاتيح في بيئة التطبيق.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'تم تجاوز حد الطلبات المؤقت لواجهة الذكاء الاصطناعي. انتظر لحظات ثم أعد المحاولة.',
    };
  }
  if (raw.includes('403') || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'تعذّر التحقق من صلاحية مفتاح Gemini API. يرجى مراجعة الإعدادات في لوحة Secrets.',
    };
  }
  return {
    status: 500,
    message: 'تعذّر توليد الخطة الإنتاجية حالياً. يرجى المحاولة مرة أخرى.',
  };
}

function chooseVisualTheme(format: string, topic: string): 'creator' | 'product' | 'street' {
  const normalized = `${format} ${topic}`.toLowerCase();
  if (
    format === 'product_review' ||
    format === 'direct_ad' ||
    /قهوة|منتج|عطر|مطعم|أكل|تصميم|متجر|كاميرا|ساعة|جهاز/.test(normalized)
  ) {
    return 'product';
  }
  if (
    format === 'story' ||
    format === 'behind_scenes' ||
    /سفر|شارع|مدينة|رحلة|وثائقي|قصة|يوم|كواليس/.test(normalized)
  ) {
    return 'street';
  }
  return 'creator';
}

function padTwo(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatSec(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${padTwo(m)}:${padTwo(s)}`;
}

function normalizePackPayload(raw: Record<string, unknown>, brief: Record<string, unknown>) {
  const hooksRaw = Array.isArray(raw.hooks) ? raw.hooks : [];
  const hooks = hooksRaw.slice(0, 5).map((h, i) => {
    const item = h as Record<string, unknown>;
    return {
      id: `hook-${i + 1}`,
      angle: String(item.angle ?? `خطاف ${i + 1}`),
      spokenLine: String(item.spokenLine ?? ''),
      onScreenText: String(item.onScreenText ?? ''),
      visualAction: String(item.visualAction ?? ''),
    };
  });

  const scenesRaw = Array.isArray(raw.scenes) ? raw.scenes : [];
  let cursor = 0;
  const scenes = scenesRaw.map((s, i) => {
    const item = s as Record<string, unknown>;
    const dur = Math.max(1, Math.min(30, Number(item.durationSec) || 4));
    const start = formatSec(cursor);
    cursor += dur;
    const end = formatSec(cursor);
    return {
      id: `scene-${i + 1}`,
      order: i + 1,
      timecodeStart: start,
      timecodeEnd: end,
      durationSec: dur,
      section: String(item.section ?? 'مشهد'),
      spokenLine: String(item.spokenLine ?? ''),
      onScreenText: String(item.onScreenText ?? ''),
      visualDirection: String(item.visualDirection ?? ''),
      cameraAngle: String(item.cameraAngle ?? ''),
      bRollIdea: String(item.bRollIdea ?? ''),
      soundCue: String(item.soundCue ?? ''),
      editingNote: String(item.editingNote ?? ''),
    };
  });

  return {
    title: String(raw.title ?? brief.topic ?? 'خطة فيديو قصير'),
    conceptSummary: String(raw.conceptSummary ?? ''),
    retentionStrategy: String(raw.retentionStrategy ?? ''),
    hooks,
    selectedHookId: hooks[0]?.id ?? 'hook-1',
    script: String(raw.script ?? ''),
    scenes,
    tiktokCaption: String(raw.tiktokCaption ?? ''),
    reelsCaption: String(raw.reelsCaption ?? ''),
    hashtags: Array.isArray(raw.hashtags)
      ? raw.hashtags.map((t) => String(t).trim()).filter(Boolean)
      : [],
    audioRecommendation: String(raw.audioRecommendation ?? ''),
    ctaOptions: Array.isArray(raw.ctaOptions)
      ? raw.ctaOptions.map((c) => String(c).trim()).filter(Boolean)
      : [],
    shootingChecklist: Array.isArray(raw.shootingChecklist)
      ? raw.shootingChecklist.map((c) => String(c).trim()).filter(Boolean)
      : [],
    visualTheme: chooseVisualTheme(String(brief.format ?? ''), String(brief.topic ?? '')),
  };
}

app.post('/api/produce', async (req: Request, res: Response) => {
  try {
    const brief = req.body?.brief;
    if (!brief || typeof brief.topic !== 'string' || brief.topic.trim().length < 4) {
      res.status(400).json({ error: 'يرجى كتابة فكرة أو موضوع الفيديو بشكل واضح (4 أحرف على الأقل).' });
      return;
    }

    const durationSec = Math.max(15, Math.min(90, Number(brief.durationSec) || 30));
    const targetScenes = durationSec <= 15 ? '4 إلى 5 مشاهد' : durationSec <= 30 ? '5 إلى 7 مشاهد' : durationSec <= 45 ? '7 إلى 9 مشاهد' : '8 إلى 11 مشهداً';

    const prompt = `أنشئ خطة إنتاج كاملة لفيديو قصير وفق المعطيات التالية:
- الفكرة / الموضوع: ${brief.topic.trim()}
- الجمهور المستهدف: ${typeof brief.targetAudience === 'string' && brief.targetAudience.trim() ? brief.targetAudience.trim() : 'الجمهور العربي المهتم بالمحتوى العملي'}
- المنصة: ${PLATFORM_LABELS[brief.platform] ?? 'TikTok وInstagram Reels'}
- المدة المستهدفة: ${durationSec} ثانية (قسّمها إلى ${targetScenes} بحيث يساوي مجموع durations نحو ${durationSec} ثانية)
- نوع الفيديو: ${FORMAT_LABELS[brief.format] ?? 'تعليمي سريع'}
- اللهجة / النبرة: ${DIALECT_LABELS[brief.dialect] ?? 'عربية بيضاء سلسة'}
- الهدف الرئيسي: ${GOAL_LABELS[brief.goal] ?? 'أعلى انتشار ومشاهدات'}
- إمكانية التصوير: ${SETUP_LABELS[brief.shootSetup] ?? 'تصوير بالهاتف فقط'}
- ملاحظات إضافية: ${typeof brief.extraNotes === 'string' && brief.extraNotes.trim() ? brief.extraNotes.trim() : 'لا توجد'}

اجعل الخطاف الأول هو الخطاف الافتراضي المستخدم في المشهد الأول وفي بداية النص الكامل للمُلقّن.`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: PRODUCER_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: PRODUCTION_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('EMPTY_MODEL_OUTPUT');
    }

    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const normalized = normalizePackPayload(parsed, brief);
    const now = new Date().toISOString();

    res.json({
      pack: {
        id: `pack-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        brief: { ...brief, durationSec },
        ...normalized,
      },
    });
  } catch (err) {
    console.error('Error in /api/produce:', err);
    const mapped = formatError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/refine', async (req: Request, res: Response) => {
  try {
    const { pack, instruction } = req.body ?? {};
    if (!pack || typeof instruction !== 'string' || instruction.trim().length < 2) {
      res.status(400).json({ error: 'يرجى تحديد تعليمات التعديل المطلوبة.' });
      return;
    }

    const nextDialect = /جزائرية|الجزائرية/.test(instruction)
      ? 'algerian'
      : pack.brief?.dialect;

    const prompt = `هذه هي الخطة الإنتاجية الحالية (بصيغة JSON):
${JSON.stringify({
  title: pack.title,
  conceptSummary: pack.conceptSummary,
  retentionStrategy: pack.retentionStrategy,
  hooks: pack.hooks,
  script: pack.script,
  scenes: pack.scenes,
  tiktokCaption: pack.tiktokCaption,
  reelsCaption: pack.reelsCaption,
  hashtags: pack.hashtags,
  audioRecommendation: pack.audioRecommendation,
  ctaOptions: pack.ctaOptions,
  shootingChecklist: pack.shootingChecklist,
})}

تعليمات المخرج / المستخدم للتعديل:
"${instruction.trim()}"

طبّق التعديل المطلوب بدقة مع الحفاظ على جودة الإيقاع والمعلومات المتوافقة مع معطيات المشروع (المنصة: ${PLATFORM_LABELS[pack.brief?.platform] ?? 'TikTok وReels'}، المدة المستهدفة: ${pack.brief?.durationSec ?? 30} ثانية، اللهجة: ${DIALECT_LABELS[nextDialect] ?? 'عربية بيضاء'}). أرجع الخطة الكاملة المحدّثة.`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: PRODUCER_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: PRODUCTION_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('EMPTY_MODEL_OUTPUT');
    }

    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const updatedBrief = { ...(pack.brief ?? {}), dialect: nextDialect };
    const normalized = normalizePackPayload(parsed, updatedBrief);

    res.json({
      pack: {
        ...pack,
        brief: updatedBrief,
        ...normalized,
        isTemplate: false,
        updatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Error in /api/refine:', err);
    const mapped = formatError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/hooks', async (req: Request, res: Response) => {
  try {
    const { topic, dialect, format, existingHooks } = req.body ?? {};
    if (typeof topic !== 'string' || topic.trim().length < 3) {
      res.status(400).json({ error: 'يرجى توفير موضوع الفيديو لاقتراح خطافات.' });
      return;
    }

    const prompt = `اقترح 4 خطافات افتتاحية جديدة ومبتكرة لأول 3 ثوانٍ لفيديو قصير عن: "${topic.trim()}".
- نوع الفيديو: ${FORMAT_LABELS[format] ?? 'تعليمي سريع'}
- اللهجة: ${DIALECT_LABELS[dialect] ?? 'عربية بيضاء سلسة'}
- لا تكرر هذه الخطافات السابقة: ${Array.isArray(existingHooks) ? existingHooks.join(' | ') : 'لا يوجد'}
نوّع الزوايا (مثال: صدمة غير متوقعة، تفنيد خطأ شائع، بداية من النتيجة، مقارنة حادة).`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: PRODUCER_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: HOOKS_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('EMPTY_MODEL_OUTPUT');
    }

    const parsed = JSON.parse(jsonText) as { hooks?: Array<Record<string, unknown>> };
    const hooks = (parsed.hooks ?? []).map((h, i) => ({
      id: `hook-extra-${Date.now()}-${i}`,
      angle: String(h.angle ?? `خطاف بديل ${i + 1}`),
      spokenLine: String(h.spokenLine ?? ''),
      onScreenText: String(h.onScreenText ?? ''),
      visualAction: String(h.visualAction ?? ''),
    }));

    res.json({ hooks });
  } catch (err) {
    console.error('Error in /api/hooks:', err);
    const mapped = formatError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kadr Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
