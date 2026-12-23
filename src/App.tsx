import { useCallback, useEffect, useState } from 'react';
import { BriefStudioView } from './components/BriefStudioView';
import { FramePreviewView } from './components/FramePreviewView';
import { LibraryView } from './components/LibraryView';
import { ScriptWorkspaceView } from './components/ScriptWorkspaceView';
import { TopBar } from './components/TopBar';
import { DEFAULT_BRIEF } from './data/presets';
import type { ProductionBrief, ProductionPack, StudioView } from './types';

const STORAGE_KEY = 'kadr_studio_packs_v1';

function loadSavedPacks(): ProductionPack[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>('studio');
  const [brief, setBrief] = useState<ProductionBrief>(DEFAULT_BRIEF);
  const [savedPacks, setSavedPacks] = useState<ProductionPack[]>(loadSavedPacks);
  const [activePack, setActivePack] = useState<ProductionPack | null>(null);
  const [previewSceneIndex, setPreviewSceneIndex] = useState(0);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isLoadingHooks, setIsLoadingHooks] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPacks));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [savedPacks]);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  }, []);

  const upsertSavedPack = useCallback((pack: ProductionPack) => {
    if (pack.isTemplate) return;
    setSavedPacks((prev) => {
      const idx = prev.findIndex((p) => p.id === pack.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = pack;
        return next;
      }
      return [pack, ...prev];
    });
  }, []);

  const handleProduce = async () => {
    setStudioError(null);
    setIsGenerating(true);
    try {
      const res = await fetch('/api/produce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'حدث خطأ أثناء إنشاء خطة الإنتاج.');
      }
      const pack = data.pack as ProductionPack;
      setActivePack(pack);
      upsertSavedPack(pack);
      setActiveView('script');
      notify('أصبحت خطة الإنتاج جاهزة للتعديل والتصوير');
    } catch (err) {
      setStudioError(
        err instanceof Error
          ? err.message
          : 'تعذّر الاتصال بالخادم حالياً. حاول مرة أخرى.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdatePack = useCallback(
    (next: ProductionPack) => {
      // Promote edited template to a real saved pack so edits persist
      const finalized = next.isTemplate
        ? {
            ...next,
            id: `pack-${Date.now()}`,
            isTemplate: false,
            updatedAt: new Date().toISOString(),
          }
        : next;
      setActivePack(finalized);
      upsertSavedPack(finalized);
    },
    [upsertSavedPack],
  );

  const handleRefinePack = async (instruction: string) => {
    if (!activePack) return;
    setRefineError(null);
    setIsRefining(true);
    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pack: activePack, instruction }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'تعذّر تطبيق التعديل على الخطة.');
      }
      const updated = data.pack as ProductionPack;
      const finalized = activePack.isTemplate
        ? { ...updated, id: `pack-${Date.now()}`, isTemplate: false }
        : updated;
      setActivePack(finalized);
      upsertSavedPack(finalized);
      notify('تم تحديث الخطة الإنتاجية');
    } catch (err) {
      setRefineError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء التعديل.',
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleGenerateMoreHooks = async () => {
    if (!activePack) return;
    setRefineError(null);
    setIsLoadingHooks(true);
    try {
      const res = await fetch('/api/hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activePack.brief.topic || activePack.title,
          dialect: activePack.brief.dialect,
          format: activePack.brief.format,
          existingHooks: activePack.hooks.map((h) => h.spokenLine),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'تعذّر اقتراح خطافات جديدة.');
      }
      const newHooks = Array.isArray(data.hooks) ? data.hooks : [];
      if (newHooks.length > 0) {
        const updated: ProductionPack = {
          ...activePack,
          id: activePack.isTemplate ? `pack-${Date.now()}` : activePack.id,
          isTemplate: false,
          hooks: [...newHooks, ...activePack.hooks].slice(0, 6),
          updatedAt: new Date().toISOString(),
        };
        setActivePack(updated);
        upsertSavedPack(updated);
        notify('تمت إضافة خطافات افتتاحية جديدة');
      }
    } catch (err) {
      setRefineError(
        err instanceof Error ? err.message : 'تعذّر اقتراح خطافات بديلة.',
      );
    } finally {
      setIsLoadingHooks(false);
    }
  };

  const handleDuplicate = (pack: ProductionPack) => {
    const now = new Date().toISOString();
    const copy: ProductionPack = {
      ...pack,
      id: `pack-${Date.now()}`,
      title: `${pack.title} (نسخة)`,
      isTemplate: false,
      createdAt: now,
      updatedAt: now,
    };
    setSavedPacks((prev) => [copy, ...prev]);
    notify('تم تكرار الخطة في مكتبة الإنتاج');
  };

  const handleDelete = (id: string) => {
    setSavedPacks((prev) => prev.filter((p) => p.id !== id));
    if (activePack?.id === id) {
      setActivePack(null);
      setActiveView('library');
    }
    notify('تم حذف الخطة من المكتبة');
  };

  return (
    <div className="min-h-screen bg-[#0E0F12] text-[#F3F4F6]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onNewProduction={() => {
          setStudioError(null);
          setActiveView('studio');
        }}
        hasActivePack={Boolean(activePack)}
      />

      <main className="pb-16">
        {activeView === 'studio' && (
          <BriefStudioView
            brief={brief}
            onChangeBrief={setBrief}
            onSubmit={handleProduce}
            isGenerating={isGenerating}
            errorMessage={studioError}
            onOpenTemplate={(bp) => {
              setActivePack(bp);
              setActiveView('script');
            }}
            onApplyTemplateBrief={(bp) => {
              setBrief({ ...bp.brief });
              notify('تم نسخ تفاصيل النموذج إلى المسودة');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'script' && activePack && (
          <ScriptWorkspaceView
            pack={activePack}
            onUpdatePack={handleUpdatePack}
            onOpenPreview={(idx = 0) => {
              setPreviewSceneIndex(idx);
              setActiveView('preview');
            }}
            onRefinePack={handleRefinePack}
            onGenerateMoreHooks={handleGenerateMoreHooks}
            isRefining={isRefining}
            isLoadingHooks={isLoadingHooks}
            refineError={refineError}
            onNotify={notify}
          />
        )}

        {activeView === 'preview' && activePack && (
          <FramePreviewView
            pack={activePack}
            initialSceneIndex={previewSceneIndex}
            onBackToScript={() => setActiveView('script')}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            items={savedPacks}
            onOpen={(pack) => {
              setActivePack(pack);
              setActiveView('script');
            }}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onCreateNew={() => setActiveView('studio')}
          />
        )}
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#343946] bg-[#1B1E25] px-4 py-2.5 text-xs font-medium text-[#F3F4F6] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
