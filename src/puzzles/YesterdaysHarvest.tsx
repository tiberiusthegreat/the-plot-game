import { useEffect, useMemo, useState } from 'react';
import type { GardenObject, YesterdaysHarvestPuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  puzzle: YesterdaysHarvestPuzzle;
  onSubmit: (answer: string[]) => void;
}

function sequenceIds(sequence: GardenObject[]) {
  return sequence.map((obj) => obj.id);
}

export function YesterdaysHarvest({ puzzle, onSubmit }: Props) {
  const [revealed, setRevealed] = useState(true);
  const [sequence, setSequence] = useState<string[]>([]);
  const [mistake, setMistake] = useState(false);
  const expected = useMemo(() => sequenceIds(puzzle.correctSequence), [puzzle.correctSequence]);
  const required = expected.length;
  const displayObjects = useMemo(() => buildHarvestDisplay(puzzle.gardenObjects), [puzzle.gardenObjects]);

  useEffect(() => {
    setSequence([]);
    setRevealed(true);
    setMistake(false);
    const delay = 3000 + Math.floor(Math.random() * 2000);
    const timer = window.setTimeout(() => setRevealed(false), delay);
    return () => window.clearTimeout(timer);
  }, [puzzle.correctSequence]);

  const step = Math.min(sequence.length + 1, expected.length);
  const nextExpected = expected[step - 1];

  const tap = (id: string) => {
    const next = [...sequence, id];
    const expectedNext = expected[sequence.length];
    if (id !== expectedNext) {
      setSequence([]);
      setMistake(true);
      window.setTimeout(() => setMistake(false), 700);
      return;
    }
    setMistake(false);
    setSequence(next);
    if (next.length === expected.length) {
      onSubmit(next);
    }
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">Yesterday&apos;s Harvest</h2>
      <p className="helper-text">
        {revealed
          ? `Remember this harvest basket in order: ${puzzle.correctSequence.length} plants.`
          : `Tap the plants in the right order. Step ${step} of ${required}.`}
      </p>
      {!revealed ? null : (
        <div className="harvest-memory-strip">
          {puzzle.correctSequence.map((obj, index) => (
            <div key={obj.id} className="harvest-memory-card">
              <span className="harvest-memory-step">{index + 1}</span>
              <strong>{prettyPlantName(obj.variant)}</strong>
            </div>
          ))}
        </div>
      )}
      <GardenCanvas
        scene={{ objects: displayObjects, season: 'spring', timeOfDay: 'morning' }}
        selectableObjectIds={displayObjects.map((obj) => obj.id)}
        onObjectTap={tap}
        highlightedIds={sequence}
      />
      <div className="story-grid">
        <div className="story-card">
          <strong>Current harvest step</strong>
          <span>{revealed ? 'Study the order first.' : `Plant ${step} of ${required}`}</span>
        </div>
        <div className="story-card">
          <strong>How it works</strong>
          <span>{mistake ? 'That one was not next. Start again from plant one.' : 'No penalty. A wrong plant simply restarts the harvest.'}</span>
        </div>
      </div>
      <p className="small-text">The flowers are now larger on purpose so the scene reads like a real garden bed, not tiny icons.</p>
    </section>
  );
}

function buildHarvestDisplay(objects: GardenObject[]) {
  return objects.map((obj, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const clusterShift = row % 2 === 0 ? 0 : 4;
    return {
      ...obj,
      x: 18 + col * 18 + clusterShift,
      y: 46 + row * 12 + (col % 2) * 2,
      size: Math.max(1.8, obj.size * 1.7),
    };
  });
}

function prettyPlantName(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}
