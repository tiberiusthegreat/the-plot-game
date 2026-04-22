import { useEffect, useMemo, useState } from 'react';
import type { CountTheFlockPuzzle } from '../types/game';

interface Props {
  puzzle: CountTheFlockPuzzle;
  onSubmit: (answer: number) => void;
}

export function CountTheFlock({ puzzle, onSubmit }: Props) {
  const [countdown, setCountdown] = useState<number>(0);
  const [value, setValue] = useState<number | null>(null);
  const label = puzzle.difficulty >= 3 ? 'Watch this count carefully.' : 'How many more or fewer?';
  const difficulty = puzzle.difficulty;

  useEffect(() => {
    setValue(null);
    setCountdown(difficulty >= 3 ? 45 : 0);
    if (difficulty < 3) return;
    const timer = window.setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [difficulty, puzzle.answer]);

  const numberOptions = useMemo(() => {
    const set = new Set<number>([puzzle.answer, Math.max(0, puzzle.answer - 1), puzzle.answer + 1]);
    while (set.size < 8) {
      set.add(Math.floor(Math.random() * 5) + Math.max(0, puzzle.answer - 2));
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [puzzle.answer]);

  return (
    <section className="screen-shell">
      <h2 className="screen-title">Count the Flock</h2>
      <p className="helper-text">{label}</p>
      <p className="flock-text">
        Yesterday: {puzzle.yesterdayCount} guests, Today: {puzzle.todayCount}
      </p>
      <p className="helper-text">How many more or fewer came today?</p>
      {countdown > 0 ? <p className="status-text">Quick focus timer: {countdown}s</p> : null}
      <div className="count-grid">
        {numberOptions.map((num) => (
          <button
            key={`answer-${num}`}
            className={`count-btn ${value === num ? 'is-selected' : ''}`}
            onClick={() => {
              setValue(num);
              onSubmit(num);
            }}
          >
            {num}
          </button>
        ))}
      </div>
      {value !== null ? <p className="helper-text">You chose {value}. You can keep going if that is not quite right.</p> : null}
    </section>
  );
}
