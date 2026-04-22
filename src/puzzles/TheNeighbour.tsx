import { useMemo, useState } from 'react';
import type { TheNeighbourPuzzle } from '../types/game';
import { drawPersonObject } from '../canvas/PersonDrawer';

interface Props {
  puzzle: TheNeighbourPuzzle;
  stepIndex: number;
  onAnswer: (answer: string) => void;
}

export function TheNeighbourPuzzleScreen({ puzzle, stepIndex, onAnswer }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const question = puzzle.recallQuestions[stepIndex] ?? puzzle.recallQuestions[0];
  const options = useMemo(() => {
    if (!question) return [];
    if (question.prompt.includes('name') || question.prompt.includes('What did she grow')) {
      return question.options;
    }
    return question.options;
  }, [question, puzzle.recallQuestions]);

  return (
    <section className="screen-shell">
      <h2 className="screen-title">Neighbour Came Back</h2>
      <p className="helper-text">{question.prompt}</p>
      <div className="neighbour-scene">
        <div className="face-row">
          {[puzzle.neighbour, ...puzzle.distractorFaces].map((face) => (
            <button key={face.id} className="face-card" onClick={() => setSelected(face.label || '')}>
              <FacePortrait face={face} />
              <span>{face.label}</span>
            </button>
          ))}
        </div>
        <p className="small-text">Remember what she shared: {puzzle.neighbour.detail}</p>
      </div>
      <div className="face-options">
        {options.map((option) => (
          <button
            key={option}
            className={`face-option ${selected === option ? 'is-selected' : ''}`}
            onClick={() => {
              setSelected(option);
              onAnswer(option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}

function FacePortrait({ face }: { face: { variant: string; x: number; y: number; size: number; color: string } }) {
  return (
    <div className="face-portrait">
      <canvas
        width={80}
        height={80}
        ref={(ref) => {
          if (!ref) return;
          const ctx = ref.getContext('2d');
          if (!ctx) return;
          ctx.clearRect(0, 0, 80, 80);
          drawPersonObject(ctx, { ...face, id: `${face.variant}-preview`, type: 'person' }, 40, 42);
        }}
      />
    </div>
  );
}
