import { useMemo, useState } from 'react';
import { drawPlantToCanvas } from '../canvas/PlantSymbol';
import { getFlowerTemplate } from '../engine/PuzzleFactoryHelpers';
import type { GardenObject, ShadowMatchPuzzle } from '../types/game';

interface Props {
  puzzle: ShadowMatchPuzzle;
  onSubmit: (answer: Record<string, string>) => void;
}

interface MatchState {
  [silhouetteId: string]: string | undefined;
}

export function ShadowMatch({ puzzle, onSubmit }: Props) {
  const [activeSilhouette, setActiveSilhouette] = useState<string | null>(null);
  const [pairs, setPairs] = useState<MatchState>({});

  const objects = useMemo(() => {
    const byId = new Map<string, GardenObject>(puzzle.options.map((obj) => [obj.id, obj] as [string, GardenObject]));
    for (const silhouetteId of puzzle.silhouettes) {
      if (!byId.has(silhouetteId)) {
        byId.set(silhouetteId, getPlantById(silhouetteId));
      }
    }
    return byId;
  }, [puzzle.options, puzzle.silhouettes]);

  const complete = Object.keys(pairs).filter((key) => Boolean(pairs[key])).length;
  const done = complete === puzzle.silhouettes.length;

  const selectSilhouette = (id: string) => {
    setActiveSilhouette((current) => (current === id ? null : id));
  };

  const chooseOptionForActive = (optionId: string) => {
    if (!activeSilhouette) return;
    setPairs((current) => ({ ...current, [activeSilhouette]: optionId }));
    setActiveSilhouette(null);
  };

  const clearPair = (silhouetteId: string) => {
    setPairs((current) => {
      const next = { ...current };
      delete next[silhouetteId];
      return next;
    });
  };

  const isAssigned = (optionId: string) =>
    Object.values(pairs).some((match) => match === optionId);

  const submit = () => {
    if (done) {
      onSubmit(pairs as Record<string, string>);
    }
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">Shadow Match</h2>
      <p className="helper-text">Tap a dark shape, then its matching bright plant.</p>
      <div className="shadow-match-grid">
        <div className="shadow-col">
          {puzzle.silhouettes.map((id) => {
            const obj = objects.get(id);
            const answer = pairs[id];
            const option = answer ? objects.get(answer) : undefined;
            const isActive = activeSilhouette === id;
            return (
              <button
                key={id}
                className={`shadow-tile ${isActive ? 'active' : ''}`}
                onClick={() => selectSilhouette(id)}
                aria-label={`Select shadow ${id}`}
              >
                <canvas className="mini-canvas" ref={(ref) => ref && drawPlantToCanvas(ref, obj, '#3a2e1e', true)} />
                <span>{answer ? option?.variant ?? 'set' : 'tap here'}</span>
                <small>{isActive ? 'Ready for option' : 'Tap to choose'}</small>
              </button>
            );
          })}
        </div>
        <div className="shadow-col">
          {puzzle.options.map((option) => {
            const obj = objects.get(option.id);
            const id = option.id;
            const disabled = isAssigned(id);
            const currentlyPicked = activeSilhouette ? pairs[activeSilhouette] === id : false;
            return (
              <button
                key={id}
                className={`shadow-tile option ${activeSilhouette ? 'enabled' : ''} ${disabled ? 'is-used' : ''}`}
                disabled={disabled && !currentlyPicked}
                onClick={() => chooseOptionForActive(id)}
              >
                <canvas className="mini-canvas" ref={(ref) => ref && drawPlantToCanvas(ref, obj, '#7a9ee8', false)} />
                <strong>{obj?.variant}</strong>
                {currentlyPicked || disabled ? <span className="small-text">used</span> : null}
              </button>
            );
          })}
        </div>
      </div>
      <div className="small-text">
        {activeSilhouette ? 'Choose one option for the highlighted shadow.' : 'Tap a shadow first, then match one option.'}
        <br />
        {complete > 0 ? `Matched: ${complete} / ${puzzle.silhouettes.length}` : ''}
      </div>
      <div className="path-grid">
        {Object.entries(pairs).map(([silhouetteId, optionId]) => (
          <button
            key={`clear-${silhouetteId}`}
            className="pill"
            onClick={() => clearPair(silhouetteId)}
            type="button"
          >
            Clear {silhouetteId}: {optionId ? objects.get(optionId)?.variant : 'unset'}
          </button>
        ))}
      </div>
      <button className="start-btn" disabled={!done} onClick={submit}>
        Check {done ? 'My Matches' : `${puzzle.silhouettes.length - complete} left`}
      </button>
    </section>
  );
}

function getPlantById(id: string): GardenObject {
  const [, template] = id.split('-');
  const variant = template ?? 'rose';
  const index = Math.abs(id.length) % 8;
  const templates = getFlowerTemplate(10);
  const matched = templates.find((obj) => obj.id === id);
  return matched ?? {
    id,
    type: 'flower',
    x: 40,
    y: 40,
    variant,
    size: 1,
    color: ['#e8834a', '#e8c44a', '#d45a5a', '#7a9ee8', '#9a7ac8', '#e87ab0'][index % 6],
  };
}
