import { useEffect, useMemo, useState } from 'react';
import type { TheNewRulePuzzle } from '../types/game';

interface Props {
  puzzle: TheNewRulePuzzle;
  onSubmit: (answer: string[]) => void;
}

export function TheNewRule({ puzzle, onSubmit }: Props) {
  const [banner, setBanner] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [activeRule, setActiveRule] = useState<TheNewRulePuzzle['rule']>(puzzle.rule);

  const available = useMemo(
    () => puzzle.objects.filter((obj) => !slots.includes(obj.id)),
    [slots, puzzle.objects],
  );

  useEffect(() => {
    setSelected(null);
    setSlots([]);
    setActiveRule(puzzle.rule);
    setBanner(true);
    const intro = window.setTimeout(() => setBanner(false), 3000);
    return () => window.clearTimeout(intro);
  }, [puzzle.correctSort, puzzle.rule, puzzle.secondaryRule]);

  useEffect(() => {
    if (puzzle.secondaryRule && puzzle.switchAfter && slots.length >= puzzle.switchAfter && activeRule !== puzzle.secondaryRule) {
      setActiveRule(puzzle.secondaryRule);
    }
  }, [slots.length, puzzle.secondaryRule, puzzle.switchAfter, activeRule]);

  useEffect(() => {
    const complete = slots.length === puzzle.correctSort.length && slots.every(Boolean);
    if (complete) {
      onSubmit(slots);
    }
  }, [slots, onSubmit, puzzle.correctSort.length]);

  const fillSlot = (slot: number) => {
    if (!selected) return;
    if (slots[slot]) return;
    const next = [...slots];
    next[slot] = selected;
    setSlots(next);
    setSelected(null);
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">The New Rule</h2>
      <p className="helper-text">Sort the pots by the active rule.</p>
      <div className="hint-banner">
        {banner ? 'Watch the rule: ' : 'Sort by: '}
        {ruleLabel(activeRule)}
      </div>
      <div className="new-rule-wrap">
        <div className="slot-row">
          {Array.from({ length: puzzle.correctSort.length }).map((_, index) => {
            const filled = slots[index];
            return (
              <button key={`slot-${index}`} className="sort-slot" onClick={() => fillSlot(index)}>
                <span>{index + 1}</span>
                <strong>{filled ? objectName(filled) : 'tap here'}</strong>
              </button>
            );
          })}
        </div>
        <div className="object-grid">
          {available.map((obj) => {
            const active = selected === obj.id;
            return (
              <button key={obj.id} className={`object-card ${active ? 'is-selected' : ''}`} onClick={() => setSelected(obj.id)}>
                <span>{obj.variant}</span>
                <small>{obj.type}</small>
              </button>
            );
          })}
        </div>
      </div>
      <p className="small-text">
        {selected ? 'Tap a slot to place it. Rule may switch as you place the first half.' : 'Tap a plant first, then its sorted position.'}
      </p>
    </section>
  );
}

function objectName(id: string) {
  const [_, label] = id.split('-');
  return label || 'Pot';
}

function ruleLabel(rule: TheNewRulePuzzle['rule']) {
  if (rule === 'FLOWERING') return 'flowering type';
  if (rule === 'SEASON') return 'season look';
  if (rule === 'HEIGHT') return 'height';
  return 'color';
}
