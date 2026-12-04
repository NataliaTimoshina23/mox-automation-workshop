'use client';

import { useMemo, useState } from 'react';
import { Run, fmtMoney } from '@/lib/journal';

interface RunJournalProps {
  runs: Run[];
  onDelete: (id: string) => Run | undefined;
  onRestore: (run: Run) => void;
  onEditNote: (id: string, note: string) => void;
}

const filters = [
  { id: 'all', label: 'все' },
  { id: 'leads', label: 'лиды' },
  { id: 'support', label: 'поддержка' },
  { id: 'reports', label: 'отчёты' },
  { id: 'custom', label: 'свои' }
];

const sourceLabel = (s: string) => (s === 'preset' ? 'эталон' : s === 'template' ? 'шаблон' : s);

export default function RunJournal({ runs, onDelete, onRestore, onEditNote }: RunJournalProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<'new' | 'old' | 'savings'>('new');
  const [openId, setOpenId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [removed, setRemoved] = useState<Run | null>(null);

  const visible = useMemo(() => {
    let list = runs.filter(
      (r) =>
        (filter === 'all' || r.scenarioId === filter) &&
        (r.title + r.note).toLowerCase().includes(query.toLowerCase())
    );
    list = [...list].sort((a, b) =>
      sort === 'new' ? b.createdAt - a.createdAt : sort === 'old' ? a.createdAt - b.createdAt : b.savings - a.savings
    );
    return list;
  }, [runs, query, filter, sort]);

  const open = runs.find((r) => r.id === openId) ?? null;

  const remove = (id: string) => {
    const gone = onDelete(id);
    if (gone) {
      setRemoved(gone);
      setTimeout(() => setRemoved((cur) => (cur?.id === gone.id ? null : cur)), 6000);
    }
    if (openId === id) setOpenId(null);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="kicker">журнал смены</div>
          <h2 className="display text-xl sm:text-2xl text-sand">Запуски цеха</h2>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            className="input !w-44"
            placeholder="поиск по журналу…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="select !w-40" value={sort} onChange={(e) => setSort(e.target.value as 'new' | 'old' | 'savings')}>
            <option value="new">сначала новые</option>
            <option value="old">сначала старые</option>
            <option value="savings">по экономии</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`chip ${filter === f.id ? 'chip-on' : ''}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        {visible.length === 0 && (
          <div className="p-6 text-center font-mono text-sm text-cool">
            ничего не найдено — сбросьте фильтры или поиск
          </div>
        )}
        {visible.map((r) => (
          <div
            key={r.id}
            className="px-4 py-3 grid grid-cols-[1fr_auto] sm:grid-cols-[110px_1fr_110px_110px_40px] items-center gap-x-3 gap-y-1.5 sm:gap-3 hover:bg-[rgba(34,211,238,0.04)] cursor-pointer transition-colors"
            onClick={() => {
              setOpenId(r.id);
              setNoteDraft(r.note);
            }}
          >
            <span className="hidden sm:block font-mono text-xs text-cool">{r.ts}</span>
            <span className="min-w-0 text-sm text-sand truncate">
              {r.title}
              <span className="chip ml-1 hidden sm:inline-flex">{sourceLabel(r.source)}</span>
            </span>
            <span className="font-mono text-sm text-spark text-right">{fmtMoney(r.savings)}</span>
            <span className={`chip hidden sm:inline-flex justify-self-end ${r.status === 'доставлен' ? 'chip-on' : ''}`}>
              {r.status}
            </span>
            <button
              className="btn btn-bad !px-2 !py-1 text-xs justify-self-end row-start-2 col-start-2 sm:row-auto sm:col-auto"
              onClick={(e) => {
                e.stopPropagation();
                remove(r.id);
              }}
              aria-label={`Удалить запись ${r.id}`}
            >
              ✕
            </button>
            <span className="sm:hidden row-start-2 col-start-1 flex items-center gap-2 font-mono text-xs text-cool min-w-0">
              <span className="truncate">{r.ts}</span>
              <span className="chip shrink-0">{sourceLabel(r.source)}</span>
              <span className={`chip shrink-0 ${r.status === 'доставлен' ? 'chip-on' : ''}`}>{r.status}</span>
            </span>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpenId(null)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-surface border-l border-line p-6 overflow-y-auto stage-in">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="kicker">запись {open.id}</div>
                <h3 className="display text-lg text-sand">{open.title}</h3>
                <div className="font-mono text-xs text-cool mt-1">{open.ts} · {sourceLabel(open.source)}</div>
              </div>
              <button className="btn btn-ghost !px-3 !py-1" onClick={() => setOpenId(null)}>✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-cool">Экономия</span><span className="font-mono text-spark">{fmtMoney(open.savings)}/мес</span></div>
              <div className="flex justify-between"><span className="text-cool">Статус</span><span className="chip">{open.status}</span></div>
              <div>
                <label className="block text-cool mb-1">Заметка к запуску</label>
                <textarea
                  className="input resize-none"
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Что уточнить у клиента, что доработать в схеме…"
                />
              </div>
              <button
                className="btn btn-ok w-full"
                onClick={() => {
                  onEditNote(open.id, noteDraft);
                  setOpenId(null);
                }}
              >
                ✓ Сохранить заметку
              </button>
            </div>
          </aside>
        </div>
      )}

      {removed && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] card border-spark/60 px-4 py-2.5 flex items-center gap-3 stage-in max-w-[calc(100vw-2rem)]">
          <span className="text-sm text-sand whitespace-nowrap truncate">
            Запись <span className="font-mono">{removed.id}</span> удалена
          </span>
          <button
            className="btn btn-ghost !py-1 !px-3 text-sm shrink-0"
            onClick={() => {
              onRestore(removed);
              setRemoved(null);
            }}
          >
            Вернуть
          </button>
        </div>
      )}
    </section>
  );
}