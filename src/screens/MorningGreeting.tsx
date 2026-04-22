import { useEffect } from 'react';
import { motion } from 'motion/react';
import { currentSeason } from '../engine/GardenEvolution';
import { usePlayerStore } from '../store/usePlayerStore';
import { GardenCanvas } from '../components/GardenCanvas';
import type { GardenScene } from '../types/game';

interface Props {
  onContinue: () => void;
}

export function MorningGreeting({ onContinue }: Props) {
  const { playerGarden } = usePlayerStore();
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 9
      ? 'Good morning. Your garden is waiting.'
      : hour < 12
        ? 'The garden is ready when you are.'
        : "There's still time to tend the plot today.";
  const season = currentSeason();
  const scene: GardenScene = {
    objects: playerGarden.gardenLayout,
    season: playerGarden.currentSeason,
    timeOfDay: hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening',
    weatherOverlay: 'sunny',
  };

  useEffect(() => {
    const timer = window.setTimeout(onContinue, 5000);
    return () => window.clearTimeout(timer);
  }, [onContinue]);

  return (
    <motion.section className="screen-shell story-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="screen-copy story-shell__header">
        <p className="season-pill">{season} | Day streak {playerGarden.dayStreak}</p>
        <h1 className="screen-title">The Plot</h1>
        <p className="helper-text">{greeting}</p>
        <p className="story-lede">
          A beautiful five-minute ritual of memory, pattern, surprise, and garden growth.
        </p>
      </div>
      <GardenCanvas scene={scene} className="hero-garden" />
      <div className="story-grid">
        <div className="story-card">
          <strong>This morning&apos;s promise</strong>
          <span>Four short puzzle rounds and one quiet reward moment.</span>
        </div>
        <div className="story-card">
          <strong>The feeling we want</strong>
          <span>Curious, calm, and a little proud by the end.</span>
        </div>
      </div>
      <p className="status-text">Tap when you&apos;re ready, or the garden will begin in 5 seconds.</p>
      <button className="start-btn" onClick={onContinue}>Step into the garden</button>
    </motion.section>
  );
}
