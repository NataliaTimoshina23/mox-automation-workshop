'use client';

import { useEffect, useRef, useState } from 'react';
import { Scenario, scenarios } from '@/lib/scenarios';
import { Run, seedRuns, fmtTs, defaultSavings } from '@/lib/journal';
import PainSelector from '@/components/PainSelector';
import PipelineBuilder from '@/components/PipelineBuilder';
import PipelineSimulator from '@/components/PipelineSimulator';
import OutputValidator from '@/components/OutputValidator';
import ROICalculator from '@/components/ROICalculator';
import RunJournal from '@/components/RunJournal';
import Consultant from '@/components/Consultant';

type Stage = 'pain' | 'pipeline' | 'simulate' | 'validate' | 'roi';
type Source = 'preset' | 'gemini' | 'gigachat' | 'template';

const stageOrder: Stage[] = ['pain', 'pipeline', 'simulate', 'validate', 'roi'];

const stageLabels: Record<Stage, string> = {
  pain: 'Боль',
  pipeline: 'Пайплайн',
  simulate: 'Запуск',
  validate: 'Проверка',
  roi: 'Выгода'
};

export default function Home() {
  const [stage, setStage] = useState<Stage>('pain');
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [source, setSource] = useState<Source>('preset');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [runs, setRuns] = useState<Run[]>(seedRuns);
  const [currentRunId, setCurrentRunId] = useState<string | null>(null);
  const runKeys = useRef<Set<string>>(new Set());

  const currentIndex = stageOrder.indexOf(stage);
  const scenarioKey = scenario ? `${scenario.id}-${source}` : 'none';

  useEffect(() => {
    if (stage === 'roi' && scenario && !runKeys.current.has(scenarioKey)) {
      runKeys.current.add(scenarioKey);
      const id = `r-${Date.now()}`;
      const now = Date.now();
      setRuns((prev) => [
        {
          id,
          createdAt: now,
          ts: fmtTs(now),
          scenarioId: scenario.id,
          title: scenario.title,
          source,
          savings: defaultSavings(scenario.roiDefaults.opsPerDay, scenario.roiDefaults.minutesPerOp),
          status: 'рассчитан',
          note: ''
        },
        ...prev
      ]);
      setCurrentRunId(id);
    }
  }, [stage, scenario, source, scenarioKey]);

  const onSelect = async (pain: string) => {
    const preset = scenarios.find((s) => s.id === pain);
    if (preset) {
      setScenario(preset);
      setSource('preset');
      setStage('pipeline');
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pain })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'не удалось построить схему');
      setScenario(data.scenario);
      setSource(data.source);
      setStage('pipeline');
    } catch (e) {
      setLoadError(`Не удалось построить схему: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (currentIndex > 0) setStage(stageOrder[currentIndex - 1]);
  };

  const restart = () => {
    runKeys.current.delete(scenarioKey);
    setStage('pain');
    setScenario(null);
    setSource('preset');
    setLoadError('');
    setCurrentRunId(null);
  };

  const deleteRun = (id: string) => {
    const gone = runs.find((r) => r.id === id);
    setRuns((prev) => prev.filter((r) => r.id !== id));
    return gone;
  };

  const restoreRun = (run: Run) =>
    setRuns((prev) => [...prev, run].sort((a, b) => b.createdAt - a.createdAt));

  const editNote = (id: string, note: string) =>
    setRuns((prev) => prev.map((r) => (r.id === id ? { ...r, note } : r)));

  const markDelivered = (id: string, savings: number) =>
    setRuns((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'доставлен', savings } : r)));

  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {stage === 'pain' && !loading && (
        <section className="text-center space-y-4 reveal">
          <div className="kicker">MOX · тестовое · AI-first developer</div>
          <h1 className="display text-4xl sm:text-6xl text-sand">
            Цех <span className="glow-text">автоматизации</span>
          </h1>
          <p className="text-cool max-w-2xl mx-auto">
            Вы играете роль клиента: выбираете боль бизнеса или описываете свой процесс — и
            получаете персональную схему автоматизации: пайплайн, симуляцию со сбоем и
            восстановлением, проверку вывода AI и расчёт выгоды в рублях. В конце — живая
            доставка в Telegram, а не демка.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="chip">надёжность через retry</span>
            <span className="chip">human-in-the-loop</span>
            <span className="chip">язык денег</span>
          </div>
        </section>
      )}

      <nav className="flex flex-wrap justify-center gap-2" aria-label="Шаги сценария">
        {stageOrder.map((s, i) => (
          <button
            key={s}
            onClick={() => i <= currentIndex && setStage(s)}
            disabled={i > currentIndex}
            className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${
              i === currentIndex
                ? 'bg-[rgba(255,176,32,0.15)] text-spark border border-spark/60 shadow-[0_0_16px_rgba(255,176,32,0.25)]'
                : i < currentIndex
                ? 'bg-[rgba(52,211,153,0.12)] text-ok border border-ok/40 hover:bg-[rgba(52,211,153,0.2)]'
                : 'bg-surface text-cool/50 border border-line cursor-not-allowed'
            }`}
          >
            {i + 1}. {stageLabels[s]}
          </button>
        ))}
      </nav>

      {stage !== 'pain' && (
        <div className="flex justify-between gap-3">
          <button onClick={goBack} className="btn btn-ghost">← Назад</button>
          <button onClick={restart} className="btn btn-ghost">↺ Начать заново</button>
        </div>
      )}

      <div key={`${stage}-${scenarioKey}`} className="stage-in space-y-8">
        {stage === 'pain' && !loading && <PainSelector onSelect={onSelect} />}

        {loading && (
          <div className="card p-10 text-center text-cool animate-pulse font-mono">
            🤖 собираем схему по вашему описанию...
          </div>
        )}

        {loadError && <div className="text-center text-bad">{loadError}</div>}

        {scenario && !loading && stage === 'pipeline' && (
          <PipelineBuilder key={scenarioKey} scenario={scenario} source={source} onNext={() => setStage('simulate')} />
        )}

        {scenario && stage === 'simulate' && (
          <PipelineSimulator key={scenarioKey} scenario={scenario} onNext={() => setStage('validate')} />
        )}

        {scenario && stage === 'validate' && (
          <OutputValidator key={scenarioKey} scenario={scenario} onNext={() => setStage('roi')} />
        )}

        {scenario && stage === 'roi' && (
          <ROICalculator key={scenarioKey} scenario={scenario} runId={currentRunId} onDelivered={markDelivered} />
        )}
      </div>

      <RunJournal runs={runs} onDelete={deleteRun} onRestore={restoreRun} onEditNote={editNote} />
      <Consultant />
    </main>
  );
}
