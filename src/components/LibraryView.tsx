import { useMemo, useState } from 'react';
import { Copy, FolderOpen, Search, Trash2 } from 'lucide-react';
import {
  DIALECT_LABEL_MAP,
  FORMAT_LABEL_MAP,
  PLATFORM_LABEL_MAP,
} from '../data/presets';
import type { Platform, ProductionPack } from '../types';
import { getTotalDuration } from '../utils/export';

interface LibraryViewProps {
  items: ProductionPack[];
  onOpen: (pack: ProductionPack) => void;
  onDuplicate: (pack: ProductionPack) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

export function LibraryView({
  items,
  onOpen,
  onDuplicate,
  onDelete,
  onCreateNew,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'all' | Platform>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesPlatform =
        platformFilter === 'all' || item.brief.platform === platformFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.brief.topic.toLowerCase().includes(q) ||
        item.conceptSummary.toLowerCase().includes(q);
      return matchesPlatform && matchesQuery;
    });
  }, [items, platformFilter, query]);

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 sm:py-12">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#262A33] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F3F4F6] sm:text-3xl">
            مكتبة الإنتاج المحفوظة
          </h1>
          <p className="mt-1.5 text-sm text-[#9CA3AF]">
            تُحفظ خططك الإنتاجية محلياً في متصفحك للرجوع إليها وتعديلها في أي وقت.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="min-h-[40px] shrink-0 whitespace-nowrap rounded-lg bg-[#E5483B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E]"
        >
          خطة جديدة
        </button>
      </div>

      {/* Search & Platform Filter Bar */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالعنوان أو موضوع الفيديو..."
            className="min-h-[42px] w-full rounded-lg border border-[#262A33] bg-[#15171C] py-2 pr-10 pl-4 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#E5483B] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#262A33] bg-[#15171C] p-1">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'both', label: 'الاثنين' },
              { id: 'tiktok', label: 'TikTok' },
              { id: 'reels', label: 'Reels' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPlatformFilter(opt.id)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                platformFilter === opt.id
                  ? 'bg-[#262A33] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#262A33] bg-[#15171C] px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[#F3F4F6]">
            {items.length === 0
              ? 'لا توجد خطط إنتاج محفوظة بعد'
              : 'لا توجد نتائج مطابقة للبحث'}
          </p>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            {items.length === 0
              ? 'ابدأ بكتابة فكرة فيديو جديدة في الاستوديو وستُحفظ هنا تلقائياً.'
              : 'جرّب تغيير كلمة البحث أو عرض جميع المنصات.'}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-6 rounded-lg bg-[#E5483B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D43B2E]"
            >
              إنتاج أول خطة
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#262A33] border-y border-[#262A33]">
          {filtered.map((item) => {
            const totalSec = getTotalDuration(item.scenes);
            const dateLabel = new Date(item.updatedAt).toLocaleDateString('ar-EG', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            const isConfirming = confirmDeleteId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 py-5 transition-colors hover:bg-[#15171C]/60 sm:flex-row sm:items-center sm:px-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                    <span>{PLATFORM_LABEL_MAP[item.brief.platform]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{FORMAT_LABEL_MAP[item.brief.format]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{DIALECT_LABEL_MAP[item.brief.dialect]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{totalSec}ث</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.scenes.length} مشاهد</span>
                    <span aria-hidden="true">·</span>
                    <span>{dateLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="font-display text-right text-base font-semibold text-[#F3F4F6] transition-colors hover:text-[#E5483B]"
                  >
                    {item.title}
                  </button>
                  <p className="mt-1 line-clamp-1 text-xs text-[#9CA3AF]">
                    {item.conceptSummary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-3 py-1.5 text-xs font-medium text-[#F3F4F6] transition-colors hover:border-[#3A404D]"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>فتح</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(item)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#262A33] bg-[#15171C] px-3 py-1.5 text-xs font-medium text-[#9CA3AF] transition-colors hover:text-white"
                    aria-label="نسخ الخطة"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>تكرار</span>
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                      >
                        تأكيد الحذف
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] rounded-lg border border-[#262A33] px-2.5 py-1.5 text-xs text-[#9CA3AF] hover:text-white"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#262A33] bg-[#15171C] text-[#9CA3AF] transition-colors hover:border-[#DC2626]/60 hover:text-[#FCA5A5]"
                      aria-label="حذف الخطة"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
