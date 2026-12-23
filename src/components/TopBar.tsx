import type { StudioView } from '../types';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  onNewProduction: () => void;
  hasActivePack: boolean;
}

const NAV_ITEMS: Array<{ id: StudioView; label: string }> = [
  { id: 'studio', label: 'الاستوديو' },
  { id: 'script', label: 'السيناريو واللقطات' },
  { id: 'preview', label: 'معاينة الإطار' },
  { id: 'library', label: 'مكتبة الإنتاج' },
];

export function TopBar({
  activeView,
  onSelectView,
  onNewProduction,
  hasActivePack,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-[#262A33] bg-[#0E0F12]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-[#F3F4F6] transition-colors hover:text-white"
        >
          كادر
        </button>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const disabled = !hasActivePack && (item.id === 'script' || item.id === 'preview');
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectView(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors ${
                  disabled
                    ? 'cursor-not-allowed text-[#525866]'
                    : isActive
                      ? 'text-[#F3F4F6]'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#E5483B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onNewProduction}
            className="shrink-0 whitespace-nowrap rounded-lg bg-[#E5483B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E]"
          >
            إنتاج جديد
          </button>
        </div>
      </div>

      <nav
        aria-label="التنقل للهاتف"
        className="flex items-center gap-1 overflow-x-auto border-t border-[#262A33] bg-[#0E0F12] px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          const disabled = !hasActivePack && (item.id === 'script' || item.id === 'preview');
          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectView(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                disabled
                  ? 'text-[#525866]'
                  : isActive
                    ? 'bg-[#1B1E25] text-white'
                    : 'text-[#9CA3AF]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
