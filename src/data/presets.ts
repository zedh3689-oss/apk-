import type {
  Dialect,
  DurationSec,
  Platform,
  ProductionBrief,
  ProductionGoal,
  ProductionPack,
  ShootSetup,
  VideoFormat,
  VisualThemeKey,
} from '../types';

export const VISUAL_FRAMES: Record<
  VisualThemeKey,
  { src: string; alt: string; title: string; subtitle: string }
> = {
  creator: {
    src: '/src/assets/images/frame_studio_creator_1797982494991.jpg',
    alt: 'إعداد استوديو تصوير عمودي لمقدّم محتوى مع كاميرا وميكروفون وإضاءة دافئة',
    title: 'تحدّث مباشر وتعليمي',
    subtitle: 'إضاءة دافئة ومواجهة صريحة للكاميرا',
  },
  product: {
    src: '/src/assets/images/frame_product_broll_1797982495977.jpg',
    alt: 'لقطة مقربة سينمائية لصب القهوة المختصة في كوب خزفي على حجر داكن',
    title: 'لقطات B-Roll ومنتجات',
    subtitle: 'إيقاع بصري حسّي وتفاصيل مقربة',
  },
  street: {
    src: '/src/assets/images/frame_street_doc_1797982495606.jpg',
    alt: 'مشهد شارع مسائي سينمائي بعد المطر مع انعكاس أضواء المقهى الدافئة',
    title: 'قصة وسرد وثائقي',
    subtitle: 'بناء درامي وحركة كاميرا واقعية',
  },
};

export const PLATFORM_OPTIONS: Array<{ value: Platform; label: string }> = [
  { value: 'both', label: 'الاثنين معاً' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'reels', label: 'Instagram Reels' },
];

export const DURATION_OPTIONS: Array<{ value: DurationSec; label: string }> = [
  { value: 15, label: '15 ثانية' },
  { value: 30, label: '30 ثانية' },
  { value: 45, label: '45 ثانية' },
  { value: 60, label: '60 ثانية' },
  { value: 90, label: '90 ثانية' },
];

export const FORMAT_OPTIONS: Array<{ value: VideoFormat; label: string }> = [
  { value: 'educational', label: 'تعليمي سريع' },
  { value: 'story', label: 'قصة مشوّقة' },
  { value: 'product_review', label: 'مراجعة منتج' },
  { value: 'hot_take', label: 'رأي جريء' },
  { value: 'behind_scenes', label: 'كواليس وتجربة' },
  { value: 'direct_ad', label: 'إعلاني مباشر' },
];

export const DIALECT_OPTIONS: Array<{ value: Dialect; label: string }> = [
  { value: 'white_arabic', label: 'عربية بيضاء سلسة' },
  { value: 'gulf', label: 'خليجية' },
  { value: 'egyptian', label: 'مصرية' },
  { value: 'levantine', label: 'شامية' },
  { value: 'algerian', label: 'جزائرية' },
  { value: 'maghrebi', label: 'مغاربية' },
  { value: 'modern_standard', label: 'فصحى معاصرة' },
];

export const GOAL_OPTIONS: Array<{ value: ProductionGoal; label: string }> = [
  { value: 'reach', label: 'انتشار ومشاهدات' },
  { value: 'saves', label: 'حفظ ومشاركة' },
  { value: 'comments', label: 'تعليقات ونقاش' },
  { value: 'conversion', label: 'مبيعات وتحويل' },
];

export const SETUP_OPTIONS: Array<{ value: ShootSetup; label: string }> = [
  { value: 'phone_only', label: 'تصوير بالهاتف فقط' },
  { value: 'talking_head', label: 'مقدّم أمام الكاميرا' },
  { value: 'voiceover_broll', label: 'تعليق صوتي وB-Roll' },
  { value: 'studio', label: 'استوديو متكامل' },
];

export const PLATFORM_LABEL_MAP: Record<Platform, string> = {
  tiktok: 'TikTok',
  reels: 'Instagram Reels',
  both: 'TikTok و Reels',
};

export const FORMAT_LABEL_MAP: Record<VideoFormat, string> = {
  educational: 'تعليمي سريع',
  story: 'قصة مشوّقة',
  product_review: 'مراجعة منتج',
  hot_take: 'رأي جريء',
  behind_scenes: 'كواليس وتجربة',
  direct_ad: 'إعلاني مباشر',
};

export const DIALECT_LABEL_MAP: Record<Dialect, string> = {
  white_arabic: 'عربية بيضاء',
  gulf: 'خليجية',
  egyptian: 'مصرية',
  levantine: 'شامية',
  algerian: 'جزائرية',
  maghrebi: 'مغاربية',
  modern_standard: 'فصحى معاصرة',
};

export const GOAL_LABEL_MAP: Record<ProductionGoal, string> = {
  reach: 'انتشار ومشاهدات',
  saves: 'حفظ ومشاركة',
  comments: 'تعليقات ونقاش',
  conversion: 'مبيعات وتحويل',
};

export const SETUP_LABEL_MAP: Record<ShootSetup, string> = {
  phone_only: 'هاتف فقط',
  talking_head: 'مباشر للكاميرا',
  voiceover_broll: 'صوت وB-Roll',
  studio: 'استوديو متكامل',
};

export const DEFAULT_BRIEF: ProductionBrief = {
  topic: '',
  targetAudience: '',
  platform: 'both',
  durationSec: 30,
  format: 'educational',
  dialect: 'white_arabic',
  goal: 'saves',
  shootSetup: 'phone_only',
  extraNotes: '',
};

export const STARTER_BLUEPRINTS: ProductionPack[] = [
  {
    id: 'template-creator-hooks',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
    isTemplate: true,
    visualTheme: 'creator',
    brief: {
      topic: 'أخطاء تقتل المشاهدات في أول 3 ثوانٍ من الفيديو القصير وكيف تصلحها فوراً',
      targetAudience: 'صنّاع المحتوى وأصحاب المشاريع الصغيرة',
      platform: 'both',
      durationSec: 30,
      format: 'educational',
      dialect: 'white_arabic',
      goal: 'saves',
      shootSetup: 'talking_head',
      extraNotes: 'إيقاع حاد بدون مقدمات طويلة، مناسب لتصوير مكتب بسيط.',
    },
    title: 'لماذا يغلق المشاهد فيديوك خلال ثانيتين؟',
    conceptSummary:
      'تفكيك عملي ومباشر لثلاثة أخطاء شائعة في افتتاحية الفيديوهات القصيرة، مع مقارنة سريعة قبل وبعد لكل خطأ.',
    retentionStrategy:
      'البدء بخطاف نفي مباشر يتبعه تغيير كادر كل 3 إلى 4 ثوانٍ، مع إظهار العنوان النصي قبل نطق الجملة بجزء من الثانية لرفع الفضول.',
    hooks: [
      {
        id: 'hook-1',
        angle: 'صدمة مباشرة',
        spokenLine: 'أول جملة تقولها في فيديوك هي غالباً السبب الوحيد اللي يخلي الناس تقلّب فوراً.',
        onScreenText: 'أول جملة تقتل فيديوك',
        visualAction: 'اقترب نحو العدسة بخطوة سريعة واقطع الصمت فوراً مع إشارة يد واحدة.',
      },
      {
        id: 'hook-2',
        angle: 'مقارنة عكسية',
        spokenLine: 'لا تقل "مرحباً بكم اليوم"... ابدأ مباشرة بالنتيجة اللي يبحث عنها المشاهد.',
        onScreenText: 'احذف هذه البداية الآن',
        visualAction: 'عرض شاشة هاتف وهمية تُشطب عليها الجملة الأولى بعلامة حمراء نظيفة.',
      },
      {
        id: 'hook-3',
        angle: 'سؤال كاشف',
        spokenLine: 'لو مشاهداتك توقف عند 300 مشاهدة، جرّب تغيير أول ثانيتين فقط قبل ما تغيّر الفكرة.',
        onScreenText: 'المشكلة في أول ثانيتين',
        visualAction: 'تغيير مفاجئ في الإضاءة أو زاوية الكاميرا من جانبية إلى أمامية مع بداية الكلام.',
      },
    ],
    selectedHookId: 'hook-1',
    script:
      'أول جملة تقولها في فيديوك هي غالباً السبب الوحيد اللي يخلي الناس تقلّب فوراً. (وقفة) الخطأ الأول: إنك تعرّف نفسك قبل ما تعطي المشاهد قيمة؛ هو ما يعرفك لسه، هو يبغى يعرف إيش بيستفيد. الخطأ الثاني: تبدأ من دون حركة بصرية؛ إذا الشاشة ثابتة أول ثانيتين، العين تمل وتتحرك. الخطأ الثالث: تحشر الموضوع كامل في جملة طويلة بلا إيقاع. الحل؟ ابدأ بأكبر نتيجة أو أغرب تفصيلة، وخلي أول لقطة تتحرك من أول إطار. احفظ الفيديو وارجع له قبل ما تصوّر المقطع الجاي.',
    scenes: [
      {
        id: 'scene-1',
        order: 1,
        timecodeStart: '00:00',
        timecodeEnd: '00:04',
        durationSec: 4,
        section: 'خطاف',
        spokenLine: 'أول جملة تقولها في فيديوك هي غالباً السبب الوحيد اللي يخلي الناس تقلّب فوراً.',
        onScreenText: 'أول جملة تقتل فيديوك',
        visualDirection: 'المقدّم ينظر مباشرة للعدسة، وقفة جسم مائلة قليلاً للأمام.',
        cameraAngle: 'لقطة متوسطة قريبة مع Zoom-in خفيف',
        bRollIdea: 'تلاشي سريع لمشاهد تمرير الشاشة بإبهام اليد.',
        soundCue: 'صوت Whoosh مكتوم يتوقف فجأة مع آخر كلمة.',
        editingNote: 'قطع حاد قبل النفس الأول وحذف أي فراغ زمني.',
      },
      {
        id: 'scene-2',
        order: 2,
        timecodeStart: '00:04',
        timecodeEnd: '00:11',
        durationSec: 7,
        section: 'الخطأ الأول',
        spokenLine: 'الخطأ الأول: إنك تعرّف نفسك قبل ما تعطي المشاهد قيمة؛ هو ما يعرفك لسه، هو يبغى يعرف إيش بيستفيد.',
        onScreenText: '1. لا تعرّف نفسك أولاً',
        visualDirection: 'رفع إصبع واحد مع إيماءة هادئة ونبرة واثقة.',
        cameraAngle: 'انتقال إلى زاوية 45 درجة قريبة',
        bRollIdea: 'قصاصة نصية تشطب جملة "أهلاً بكم في حسابي".',
        soundCue: 'نقرة خشبية خفيفة عند ظهور الرقم 1.',
        editingNote: 'Jump Cut منتصف الجملة عند "هو يبغى يعرف".',
      },
      {
        id: 'scene-3',
        order: 3,
        timecodeStart: '00:11',
        timecodeEnd: '00:18',
        durationSec: 7,
        section: 'الخطأ الثاني',
        spokenLine: 'الخطأ الثاني: تبدأ من دون حركة بصرية؛ إذا الشاشة ثابتة أول ثانيتين، العين تمل وتتحرك.',
        onScreenText: '2. شاشة ثابتة = ملل',
        visualDirection: 'الإشارة بيدين جانبيتين لإبراز الفرق بين الثبات والحركة.',
        cameraAngle: 'رجوع إلى اللقطة الأمامية مع حركة يدوية طفيفة',
        bRollIdea: 'مقارنة شاشة منقسمة: متحدث ثابت مقابل لقطة بداية بحركة.',
        soundCue: 'إيقاع خفيف يبدأ بالصعود تدريجياً.',
        editingNote: 'إضافة حركة نصية سريعة تتزامن مع كلمة "تتحرك".',
      },
      {
        id: 'scene-4',
        order: 4,
        timecodeStart: '00:18',
        timecodeEnd: '00:25',
        durationSec: 7,
        section: 'الحل العملي',
        spokenLine: 'الحل؟ ابدأ بأكبر نتيجة أو أغرب تفصيلة، وخلي أول لقطة تتحرك من أول إطار.',
        onScreenText: 'ابدأ من النتيجة فوراً',
        visualDirection: 'ابتسامة هادئة وثبات في الصوت لإبراز الحل.',
        cameraAngle: 'تقريب تدريجي بطيء نحو الوجه',
        bRollIdea: 'لقطة كواليس تحريك الهاتف على الحامل قبل التسجيل.',
        soundCue: 'خفض الإيقاع لحظة ثم ضربة واضحة عند "الحل؟".',
        editingNote: 'تباين لوني بسيط يبرز الكلمات المفتاحية بالأبيض والبرتقالي الداكن.',
      },
      {
        id: 'scene-5',
        order: 5,
        timecodeStart: '00:25',
        timecodeEnd: '00:30',
        durationSec: 5,
        section: 'دعوة لاتخاذ إجراء',
        spokenLine: 'احفظ الفيديو وارجع له قبل ما تصوّر المقطع الجاي.',
        onScreenText: 'احفظه قبل التصوير القادم',
        visualDirection: 'نظرة ثابتة نحو الكاميرا وإيماءة حفظ بسيطة.',
        cameraAngle: 'لقطة قريبة متوسطة مستقرة',
        bRollIdea: 'تلاشي ناعم إلى نهاية الفيديو من دون شاشة سوداء طويلة.',
        soundCue: 'إغلاق إيقاعي نظيف بدون صدى مبالغ فيه.',
        editingNote: 'إنهاء الكليب على الكلمة الأخيرة مباشرة لرفع معدل إعادة المشاهدة.',
      },
    ],
    tiktokCaption: 'تغيير أول 3 ثوانٍ غيّر أداء أغلب مقاطعنا — أي خطأ كنت تقع فيه أكثر؟',
    reelsCaption:
      'ثلاث تفاصيل بسيطة تفرّق بين فيديو يُشاهَد حتى النهاية وفيديو يُتخطّى في ثانيتين.\nاحفظ القائمة وطبّقها في تصويرك القادم.',
    hashtags: [
      '#صناعة_المحتوى',
      '#مونتاج',
      '#تصوير_فيديو',
      '#تيك_توك',
      '#ريلز',
      '#كتابة_السيناريو',
      '#نمو_الحساب',
    ],
    audioRecommendation:
      'موسيقى Lo-fi إيقاعية خفيفة بسرعة متوسطة (95-105 BPM) بمستوى منخفض جداً (-22dB) حتى يبقى الصوت البشري حاداً ومسيطراً.',
    ctaOptions: [
      'احفظ الفيديو وارجع له قبل ما تصوّر المقطع الجاي.',
      'اكتب لي في التعليقات أول جملة تفكر تستخدمها في فيديوك القادم.',
      'أرسل المقطع لصديقك اللي لسه يبدأ فيديوهاته بـ "مرحباً بكم".',
    ],
    shootingChecklist: [
      'تنظيف عدسة الهاتف/الكاميرا وضبط الإضاءة الجانبية على 45 درجة.',
      'تثبيت الميكروفون أو الاقتراب من الهاتف لتفادي صدى الغرفة.',
      'تصوير جملة الخطاف مرتين بنبرتين مختلفتين للاختيار في المونتاج.',
      'ترك مساحة فارغة أعلى الرأس وأسفل الإطار لتفادي تداخل أزرار TikTok.',
    ],
  },
  {
    id: 'template-coffee-broll',
    createdAt: '2026-12-19T14:30:00.000Z',
    updatedAt: '2026-12-19T14:30:00.000Z',
    isTemplate: true,
    visualTheme: 'product',
    brief: {
      topic: 'إعلان قصير لمحمصة قهوة مختصة يبرز طقوس الصب الصباحية في 15 ثانية',
      targetAudience: 'عشّاق القهوة المختصة في المدن الخليجية والعربية',
      platform: 'reels',
      durationSec: 15,
      format: 'direct_ad',
      dialect: 'gulf',
      goal: 'conversion',
      shootSetup: 'voiceover_broll',
      extraNotes: 'إحساس بصري دافئ وأصوات طبيعية ASMR.',
    },
    title: 'أول رشفة ما تنسى — إعلان 15 ثانية',
    conceptSummary:
      'فيلم إعلاني مصغّر يعتمد على الإيقاع الصوتي الطبيعي (صبّ الماء، طحن البن، تصاعد البخار) مع تعليق صوتي مقتضب وهادئ.',
    retentionStrategy:
      'صدمة صوتية نظيفة في أول ثانية (صوت فتح العبوة وتقطير الماء) قبل دخول أي جملة كلامية، ثم انتقالات مطابقة للحركة (Match Cuts).',
    hooks: [
      {
        id: 'hook-1',
        angle: 'حسّي وصوتي',
        spokenLine: 'القهوة الزينة ما تحتاج تبرير... ريحتها تشرح نفسها من أول صبّة.',
        onScreenText: 'من أول صبّة تفرق',
        visualAction: 'لقطة ماكرو للماء الساخن ينزل بخيط رفيع فوق البن المحمّص مع تصاعد البخار.',
      },
      {
        id: 'hook-2',
        angle: 'وعد صباحي',
        spokenLine: 'لو صباحك يبدأ بسرعة، هذا الكوب هو الثلاث دقايق اللي ترجعلك روقانك.',
        onScreenText: '3 دقائق تغيّر صباحك',
        visualAction: 'إغلاق سريع لباب المكتب ثم قطع حاد على بخار الكوب الدافئ.',
      },
    ],
    selectedHookId: 'hook-1',
    script:
      'القهوة الزينة ما تحتاج تبرير... ريحتها تشرح نفسها من أول صبّة. تحميص أسبوعي طازج يوصلك بنكهة متوازنة بين الشوكولاتة الداكنة وحلاوة الكراميل. جرّب محصولنا الجديد من الرابط في البايو.',
    scenes: [
      {
        id: 'scene-1',
        order: 1,
        timecodeStart: '00:00',
        timecodeEnd: '00:04',
        durationSec: 4,
        section: 'خطاف حسّي',
        spokenLine: 'القهوة الزينة ما تحتاج تبرير...',
        onScreenText: 'من أول صبّة',
        visualDirection: 'لقطة مقربة جداً لتيار الماء الأسود الساخن وهو يلامس الكوب الخزفي.',
        cameraAngle: 'ماكرو بطيء 60 إطار بالثانية مع إضاءة خلفية',
        bRollIdea: 'تركيز البؤرة ينتقل من حافة الإبريق إلى سطح القهوة.',
        soundCue: 'صوت صبّ طبيعي نقي ومكبّر قليلاً.',
        editingNote: 'إبطاء السرعة إلى 50% لثانيتين ثم عودة للسرعة الطبيعية.',
      },
      {
        id: 'scene-2',
        order: 2,
        timecodeStart: '00:04',
        timecodeEnd: '00:09',
        durationSec: 5,
        section: 'إبراز القيمة',
        spokenLine: 'تحميص أسبوعي طازج يوصلك بنكهة متوازنة بين الشوكولاتة الداكنة وحلاوة الكراميل.',
        onScreenText: 'تحميص طازج · إيحاءات متوازنة',
        visualDirection: 'تتابع سريع لطحن البن وانسكاب القهوة مع بخار مضاء جانبياً.',
        cameraAngle: 'حركة دفع جانبية Slider خفيفة',
        bRollIdea: 'لقطة سقوط حبات البن المحمّص فوق سطح حجري داكن.',
        soundCue: 'صوت طاحونة مكتوم يتبعه نقرة كوب خزفي على الرخام.',
        editingNote: 'قطع على إيقاع الصوت في كل لقطة.',
      },
      {
        id: 'scene-3',
        order: 3,
        timecodeStart: '00:09',
        timecodeEnd: '00:15',
        durationSec: 6,
        section: 'دعوة للشراء',
        spokenLine: 'جرّب محصولنا الجديد من الرابط في البايو.',
        onScreenText: 'اطلبه الآن من البايو',
        visualDirection: 'يد ترفع الكوب بهدوء نحو الضوء وتترك مساحة نظيفة للشعار أو الرابط.',
        cameraAngle: 'لقطة ثابتة متوازنة مع عزل عميق للخلفية',
        bRollIdea: 'ظهور هادئ لاسم المحمصة أسفل المنتصف ضمن المنطقة الآمنة.',
        soundCue: 'هدوء موسيقي مع صوت تنهيدة بخار خفيفة.',
        editingNote: 'تدرج لوني دافئ يبرز درجات الكراميل واللون الداكن.',
      },
    ],
    tiktokCaption: 'الصباح له طقوسه... أي إيحاء تفضّل في كوبك الأول؟',
    reelsCaption:
      'تحميص أسبوعي طازج يصل إليك بأعلى توازن بين القوام والحلاوة.\nتصفّح المحصول الجديد عبر الرابط في البايو.',
    hashtags: ['#قهوة_مختصة', '#تحميص_طازج', '#صباح_الخير', '#ريلز_إعلاني', '#إسبريسو', '#تصوير_منتجات'],
    audioRecommendation:
      'اعتمد أولاً على أصوات التحضير الطبيعية (ASMR) مع خلفية بيانو أو وتر هادئ بمستوى -24dB.',
    ctaOptions: [
      'جرّب محصولنا الجديد من الرابط في البايو.',
      'احفظ المقطع لوقت طلبك القادم من المحمصة.',
    ],
    shootingChecklist: [
      'التصوير بسرعة 60fps لإمكانية التبطيء السلس في المونتاج.',
      'استخدام مصدر ضوء جانبي أو خلفي لإظهار البخار بوضوح.',
      'تسجيل أصوات الصبّ والطحن بميكروفون قريب في هدوء تام.',
      'مسح قطرات الماء الزائدة من خارج الكوب قبل التصوير.',
    ],
  },
  {
    id: 'template-street-story',
    createdAt: '2026-12-18T19:15:00.000Z',
    updatedAt: '2026-12-18T19:15:00.000Z',
    isTemplate: true,
    visualTheme: 'street',
    brief: {
      topic: 'قصة قصيرة عن أصعب قرار ترك وظيفة ثابتة وبناء استوديو مستقل في عام واحد',
      targetAudience: 'الشباب الطموح والمستقلين في المجالات الإبداعية',
      platform: 'tiktok',
      durationSec: 45,
      format: 'story',
      dialect: 'levantine',
      goal: 'comments',
      shootSetup: 'voiceover_broll',
      extraNotes: 'إيقاع وثائقي دافئ مع لحظات صمت محسوبة.',
    },
    title: 'ليلة المطر التي غيّرت مساري بالكامل',
    conceptSummary:
      'سرد وثائقي شخصي يبدأ من لحظة توتر حقيقية، ثم يكشف التدرج الواقعي من الخوف إلى أول عميل مستقل بدون مثالية مبالغ فيها.',
    retentionStrategy:
      'بناء فجوة فضولية في أول جملة ("كان في حسابي أقل من مصروف شهر") والانتقال بين لقطات الشارع الهادئة ولقطات العمل المكثّف.',
    hooks: [
      {
        id: 'hook-1',
        angle: 'اعتراف صريح',
        spokenLine: 'يوم قدّمت استقالتي كان المطر نازل، وفي حسابي ما يكفي غير مصروف شهر ونص.',
        onScreenText: 'مصروف شهر ونص فقط',
        visualAction: 'لقطة مشي بطيء في شارع مبلول ليلاً وانعكاس أضواء دافئة على الرصيف.',
      },
      {
        id: 'hook-2',
        angle: 'سؤال إنساني',
        spokenLine: 'كل الناس نصحوني أستنّى "الوقت المناسب"... بس الحقيقة إنه ما عمره بيجي.',
        onScreenText: 'كذبة الوقت المناسب',
        visualAction: 'مشهد مقهى هادئ من الخارج في المساء مع إيقاف حركة الصورة لحظة.',
      },
    ],
    selectedHookId: 'hook-1',
    script:
      'يوم قدّمت استقالتي كان المطر نازل، وفي حسابي ما يكفي غير مصروف شهر ونص. (وقفة) كنت مفكّر إن أول أسبوع رح يكون بداية حلم... بس فعلياً قضيته كامل قدام شاشة فاضية. ما كان في أي عميل، والتلفون ساكت. (وقفة) في الأسبوع الثالث قررت أوقف التفكير الزايد وأصوّر ثلاث أفكار مجانية لمتاجر قريبة مني. أول رد إجا بعد يومين، ومن وقتها ما وقّفنا. مو لأنني كنت أذكى، بس لأنني تحرّكت وأنا خايف. لو معك نفس القرار اليوم، شو أكبر شيء موقفك؟',
    scenes: [
      {
        id: 'scene-1',
        order: 1,
        timecodeStart: '00:00',
        timecodeEnd: '00:06',
        durationSec: 6,
        section: 'خطاف قصصي',
        spokenLine: 'يوم قدّمت استقالتي كان المطر نازل، وفي حسابي ما يكفي غير مصروف شهر ونص.',
        onScreenText: 'مصروف شهر ونص فقط',
        visualDirection: 'مشي هادئ على رصيف مبتل مساءً مع أضواء مقهى دافئة.',
        cameraAngle: 'لقطة تتبع من الخلف (Tracking Shot)',
        bRollIdea: 'انعكاس أضواء السيارات على الماء فوق الأسفلت.',
        soundCue: 'صوت مطر خفيف مع دخول صوت الراوي قريب وواضح.',
        editingNote: 'إبقاء الجملة بدون موسيقى في أول 3 ثوانٍ لزيادة التأثير.',
      },
      {
        id: 'scene-2',
        order: 2,
        timecodeStart: '00:06',
        timecodeEnd: '00:16',
        durationSec: 10,
        section: 'المشكلة',
        spokenLine: 'كنت مفكّر إن أول أسبوع رح يكون بداية حلم... بس فعلياً قضيته كامل قدام شاشة فاضية. ما كان في أي عميل، والتلفون ساكت.',
        onScreenText: 'الأسبوع الأول: صفر عملاء',
        visualDirection: 'جلوس أمام مكتب مظلم مضاء بشاشة حاسوب فقط، لقطة جانبية.',
        cameraAngle: 'لقطة ثابتة متوسطة مع فراغ حول الشخص يوحي بالوحدة',
        bRollIdea: 'لقطة قريبة لهاتف مقلوب على الطاولة من دون إشعارات.',
        soundCue: 'دخول لحن بيانو خافت بطيء.',
        editingNote: 'تباين لوني أزرق بارد لترسيخ الإحساس بالتوتر.',
      },
      {
        id: 'scene-3',
        order: 3,
        timecodeStart: '00:16',
        timecodeEnd: '00:29',
        durationSec: 13,
        section: 'نقطة التحوّل',
        spokenLine: 'في الأسبوع الثالث قررت أوقف التفكير الزايد وأصوّر ثلاث أفكار مجانية لمتاجر قريبة مني. أول رد إجا بعد يومين، ومن وقتها ما وقّفنا.',
        onScreenText: 'ثلاث خطوات مجانية غيّرت المسار',
        visualDirection: 'تسارع إيقاع اللقطات: تجهيز كاميرا، كتابة ملاحظات، رسالة قبول على الهاتف.',
        cameraAngle: 'قطع سريع بين 3 زوايا قريبة ومتحركة',
        bRollIdea: 'دوران الشاشة من البرد إلى الدفء اللوني تدريجياً.',
        soundCue: 'نبض إيقاعي دافئ يتصاعد بلطف.',
        editingNote: 'تقليل طول كل لقطة إلى ثانيتين لإيصال شعور الانطلاق.',
      },
      {
        id: 'scene-4',
        order: 4,
        timecodeStart: '00:29',
        timecodeEnd: '00:45',
        durationSec: 16,
        section: 'الخلاصة والسؤال',
        spokenLine: 'مو لأنني كنت أذكى، بس لأنني تحرّكت وأنا خايف. لو معك نفس القرار اليوم، شو أكبر شيء موقفك؟',
        onScreenText: 'تحرّك وأنت خايف',
        visualDirection: 'لقطة مسائية مفتوحة على أفق المدينة مع هدوء تام.',
        cameraAngle: 'لقطة عريضة بطيئة ثم ثبات عند السؤال الأخير',
        bRollIdea: 'ظهور السؤال الأخير كنص نظيف في الثلث الأوسط.',
        soundCue: 'تلاشي الموسيقى مع صوت مدينة بعيد.',
        editingNote: 'وقفة صمت قصيرة بعد جملة "وأنا خايف" قبل طرح السؤال.',
      },
    ],
    tiktokCaption: 'الخطوة الأولى دايماً ما بتكون جاهزة 100% — شو القرار اللي مأجّله لهلق؟',
    reelsCaption:
      'قصة الأسبوعين اللي غيّروا طريقة تفكيري بالشغل الحر.\nأحياناً الحركة البسيطة وسط الخوف أهم من ألف خطة مثالية.',
    hashtags: ['#قصة_نجاح', '#عمل_حر', '#ريادة_أعمال', '#سرد_قصصي', '#تيك_توك', '#صناعة_الأثر'],
    audioRecommendation:
      'موسيقى سينمائية هادئة (Ambient Piano) تتصاعد تدريجياً بعد الثانية 16 وتنسحب مع السؤال الختامي.',
    ctaOptions: [
      'لو معك نفس القرار اليوم، شو أكبر شيء موقفك؟',
      'احفظ القصة لليوم اللي تحس فيه إنك عالق قبل البداية.',
    ],
    shootingChecklist: [
      'تصوير 6 إلى 8 لقطات B-Roll عمودية متنوعة للشارع والمكتب.',
      'تسجيل التعليق الصوتي في مكان هادئ بصوت قريب وطبيعي غير متكلف.',
      'استخدام انتقالات Cut طبيعية بدلاً من المؤثرات الجاهزة المبالغ فيها.',
    ],
  },
];
