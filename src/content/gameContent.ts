import type { FoodCard, GameRound, MatchPair, SequenceCard } from '../types';

export const GAME_THEME = {
  name: 'Breakfast Garden',
  subtitle: 'Wake the garden, meet friendly faces, move a little, and set a beautiful morning table.',
  rewards: ['Golden petals', 'Sun tea', 'A cozy table', 'A brighter path', 'Happy faces'],
};

export const PUZZLE_FAMILIES = [
  {
    id: 'face-match',
    title: 'Face Match',
    description: 'Find matching faces, smiles, and familiar people.',
    emoji: '😊',
  },
  {
    id: 'face-memory',
    title: 'Who Was It?',
    description: 'Remember a face and place it with the right name.',
    emoji: '🧑‍🦳',
  },
  {
    id: 'sun-path',
    title: 'Sun Path',
    description: 'Trace the brightest route across the morning garden.',
    emoji: '☀️',
  },
  {
    id: 'bird-listen',
    title: 'Bird Listen',
    description: 'Sort sounds and cues from the quiet morning world.',
    emoji: '🐦',
  },
  {
    id: 'movement-flow',
    title: 'Move With Me',
    description: 'Match a gentle stretch or exercise pose to the right card.',
    emoji: '🤸',
  },
  {
    id: 'memory-garden',
    title: 'Memory Garden',
    description: 'Reveal hidden objects in the flowers and leaves.',
    emoji: '🌿',
  },
  {
    id: 'shadow-shapes',
    title: 'Shadow Shapes',
    description: 'Match the silhouette to the object or face.',
    emoji: '🌓',
  },
  {
    id: 'morning-path',
    title: 'Morning Path',
    description: 'Put the morning steps in a calm, useful order.',
    emoji: '🪜',
  },
] as const;

export const GAME_ROUNDS: GameRound[] = [
  {
    id: 'match-round',
    type: 'match',
    title: 'Find the Faces',
    instruction: 'Tap two faces that match exactly and help the garden wake up.',
    summary: 'The faces lit up and the garden feels friendly.',
  },
  {
    id: 'food-round',
    type: 'food',
    title: 'Gather the Harvest',
    instruction: 'Sort each food into More Often or Less Often to fill the breakfast basket.',
    summary: 'The breakfast basket is packed with brighter picks.',
  },
  {
    id: 'sequence-round',
    type: 'sequence',
    title: 'Set the Morning Table',
    instruction: 'Tap the steps in the right order to prepare a calm morning.',
    summary: 'The table is ready and the whole morning feels organized.',
  },
];

export const MATCH_PAIRS: MatchPair[] = [
  { id: 'match-1a', label: 'Sunflower', emoji: '🌻', pairKey: 'sunflower' },
  { id: 'match-1b', label: 'Sunflower', emoji: '🌻', pairKey: 'sunflower' },
  { id: 'match-2a', label: 'Strawberry', emoji: '🍓', pairKey: 'strawberry' },
  { id: 'match-2b', label: 'Strawberry', emoji: '🍓', pairKey: 'strawberry' },
  { id: 'match-3a', label: 'Blue Cup', emoji: '🫖', pairKey: 'cup' },
  { id: 'match-3b', label: 'Blue Cup', emoji: '🫖', pairKey: 'cup' },
];

export const FOOD_CARDS: FoodCard[] = [
  { id: 'food-berries', label: 'Berries', emoji: '🫐', bucket: 'more', hint: 'Sweet from the garden' },
  { id: 'food-greens', label: 'Greens', emoji: '🥬', bucket: 'more', hint: 'Leafy and fresh' },
  { id: 'food-beans', label: 'Beans', emoji: '🫘', bucket: 'more', hint: 'Soft and filling' },
  { id: 'food-soda', label: 'Soda', emoji: '🥤', bucket: 'less', hint: 'Very sugary' },
  { id: 'food-candy', label: 'Candy', emoji: '🍬', bucket: 'less', hint: 'Treat, not breakfast' },
  { id: 'food-chips', label: 'Chips', emoji: '🍟', bucket: 'less', hint: 'Crunchy snack' },
];

export const SEQUENCE_CARDS: SequenceCard[] = [
  { id: 'sequence-wake', label: 'Open the curtains', emoji: '☀️' },
  { id: 'sequence-water', label: 'Pour the water', emoji: '💧' },
  { id: 'sequence-move', label: 'Set the table', emoji: '🍽️' },
];

export const SEQUENCE_ORDER = ['sequence-wake', 'sequence-water', 'sequence-move'];

export const SCENE_STEPS = [
  {
    id: 'flowers',
    title: 'Garden path',
    description: 'Matching wakes the flowers and lets the path glow.',
  },
  {
    id: 'basket',
    title: 'Breakfast basket',
    description: 'Sorting good picks fills the basket with bright food.',
  },
  {
    id: 'table',
    title: 'Morning table',
    description: 'Putting the steps in order lays out a calm start.',
  },
  {
    id: 'faces',
    title: 'Friendly faces',
    description: 'Face puzzles and memory cards make the garden feel social.',
  },
  {
    id: 'sun',
    title: 'Sunrise trail',
    description: 'Light, movement, and path puzzles add a bright challenge.',
  },
] as const;

export const ROUND_COMPLETE_MESSAGES: Record<GameRound['type'], string> = {
  match: 'Lovely. The petals opened right away.',
  food: 'Beautiful sorting. The basket looks brighter already.',
  sequence: 'Perfect order. The whole table is ready now.',
};

export const FINAL_MESSAGES = [
  'The Breakfast Garden is glowing. That felt calm and clever.',
  'You built a lovely morning. The garden and table are both ready.',
  'Another bright morning finished. Small wins made something beautiful.',
];
