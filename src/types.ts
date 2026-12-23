export type Platform = 'tiktok' | 'reels' | 'both';

export type DurationSec = 15 | 30 | 45 | 60 | 90;

export type VideoFormat =
  | 'educational'
  | 'story'
  | 'product_review'
  | 'hot_take'
  | 'behind_scenes'
  | 'direct_ad';

export type Dialect =
  | 'white_arabic'
  | 'gulf'
  | 'egyptian'
  | 'levantine'
  | 'algerian'
  | 'maghrebi'
  | 'modern_standard';

export type ProductionGoal = 'reach' | 'saves' | 'comments' | 'conversion';

export type ShootSetup = 'phone_only' | 'talking_head' | 'voiceover_broll' | 'studio';

export type StudioView = 'studio' | 'script' | 'preview' | 'library';

export type VisualThemeKey = 'creator' | 'product' | 'street';

export interface ProductionBrief {
  topic: string;
  targetAudience: string;
  platform: Platform;
  durationSec: DurationSec;
  format: VideoFormat;
  dialect: Dialect;
  goal: ProductionGoal;
  shootSetup: ShootSetup;
  extraNotes: string;
}

export interface HookOption {
  id: string;
  angle: string;
  spokenLine: string;
  onScreenText: string;
  visualAction: string;
}

export interface SceneItem {
  id: string;
  order: number;
  timecodeStart: string;
  timecodeEnd: string;
  durationSec: number;
  section: string;
  spokenLine: string;
  onScreenText: string;
  visualDirection: string;
  cameraAngle: string;
  bRollIdea: string;
  soundCue: string;
  editingNote: string;
}

export interface ProductionPack {
  id: string;
  createdAt: string;
  updatedAt: string;
  isTemplate?: boolean;
  visualTheme: VisualThemeKey;
  brief: ProductionBrief;
  title: string;
  conceptSummary: string;
  retentionStrategy: string;
  hooks: HookOption[];
  selectedHookId: string;
  script: string;
  scenes: SceneItem[];
  tiktokCaption: string;
  reelsCaption: string;
  hashtags: string[];
  audioRecommendation: string;
  ctaOptions: string[];
  shootingChecklist: string[];
}
