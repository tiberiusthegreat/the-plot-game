import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, CheckCircle2, X } from 'lucide-react';
import { ModuleRenderer } from './ModuleRenderer';
import { cn } from '../types';

export function RoutinePlayer() {
  const { 
    routine, 
    currentStepIndex, 
    nextStep, 
    prevStep, 
    resetRoutine,
    completeRoutine,
    completedStepIds,
    markCurrentStepComplete
  } = useStore();

  const currentStep = routine[currentStepIndex];
  const isLastStep = currentStepIndex === routine.length - 1;
  const progress = ((currentStepIndex + 1) / routine.length) * 100;
  const isCurrentStepComplete = completedStepIds.includes(currentStep.id);

  return (
    <div className="flex-1 flex flex-col p-6 md:p-12 max-w-5xl mx-auto w-full">
      {/* Header / Progress */}
      <header className="flex justify-between items-center mb-8">
        <button 
          onClick={resetRoutine}
          className="p-3 text-ink/40 hover:text-ink hover:bg-black/5 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
        
        <div className="flex-1 max-w-md mx-8">
          <div className="h-2 bg-black/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-sage"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-center text-xs font-bold uppercase tracking-widest text-ink/30">
            Step {currentStepIndex + 1} of {routine.length} — {currentStep.title}
          </div>
          <div className="mt-2 text-center text-[11px] font-semibold tracking-[0.25em] uppercase text-sage/80">
            {isCurrentStepComplete ? 'Card complete' : 'Tap the card to complete it'}
          </div>
        </div>

        <div className="w-12 h-12" /> {/* Spacer */}
      </header>

      {/* Module Content */}
      <div className="flex-1 flex flex-col min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            <ModuleRenderer
              step={currentStep}
              isComplete={isCurrentStepComplete}
              onComplete={markCurrentStepComplete}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <footer className="mt-8 flex justify-between items-center gap-6">
        <button
          onClick={prevStep}
          disabled={currentStepIndex === 0}
          className={cn(
            "flex items-center gap-2 px-6 py-4 rounded-full font-medium transition-opacity",
            currentStepIndex === 0 ? "opacity-0 invisible" : "text-ink/60 hover:text-ink"
          )}
        >
          <ChevronLeft size={20} />
          Back
        </button>

        {isLastStep ? (
          <div className="flex flex-col items-end gap-3">
            <p className="text-sm text-ink/45 max-w-sm text-right">
              Finish unlocks after the calm-close card is done.
            </p>
            <button
              onClick={() => completeRoutine('great')}
              disabled={!isCurrentStepComplete}
              className="btn-primary px-12 bg-accent flex items-center gap-3 shadow-xl shadow-accent/20 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle2 size={24} />
              Finish Routine
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-end gap-3">
            <p className="text-sm text-ink/45 max-w-sm text-right">
              Complete the card above and this button will wake up.
            </p>
            <button
              onClick={nextStep}
              disabled={!isCurrentStepComplete}
              className="btn-primary px-12 flex items-center gap-3 shadow-xl shadow-sage/20 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next Activity
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
