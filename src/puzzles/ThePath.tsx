import { useEffect, useState } from 'react';
import type { ThePathPuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  puzzle: ThePathPuzzle;
  onSubmit: (answer: string[]) => void;
}

export function ThePath({ puzzle, onSubmit }: Props) {
  const [sequence, setSequence] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const target = puzzle.correctSequence;

  useEffect(() => {
    setSequence([]);
    setError(false);
  }, [puzzle.correctSequence]);

  const tap = (id: string) => {
    if (sequence.includes(id)) return;
    const index = sequence.length;
    const expected = target[index];
    if (id !== expected) {
      setError(true);
      setSequence([]);
      setTimeout(() => setError(false), 500);
      return;
    }
    const next = [...sequence, id];
    setError(false);
    setSequence(next);
    if (next.length === target.length) {
      onSubmit(next);
    }
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">The Path</h2>
      <p className="helper-text">Tap the stone markers in the walk order.</p>
      <GardenCanvas
        scene={{
          ...puzzle,
          objects: [
            ...puzzle.currentPositions,
          ],
        } as any}
        selectableObjectIds={puzzle.currentPositions.map((obj) => obj.id)}
        highlightedIds={sequence}
        onObjectTap={tap}
      />
      <p className="status-text">
        {error
          ? 'That was not the path. Tap from the first stone again.'
          : `Progress: ${sequence.length} of ${target.length}`}
      </p>
      <p className="small-text">Your path grows as you tap: {sequence.map((id) => id.replace('stone-', '')).join(' → ') || 'start'}</p>
    </section>
  );
}
