import { useEffect, useMemo, useState } from 'react';
import type { SomethingMovedPuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  puzzle: SomethingMovedPuzzle;
  onSubmit: (answer: string[]) => void;
}

export function SomethingMoved({ puzzle, onSubmit }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const targetCount = puzzle.changedObjects.length || 1;
  const canSubmit = selected.length === targetCount;

  useEffect(() => {
    setSelected([]);
  }, [puzzle.changedObjects]);

  const changedSet = useMemo(() => new Set(puzzle.changedObjects), [puzzle.changedObjects]);
  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <section className="screen-shell">
      <h2>Something Moved</h2>
      <p className="helper-text">Tap every object that moved since yesterday.</p>
      <GardenCanvas
        scene={puzzle.sceneAfter}
        selectableObjectIds={puzzle.sceneAfter.objects.map((obj) => obj.id)}
        highlightedIds={selected}
        onObjectTap={toggle}
      />
      <p className="status-text">{`Found ${selected.length} of ${targetCount}`}</p>
      <button className="start-btn" disabled={!canSubmit} onClick={() => onSubmit(selected)}>
        Check
      </button>
    </section>
  );
}
