import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { GardenScene, TheNeighbourPuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';

interface Props {
  scene: GardenScene;
  neighbour: TheNeighbourPuzzle | null;
  neighbourSeen: boolean;
  onNeighbourSeen: () => void;
  onStart: () => void;
}

export function StudyGarden({ scene, neighbour, neighbourSeen, onNeighbourSeen, onStart }: Props) {
  const [readySeconds, setReadySeconds] = useState(30);

  useEffect(() => {
    const countdown = window.setInterval(() => {
      setReadySeconds((current) => {
        if (current <= 1) {
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(countdown);
  }, []);

  useEffect(() => {
    if (!readySeconds) {
      onStart();
    }
  }, [readySeconds, onStart]);

  useEffect(() => {
    if (!neighbour || neighbourSeen) {
      return;
    }
    const showOnly = window.setTimeout(onNeighbourSeen, 6000);
    return () => window.clearTimeout(showOnly);
  }, [neighbour, neighbourSeen, onNeighbourSeen]);

  if (neighbour && !neighbourSeen) {
    return (
      <section className="screen-shell story-shell">
        <motion.div initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="story-shell__header">
          <p className="season-pill">A familiar visitor</p>
          <h2 className="screen-title">A neighbour appears at the gate</h2>
          <p className="helper-text">
            {neighbour.neighbour.label} stops by and says, &quot;I brought {neighbour.neighbour.detail}.&quot;
          </p>
        </motion.div>
        <GardenCanvas scene={scene} />
        <p className="status-text">Hold that moment in mind. It may matter later.</p>
        <button className="start-btn" onClick={onNeighbourSeen}>Keep going</button>
      </section>
    );
  }

  return (
    <section className="screen-shell story-shell">
      <div className="story-shell__header">
        <p className="season-pill">Study the garden</p>
        <h2 className="screen-title">Take in the shape of the morning</h2>
        <p className="helper-text">Notice what is near the path, what blooms together, and what feels slightly unusual.</p>
      </div>
      <GardenCanvas scene={scene} />
      <div className="story-grid">
        <div className="story-card">
          <strong>What to notice</strong>
          <span>Positions, visitors, flowers, and little details that could shift after night falls.</span>
        </div>
        <div className="story-card">
          <strong>How long</strong>
          <span>{readySeconds > 0 ? `Auto start in ${readySeconds}s` : 'Starting now.'}</span>
        </div>
      </div>
      <button className="start-btn" onClick={onStart}>I&apos;m ready</button>
    </section>
  );
}
