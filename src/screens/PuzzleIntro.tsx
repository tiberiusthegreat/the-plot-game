import { motion } from 'motion/react';
import type { Puzzle } from '../types/game';

interface Props {
  puzzle: Puzzle;
}

export function PuzzleIntro({ puzzle }: Props) {
  const title = titleForPuzzle(puzzle);
  const instruction = instructionForPuzzle(puzzle);
  const mood = moodForPuzzle(puzzle);
  return (
    <motion.section className="screen-shell story-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <p className="season-pill">{mood}</p>
      <h2 className="screen-title">{title}</h2>
      <p className="helper-text">{instruction}</p>
      <p className="small-text">One clear task. Look closely and trust the pattern that emerges.</p>
    </motion.section>
  );
}

function titleForPuzzle(puzzle: Puzzle) {
  const titles = {
    SOMETHING_MOVED: 'Something Moved',
    WHO_VISITED: 'Who Visited',
    THE_PATH: 'The Path',
    ODD_VISITOR: 'Odd Visitor',
    SHADOW_MATCH: 'Shadow Match',
    YESTERDAYS_HARVEST: "Yesterday's Harvest",
    THE_NEW_RULE: 'The New Rule',
    COUNT_THE_FLOCK: 'Count the Flock',
    THE_RECIPE: 'The Recipe',
    THE_BEES_ROUTE: "The Bee's Route",
    THE_NEIGHBOUR: 'The Neighbour',
  };
  return titles[puzzle.type];
}

function instructionForPuzzle(puzzle: Puzzle) {
  switch (puzzle.type) {
    case 'SOMETHING_MOVED':
      return 'Study the garden after nightfall and tap each thing that changed.';
    case 'WHO_VISITED':
      return 'Look at today&apos;s visitors and find the ones that were not here before.';
    case 'THE_PATH':
      return 'Rebuild the walk by tapping the stones in the right order.';
    case 'ODD_VISITOR':
      return 'Find the object that feels out of place in this garden scene.';
    case 'SHADOW_MATCH':
      return 'Match each dark plant silhouette to its living colorful twin.';
    case 'YESTERDAYS_HARVEST':
      return 'Remember the harvest rhythm and tap each plant in the order you saw.';
    case 'THE_NEW_RULE':
      return 'Listen for the sorting rule, then arrange the pots to fit it.';
    case 'COUNT_THE_FLOCK':
      return 'Compare yesterday and today, then name the difference in the flock.';
    case 'THE_RECIPE':
      return 'Collect the exact plants needed for the morning recipe card.';
    case 'THE_BEES_ROUTE':
      return 'Watch the bee trace its route, then repeat the flower path from memory.';
    default:
      return 'Keep your attention soft and steady through the round.';
  }
}

function moodForPuzzle(puzzle: Puzzle) {
  switch (puzzle.type) {
    case 'SOMETHING_MOVED':
    case 'ODD_VISITOR':
      return 'Look for subtle change';
    case 'THE_PATH':
    case 'THE_BEES_ROUTE':
      return 'Follow the pattern';
    case 'THE_RECIPE':
    case 'YESTERDAYS_HARVEST':
      return 'Hold the sequence';
    default:
      return 'A new garden puzzle';
  }
}
