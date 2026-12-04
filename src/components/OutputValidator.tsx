'use client';

import { useState } from 'react';
import { Scenario, ValidationField } from '@/lib/scenarios';

interface OutputValidatorProps {
  scenario: Scenario;
  onNext: () => void;
}

interface Diff {
  label: string;
  from: string;
  to: string;
}

export default function OutputValidator({ scenario, onNext }: OutputValidatorProps) {
  const [fields, setFields] = useState<ValidationField[]>(scenario.validation);
  const [flags, setFlags] = useState<number[]>([]);
  const [diffs, setDiffs] = useState<Diff[]>([]);
  const [regenerating, setRegenerating] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const toggle = (i: number) =>
    setFlags((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const regenerate = () => {
    if (flags.length === 0 || regenerating) return;
    setRegenerating(true);
    setTimeout(() => {
      const nextDiffs: Diff[] = [];
      const nextFields = fields.map((f, i) => {
        if (!flags.includes(i)) return f;
        const to = f.fixed ?? `${f.value} (уточнено по отметке)`;
        nextDiffs.push({ label: f.label, from: f.value, to });
        return { ...f, value: to };
      });
      setFields(nextFields);
      setDiffs(nextDiffs);
      setFlags([]);
      setRegenerating(false);
    }, 900);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="kicker">шаг 4 · human-in-the-loop</div>
        <h2 className="display text-2xl sm:text-3xl text-sand">Проверка AI-вывода</h2>
        <p className="text-cool">
          Кликните по строке, если значение выглядит подозрительно: отметка уйдёт в
          перегенерацию, а не в отправку
        </p>
        <p className="text-xs text-cool/80 font-mono">
          данные вымышленного демо-клиента: показываем механику проверки, а не реального человека
        </p>
      </div>

      <div className="card p-5 space-y-3">
        {fields.map((field, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`w-full flex justify-between items-center gap-4 p-3 rounded-xl text-left border transition-colors ${
              flags.includes(i)
                ? 'border-bad/70 bg-[rgba(251,77,92,0.08)]'
                : 'border-line bg-[rgba(11,18,32,0.6)] hover:border-flow/60'
            }`}
          >
            <span className="text-cool">{field.label}:</span>
            <span className="font-semibold text-sand text-right">
              {field.value} {flags.includes(i) && <span className="text-bad">⚠</span>}
            </span>
          </button>
        ))}

        <p className="text-xs text-cool italic pt-1">{scenario.validationNote}</p>

        {diffs.length > 0 && (
          <div className="rounded-xl border border-ok/40 bg-[rgba(52,211,153,0.06)] p-3 space-y-1">
            <div className="font-mono text-xs text-ok">перегенерация выполнена · отметок учтено: {diffs.length}</div>
            {diffs.map((d, i) => (
              <div key={i} className="font-mono text-xs text-cool">
                {d.label}: <span className="line-through text-bad/80">{d.from}</span>{' '}
                <span className="text-ok">→ {d.to}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {flags.length > 0 && (
          <button onClick={regenerate} disabled={regenerating} className="btn btn-ai flex-1">
            {regenerating ? '⏳ Перегенерируем...' : `🔁 Перегенерировать с отметками (${flags.length})`}
          </button>
        )}
        <button
          onClick={() => setConfirmed(true)}
          disabled={flags.length > 0 || regenerating}
          className="btn btn-ok flex-1"
        >
          {flags.length > 0
            ? 'Сначала перегенерируйте или снимите отметки'
            : '✓ Данные корректны'}
        </button>
        {confirmed && (
          <button onClick={onNext} className="btn btn-primary flex-1 stage-in">
            К расчёту выгоды →
          </button>
        )}
      </div>
    </div>
  );
}