import { useEffect, useState } from 'react';
import type { GardenObject, WhoVisitedPuzzle } from '../types/game';
import { drawCreatureIcon } from '../canvas/CreatureDrawers';

interface Props {
  puzzle: WhoVisitedPuzzle;
  onSubmit: (answer: string[]) => void;
}

function objectLabel(obj: GardenObject) {
  return obj.label || obj.variant;
}

export function WhoVisited({ puzzle, onSubmit }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showToday, setShowToday] = useState(false);

  useEffect(() => {
    setSelected(new Set());
    setShowToday(false);
    const timer = window.setTimeout(() => setShowToday(true), 8000);
    return () => window.clearTimeout(timer);
  }, [puzzle]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  return (
    <section className="screen-shell">
      <h2>Who Visited</h2>
      <p className="helper-text">
        {showToday
          ? 'Tap who appeared today, but were not here yesterday.'
          : 'Look at yesterday first, then compare with today.'}
      </p>
      <div className="visitor-grid">
        {puzzle.yesterdayCreatures.map((creature) => (
          <span key={`y-${creature.id}`} className={`pill ${showToday ? 'muted' : ''}`}>
            <canvas
              width={24}
              height={24}
              ref={(ref) => {
                if (!ref) return;
                const ctx = ref.getContext('2d');
                if (!ctx) return;
                drawCreatureIcon(ctx, 24, 24, creature.type, creature.variant, creature.color);
              }}
            />
            {showToday ? `Yesterday: ${objectLabel(creature)}` : objectLabel(creature)}
          </span>
        ))}
      </div>
      {showToday ? (
        <div className="visitor-grid">
          {puzzle.todayCreatures.map((creature) => {
            const active = selected.has(creature.id);
            return (
              <button key={creature.id} className={`pill ${active ? 'selected' : ''}`} onClick={() => toggle(creature.id)}>
                <canvas
                  width={24}
                  height={24}
                  ref={(ref) => {
                    if (!ref) return;
                    const ctx = ref.getContext('2d');
                    if (!ctx) return;
                    drawCreatureIcon(ctx, 24, 24, creature.type, creature.variant, creature.color);
                  }}
                />
                {objectLabel(creature)}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="status-text">Today's visitors reveal in 8 seconds.</p>
      )}
      <button className="start-btn" onClick={() => onSubmit(Array.from(selected))} disabled={!showToday}>
        Done
      </button>
    </section>
  );
}
