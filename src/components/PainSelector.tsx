'use client';

import { useState } from 'react';
import { scenarios } from '@/lib/scenarios';

interface PainSelectorProps {
  onSelect: (pain: string) => void;
}

const hues: Record<string, string> = {
  leads: '#ffb020',
  support: '#e879f9',
  reports: '#22d3ee'
};

const examples = [
  'Менеджеры получают заявки на почту и вручную переносят их в таблицу, заявки теряются',
  'Каждый вечер свожу таблицу продаж из трёх файлов и отправляю руководителю',
  'Клиенты пишут одни и те же вопросы в чат, операторы отвечают по шаблону вручную'
];

export default function PainSelector({ onSelect }: PainSelectorProps) {
  const [custom, setCustom] = useState('');

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="kicker">шаг 1 · вход в цех</div>
        <h2 className="display text-2xl sm:text-3xl text-sand">Какую боль автоматизируем?</h2>
        <p className="text-cool">
          Карточки — готовые примеры с разным содержанием. Или опишите свой процесс — схема
          соберётся под ваш текст
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {scenarios.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className="card card-hover p-5 text-left reveal"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
                style={{
                  background: `${hues[s.id]}1a`,
                  border: `1px solid ${hues[s.id]}66`,
                  boxShadow: `0 0 18px ${hues[s.id]}22`
                }}
              >
                {s.icon}
              </span>
              <span className="font-mono text-xs text-cool">0{i + 1}</span>
            </div>
            <h3 className="display text-lg text-sand mb-2">{s.title}</h3>
            <p className="text-sm text-cool mb-3">{s.description}</p>
            <div className="font-mono text-xs" style={{ color: hues[s.id] }}>
              {s.roiDefaults.opsPerDay} опер./день · {s.roiDefaults.minutesPerOp} мин
            </div>
          </button>
        ))}
      </div>

      <div className="card p-5 space-y-3">
        <label htmlFor="custom-pain" className="block text-sm font-semibold text-sand">
          Свой процесс своими словами
        </label>
        <textarea
          id="custom-pain"
          value={custom}
          onChange={(e) => setCustom(e.currentTarget.value)}
          placeholder="Например: менеджеры получают заявки на почту и вручную переносят их в таблицу, из-за этого заявки теряются..."
          className="input resize-none"
          rows={3}
        />
        <div className="flex flex-wrap gap-2">
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => setCustom(ex)}
              className="chip hover:chip-on transition-colors"
            >
              пример {i + 1}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-cool">
            По описанию соберётся персональный пайплайн: схема, симуляция и расчёт — под ваш
            текст · {custom.trim().length} симв.
          </p>
          <button
            onClick={() => custom.trim().length >= 10 && onSelect(custom.trim())}
            disabled={custom.trim().length < 10}
            className="btn btn-primary shrink-0"
          >
            Построить мою схему →
          </button>
        </div>
      </div>
    </div>
  );
}