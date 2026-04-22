import { useEffect, useMemo, useState } from 'react';
import type { TheRecipePuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  puzzle: TheRecipePuzzle;
  onSubmit: (answer: string[]) => void;
}

export function TheRecipe({ puzzle, onSubmit }: Props) {
  const [showCard, setShowCard] = useState(true);
  const [basket, setBasket] = useState<string[]>([]);
  const requiredMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const step of puzzle.recipe) {
      map.set(step.plant, (map.get(step.plant) || 0) + step.amount);
    }
    return map;
  }, [puzzle.recipe]);

  useEffect(() => {
    setBasket([]);
    setShowCard(true);
    const timer = window.setTimeout(() => setShowCard(false), 8000);
    return () => window.clearTimeout(timer);
  }, [puzzle.recipeName]);

  const counts = new Map<string, number>();
  for (const id of basket) {
    const obj = puzzle.gardenObjects.find((item) => item.id === id);
    if (!obj) continue;
    counts.set(obj.variant, (counts.get(obj.variant) || 0) + 1);
  }

  const status = puzzle.recipe.map((step) => {
    const gathered = counts.get(step.plant) || 0;
    return `${step.plant}: ${Math.min(gathered, step.amount)} / ${step.amount}`;
  });

  const complete = puzzle.recipe.every((step) => {
    const gathered = counts.get(step.plant) || 0;
    return gathered >= step.amount;
  });
  const totalRequired = [...requiredMap.values()].reduce<number>((acc, value) => acc + value, 0);

  const tap = (id: string) => {
    const obj = puzzle.gardenObjects.find((plant) => plant.id === id);
    if (!obj) return;
    const current = counts.get(obj.variant) || 0;
    const target = requiredMap.get(obj.variant) || 0;
    if (current >= target) {
      return;
    }
    const next = [...basket, id];
    const totalRequired = puzzle.recipe.reduce<number>((acc, item) => acc + item.amount, 0);
    setBasket(next);
    if (next.length >= totalRequired && complete) {
      onSubmit(next);
    }
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">The Recipe</h2>
      <p className="helper-text">The card is your reason for remembering.</p>
      {showCard ? (
        <div className="recipe-card">
          <strong>{puzzle.recipeName}</strong>
          <ul>
            {puzzle.recipe.map((step, index) => (
              <li key={`${step.plant}-${index}`}>{`${step.amount} x ${step.plant}`}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="status-text">Tap the right plants in your garden to fill the basket.</p>
      )}
      <GardenCanvas
        scene={{ objects: puzzle.gardenObjects, season: 'summer', timeOfDay: 'morning' }}
        selectableObjectIds={puzzle.gardenObjects.map((obj) => obj.id)}
        onObjectTap={tap}
        highlightedIds={basket}
      />
      <div className="small-text">
        {status.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="helper-text">Basket: {basket.length} of {totalRequired}</p>
      {complete ? <p className="status-text">Beautiful. Tap anything to place the last herbs.</p> : null}
    </section>
  );
}
