import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { RoutineStep } from '../types';
import { motion } from 'motion/react';
import { CheckCircle2, Circle, Clock3, Heart, Move3D, Sparkles, Users, Ear, Eye, CupSoda, BrainCircuit } from 'lucide-react';
import { useStore } from '../store/useStore';

type ModuleRendererProps = {
  step: RoutineStep;
  isComplete: boolean;
  onComplete: () => void;
};

export function ModuleRenderer({ step, isComplete, onComplete }: ModuleRendererProps) {
  const { person } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [breathCount, setBreathCount] = useState(0);

  useEffect(() => {
    setSelected([]);
    setBreathCount(0);
  }, [step.id]);

  useEffect(() => {
    if (step.type === 'movement' && selected.length === step.content.exercises.length && !isComplete) {
      onComplete();
    }
    if (step.type === 'sensory' && selected.length === step.content.checks.length && !isComplete) {
      onComplete();
    }
    if (step.type === 'orientation' && selected.length >= 1 && !isComplete) {
      onComplete();
    }
    if (step.type === 'engagement' && selected.length >= 1 && !isComplete) {
      onComplete();
    }
    if (step.type === 'close' && breathCount >= 3 && !isComplete) {
      onComplete();
    }
  }, [breathCount, isComplete, onComplete, selected.length, step]);

  const evidenceLabel = useMemo(() => {
    return step.evidence.replace('_', ' ');
  }, [step.evidence]);

  const markSelected = (value: string) => {
    setSelected((current) => (current.includes(value) ? current : [...current, value]));
  };

  const moduleTone = {
    orientation: 'bg-sage/10 text-sage',
    movement: 'bg-terracotta/10 text-terracotta',
    sensory: 'bg-blue-50 text-sky-700',
    engagement: 'bg-amber-50 text-amber-700',
    close: 'bg-sage/10 text-sage',
  }[step.type];

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="step-card p-8 md:p-12 max-w-4xl w-full"
      >
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.25em] ${moduleTone}`}>
          <Sparkles size={14} />
          {evidenceLabel}
        </div>

        {step.type === 'orientation' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="serif text-5xl md:text-6xl text-sage">Good morning, {person.name}.</h2>
              <p className="text-xl md:text-2xl text-ink/60 max-w-2xl mx-auto">
                Tap the morning that feels right, then we’ll move into a gentle routine.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                'I want a gentle start',
                'Show me today’s plan',
                'Let’s wake up the body',
              ].map((option) => (
                <Fragment key={option}>
                  <ChoiceButton
                    active={selected.includes(option)}
                    label={option}
                    icon={<Clock3 size={20} />}
                    onClick={() => markSelected(option)}
                  />
                </Fragment>
              ))}
            </div>
          </div>
        )}

        {step.type === 'movement' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="serif text-5xl md:text-6xl">Wake up the body</h2>
              <p className="text-xl text-ink/60 max-w-2xl mx-auto">
                The best evidence-backed support here is movement. Tap each move to complete the warm-up.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 text-left">
              {step.content.exercises.map((ex: string) => (
                <Fragment key={ex}>
                  <ChoiceButton
                    active={selected.includes(ex)}
                    label={ex}
                    icon={<Move3D size={20} />}
                    onClick={() => markSelected(ex)}
                  />
                </Fragment>
              ))}
            </div>
            <ProgressHint current={selected.length} total={step.content.exercises.length} />
          </div>
        )}

        {step.type === 'sensory' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="serif text-5xl md:text-6xl">Morning check-in</h2>
              <p className="text-xl text-ink/60 max-w-2xl mx-auto">
                These practical checks reduce avoidable friction and help the day go smoother.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 text-left">
              {step.content.checks.map((check: string) => (
                <Fragment key={check}>
                  <ChoiceButton
                    active={selected.includes(check)}
                    label={check}
                    icon={check.includes('Hearing') ? <Ear size={20} /> : check.includes('Glasses') ? <Eye size={20} /> : <CupSoda size={20} />}
                    onClick={() => markSelected(check)}
                  />
                </Fragment>
              ))}
            </div>
            <ProgressHint current={selected.length} total={step.content.checks.length} />
          </div>
        )}

        {step.type === 'engagement' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="serif text-5xl md:text-6xl">Brain and connection</h2>
              <p className="text-xl text-ink/60 max-w-2xl mx-auto">
                A light engagement task should feel like a win, not a test.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-left">
              {person.orientationPeople.map((p) => (
                <Fragment key={p.name}>
                  <ChoiceButton
                    active={selected.includes(p.name)}
                    label={`${p.name} - ${p.relation}`}
                    icon={<Users size={20} />}
                    onClick={() => markSelected(p.name)}
                  />
                </Fragment>
              ))}
              <Fragment key="favorite-music">
                <ChoiceButton
                  active={selected.includes(person.favoriteMusic)}
                  label={`Play ${person.favoriteMusic}`}
                  icon={<BrainCircuit size={20} />}
                  onClick={() => markSelected(person.favoriteMusic)}
                />
              </Fragment>
              <Fragment key="short-memory">
                <ChoiceButton
                  active={selected.includes('today story')}
                  label="Tell me a short memory"
                  icon={<Sparkles size={20} />}
                  onClick={() => markSelected('today story')}
                />
              </Fragment>
            </div>
          </div>
        )}

        {step.type === 'close' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="serif text-5xl md:text-6xl">Calm close</h2>
              <p className="text-xl text-ink/60 max-w-2xl mx-auto">
                Finish with three slow breaths. The routine should end feeling settled, not rushed.
              </p>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setBreathCount((count) => Math.min(count + 1, 3))}
              className="mx-auto w-56 h-56 rounded-full bg-sage/10 flex items-center justify-center border-8 border-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]"
            >
              <div className="w-36 h-36 rounded-full bg-sage/20 flex items-center justify-center">
                <Heart className="text-sage" size={48} />
              </div>
            </motion.button>

            <ProgressHint current={breathCount} total={3} />
          </div>
        )}
      </motion.div>

      <div className="text-sm font-medium text-ink/45 max-w-2xl leading-relaxed">
        {isComplete
          ? 'Card complete. Hit Next Activity to continue.'
          : 'Tap the card pieces to complete this step.'}
      </div>
    </div>
  );
}

function ChoiceButton({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`group rounded-[28px] border p-5 md:p-6 text-left transition-all ${
        active
          ? 'border-sage bg-sage text-white shadow-xl shadow-sage/15'
          : 'border-black/5 bg-white hover:border-sage/30 hover:-translate-y-0.5'
      }`}
    >
      <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl ${active ? 'bg-white/15' : 'bg-sage/10 text-sage'}`}>
        {icon}
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-lg font-semibold leading-tight">{label}</span>
        {active ? <CheckCircle2 size={20} /> : <Circle size={20} className="opacity-30" />}
      </div>
    </motion.button>
  );
}

function ProgressHint({ current, total }: { current: number; total: number }) {
  const safeCurrent = Math.min(current, total);
  const progress = total === 0 ? 0 : (safeCurrent / total) * 100;

  return (
    <div className="mx-auto max-w-sm space-y-3">
      <div className="h-2 rounded-full bg-black/5 overflow-hidden">
        <div className="h-full rounded-full bg-sage" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-ink/35">
        {safeCurrent} of {total} complete
      </p>
    </div>
  );
}
