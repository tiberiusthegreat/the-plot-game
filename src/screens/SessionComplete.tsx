import { motion } from 'motion/react';
import type { GardenObject } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';
import { sessionRewardScene } from '../utils/sessionScene';

interface Props {
  day: number;
  reward: GardenObject;
  onClose: () => void;
}

export function SessionComplete({ day, reward, onClose }: Props) {
  const scene = sessionRewardScene(day, reward);
  return (
    <motion.section className="screen-shell story-shell completion" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <p className="season-pill">A new piece of the garden</p>
      <h1 className="screen-title">Day {day}. Your plot is growing.</h1>
      <p className="helper-text">{rewardText(reward)}</p>
      <GardenCanvas scene={scene} />
      <div className="story-grid">
        <div className="story-card">
          <strong>Today&apos;s gift</strong>
          <span>{rewardLabel(reward)}</span>
        </div>
        <div className="story-card">
          <strong>What matters</strong>
          <span>You showed up, noticed details, and helped the garden become richer.</span>
        </div>
      </div>
      <button className="start-btn" onClick={onClose}>Close for today</button>
    </motion.section>
  );
}

function rewardText(reward: GardenObject) {
  if (reward.type === 'bird' || reward.type === 'bee' || reward.type === 'butterfly') {
    return 'A new visitor has found its way into the morning garden.';
  }
  if (reward.type === 'flower') {
    return 'A fresh bloom opens where your attention lingered.';
  }
  return 'A new corner of the plot feels alive and ready for tomorrow.';
}

function rewardLabel(reward: GardenObject) {
  return reward.variant.replace(/-/g, ' ');
}
