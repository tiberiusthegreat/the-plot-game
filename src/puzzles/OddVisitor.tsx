import { useState } from 'react';
import type { OddVisitorPuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  puzzle: OddVisitorPuzzle;
  onSubmit: (answer: string) => void;
}

export function OddVisitor({ puzzle, onSubmit }: Props) {
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);

  return (
    <section className="screen-shell">
      <h2 className="screen-title">Odd Visitor</h2>
      <p className="helper-text">Find the item that does not belong in this garden scene.</p>
      <GardenCanvas
        scene={{ ...puzzle.scene }}
        selectableObjectIds={puzzle.scene.objects.map((obj) => obj.id)}
        highlightedIds={found ? [puzzle.oddObjectId] : wrong ? [wrong] : []}
        onObjectTap={(id) => {
          if (found) return;
          if (id === puzzle.oddObjectId) {
            setFound(true);
            onSubmit(id);
          } else {
            setWrong(id);
            setTimeout(() => setWrong(null), 300);
          }
        }}
      />
      <p className="helper-text">
        {found
          ? 'That one does not belong here. Nice eye!'
            : wrong
            ? 'That one is close, try a closer look at the unusual shape.'
            : 'Wrong choices are okay—tap again and keep exploring.'}
      </p>
    </section>
  );
}
