import type {
  CountTheFlockPuzzle,
  GardenObject,
  GardenScene,
  OddVisitorPuzzle,
  Puzzle,
  SomethingMovedPuzzle,
  SessionPlan,
  TheBeesRoutePuzzle,
  TheNewRulePuzzle,
  TheNeighbourPuzzle,
  ThePathPuzzle,
  TheRecipePuzzle,
  ShadowMatchPuzzle,
  WhoVisitedPuzzle,
  YesterdaysHarvestPuzzle,
} from '../types/game';
import { PLANT_TYPES, getPlantTypeFor } from '../canvas/PlantDrawers';
import { difficultyForRound } from './DifficultyEngine';
import { getCreatureTemplate, getFlowerTemplate, randomRange } from './PuzzleFactoryHelpers';
import { sceneForDay } from './GardenEvolution';

type PuzzleType =
  | 'SOMETHING_MOVED'
  | 'WHO_VISITED'
  | 'THE_PATH'
  | 'ODD_VISITOR'
  | 'SHADOW_MATCH'
  | 'YESTERDAYS_HARVEST'
  | 'THE_NEW_RULE'
  | 'COUNT_THE_FLOCK'
  | 'THE_RECIPE'
  | 'THE_BEES_ROUTE';

const PUZZLE_TYPES: PuzzleType[] = [
  'SOMETHING_MOVED',
  'WHO_VISITED',
  'THE_PATH',
  'ODD_VISITOR',
  'SHADOW_MATCH',
  'YESTERDAYS_HARVEST',
  'THE_NEW_RULE',
  'COUNT_THE_FLOCK',
  'THE_RECIPE',
  'THE_BEES_ROUTE',
];

const MEMORY_TYPES: PuzzleType[] = [
  'SOMETHING_MOVED',
  'YESTERDAYS_HARVEST',
  'THE_RECIPE',
  'ODD_VISITOR',
  'SHADOW_MATCH',
];

const ATTENTION_TYPES: PuzzleType[] = [
  'THE_PATH',
  'COUNT_THE_FLOCK',
  'THE_BEES_ROUTE',
  'THE_NEW_RULE',
  'WHO_VISITED',
];

function shuffle<T>(values: T[]): T[] {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickPuzzleTypes(streak: number): PuzzleType[] {
  const count = streak > 20 ? 5 : 4;
  const shuffled = shuffle(PUZZLE_TYPES);
  const selected: PuzzleType[] = [];
  const picked = new Set<string>();
  const hasMemory = shuffled.find((type) => MEMORY_TYPES.includes(type) && !picked.has(type));
  const hasAttention = shuffled.find((type) => ATTENTION_TYPES.includes(type) && !picked.has(type));
  if (hasMemory) {
    selected.push(hasMemory);
    picked.add(hasMemory);
  }
  if (hasAttention && hasAttention !== hasMemory) {
    selected.push(hasAttention);
    picked.add(hasAttention);
  }

  for (const type of shuffled) {
    if (selected.length >= count) break;
    if (picked.has(type)) continue;
    selected.push(type);
    picked.add(type);
  }
  return selected;
}

export function buildSessionPlan(streak: number): SessionPlan {
  const studyScene = sceneForDay(streak);
  const puzzleTypes = pickPuzzleTypes(streak);
  const puzzles = puzzleTypes.map((type, index) => {
    const difficulty = difficultyForRound(streak, index + 1);
    return buildPuzzle(type, studyScene, difficulty, streak);
  });

  const difficultyBase = difficultyForRound(streak, 1);
  const neighbour = shouldInjectNeighbour(streak) ? createNeighbourPuzzle(streak) : undefined;
  const changedScene = buildChangedScene(studyScene, difficultyBase);

  return {
    puzzles,
    studyScene,
    changedScene,
    neighbourPuzzle: neighbour,
  };
}

export function buildPuzzle(
  type: PuzzleType,
  studyScene: GardenScene,
  difficulty: number,
  streak: number,
): Puzzle {
  switch (type) {
    case 'SOMETHING_MOVED':
      return createSomethingMoved(studyScene, difficulty, streak);
    case 'WHO_VISITED':
      return createWhoVisited(difficulty, studyScene);
    case 'THE_PATH':
      return createPath(studyScene, difficulty);
    case 'ODD_VISITOR':
      return createOddVisitor(studyScene, difficulty);
    case 'SHADOW_MATCH':
      return createShadowMatch(studyScene, difficulty);
    case 'YESTERDAYS_HARVEST':
      return createHarvest(studyScene, difficulty);
    case 'THE_NEW_RULE':
      return createNewRule(studyScene, difficulty);
    case 'COUNT_THE_FLOCK':
      return createCount(streak, difficulty);
    case 'THE_RECIPE':
      return createRecipe(studyScene, difficulty);
    case 'THE_BEES_ROUTE':
      return createBeesRoute(studyScene, difficulty);
    default:
      return createPath(studyScene, difficulty);
  }
}

export function buildChangedScene(studyScene: GardenScene, difficulty: number): GardenScene {
  return mutateScene(studyScene, difficulty);
}

function cloneScene(scene: GardenScene): GardenScene {
  return {
    ...scene,
    objects: scene.objects.map((obj) => ({ ...obj })),
  };
}

function mutateScene(studyScene: GardenScene, difficulty: number): GardenScene {
  const scene = cloneScene(studyScene);
  const count = Math.max(1, Math.min(5, difficulty));

  for (let i = 0; i < count; i += 1) {
    const target = scene.objects[i % scene.objects.length];
    if (!target) continue;
    const shift = 4 + difficulty;
    target.x = clamp(target.x + (i % 2 === 0 ? shift : -shift));
    target.y = clamp(target.y + (i % 3 === 0 ? -2 - difficulty : 2 + difficulty * 0.4));
  }

  if (difficulty >= 4) {
    const added = createPlantObject(Date.now() + 100, `added-${Date.now()}`, scene.season, randomRange(8, 88), randomRange(34, 70), 1.3);
    scene.objects.push(added);
  }

  if (difficulty >= 3) {
    if (scene.objects.length > 6) {
      scene.objects.splice(randomRange(0, Math.max(0, scene.objects.length - 3)), 1);
    }
  }

  return scene;
}

function createSomethingMoved(sceneBefore: GardenScene, difficulty: number, streak: number): SomethingMovedPuzzle {
  const sceneAfter = buildChangedScene(sceneBefore, difficulty);
  const beforeMap = new Map(sceneBefore.objects.map((obj) => [obj.id, obj]));
  const changedObjects = sceneAfter.objects
    .filter((obj) => {
      const before = beforeMap.get(obj.id);
      if (!before) return false;
      return before.x !== obj.x || before.y !== obj.y || before.type !== obj.type || before.variant !== obj.variant;
    })
    .map((obj) => obj.id);
  const added = sceneAfter.objects.filter((obj) => !beforeMap.has(obj.id)).map((obj) => obj.id);
  const moved = [...changedObjects, ...added];
  return {
    type: 'SOMETHING_MOVED',
    sceneBefore,
    sceneAfter,
    changedObjects: moved.slice(0, Math.min(5, difficulty + 1)),
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createWhoVisited(difficulty: number, scene: GardenScene): WhoVisitedPuzzle {
  const yesterdayCreatureCount = randomRange(4, 8);
  const availableCreatures = shuffle(getCreatureTemplate(scene, 12)).map((obj, index) => ({
    ...obj,
    id: `${obj.id}-visit-${index}`,
    x: 18 + (index % 4) * 18,
    y: 24 + Math.floor(index / 4) * 8,
  }));
  const yesterdayCreatures = availableCreatures.slice(0, yesterdayCreatureCount);
  const departedCount = randomRange(0, Math.max(1, Math.floor(yesterdayCreatureCount / 4)));
  const departed = yesterdayCreatures.slice(0, departedCount).map((creature) => creature.id);
  const stayed = yesterdayCreatures.slice(departedCount);
  const arrivedCount = randomRange(1, Math.min(3, Math.max(1, yesterdayCreatureCount - stayed.length)));
  const arrivals = availableCreatures
    .slice(yesterdayCreatureCount, yesterdayCreatureCount + 12)
    .slice(0, arrivedCount)
    .map((creature, index) => ({
      ...creature,
      id: `arrived-${index}-${creature.id}`,
      x: 16 + index * 16,
      y: 66 + (index % 2) * 7,
    }));
  const todayCreatures = shuffle([...stayed, ...arrivals]);

  return {
    type: 'WHO_VISITED',
    yesterdayCreatures,
    todayCreatures,
    departed,
    arrived: arrivals.map((item) => item.id),
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createPath(_scene: GardenScene, difficulty: number): ThePathPuzzle {
  const countByLevel = [5, 6, 7, 7, 9];
  const stoneCount = countByLevel[Math.min(Math.max(0, difficulty - 1), 4)];
  const stonePositions = Array.from({ length: stoneCount }, (_, i) => createStoneObject(100 + i, 16 + (i * 9), 40 + (i % 4) * 8, i + 1));
  const decoys = Array.from({ length: Math.max(0, difficulty - 3) }, (_, i) => createStoneObject(200 + i, 22 + i * 9, 66 + ((i % 2) * 6), 0.8));
  const currentPositions = shuffle([...stonePositions, ...decoys]);
  const correctSequence = stonePositions.map((item) => item.id);
  return {
    type: 'THE_PATH',
    correctSequence,
    currentPositions,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createOddVisitor(scene: GardenScene, difficulty: number): OddVisitorPuzzle {
  const sceneCopy = cloneScene(scene);
  const base = sceneCopy.objects.find((obj) => obj.type === 'plant' || obj.type === 'flower');
  const oddBase = base ? { ...base } : createPlantObject(300, 'odd', scene.season, randomRange(18, 72), randomRange(38, 62), 1.4);
  oddBase.id = `odd-${oddBase.id}`;
  oddBase.variant = difficulty >= 4 ? 'winter' : 'cactus';
  oddBase.color = difficulty >= 3 ? '#cde2f0' : '#d45a5a';
  oddBase.x = randomRange(20, 80);
  oddBase.y = randomRange(46, 68);
  if (!sceneCopy.objects.some((obj) => obj.id === oddBase.id)) {
    sceneCopy.objects.push(oddBase);
  }

  return {
    type: 'ODD_VISITOR',
    scene: sceneCopy,
    oddObjectId: oddBase.id,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createShadowMatch(_scene: GardenScene, difficulty: number): ShadowMatchPuzzle {
  const plantSet = getFlowerTemplate(12);
  const silhouetteCount = difficulty + 2;
  const silhouettes = shuffle([...plantSet]).slice(0, silhouetteCount).map((obj) => ({ ...obj }));
  const silhouetteIds = silhouettes.map((obj) => obj.id);
  const duplicatedOptions = plantSet
    .slice(0, Math.max(1, difficulty - 1))
    .map((obj, index) => ({
      ...obj,
      id: `${obj.id}-repeat-${index}`,
      size: Math.max(0.75, obj.size * 0.9),
    }));
  const distractorCount = Math.max(1, Math.floor(difficulty * 1.5) - 1);
  const distractors = getFlowerTemplate(18).filter((obj) => !silhouetteIds.includes(obj.id)).slice(0, distractorCount);
  const options = shuffle([
    ...silhouettes,
    ...duplicatedOptions,
    ...distractors,
  ]).slice(0, difficulty + 4);

  return {
    type: 'SHADOW_MATCH',
    silhouettes: silhouetteIds,
    options,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createHarvest(scene: GardenScene, difficulty: number): YesterdaysHarvestPuzzle {
  const plantPool = getFlowerTemplate(12);
  const sequenceLength = 3 + Math.min(2, difficulty - 1);
  const picks = shuffle([...plantPool]).slice(0, sequenceLength);
  const correctSequence = picks.flatMap((plant, index) => {
    const repeats = difficulty >= 4 && index % 2 === 1 ? 1 : 0;
    if (!repeats) return [{ ...plant, id: `${plant.id}-seed-${index}` }];
    return [
      { ...plant, id: `${plant.id}-seed-${index}-a` },
      { ...plant, id: `${plant.id}-seed-${index}-b` },
    ];
  });
  const distractors = plantPool
    .slice(0, 8)
    .concat(plantPool.slice(8, 13))
    .map((candidate, index) => ({ ...candidate, id: `harvest-distractor-${index}-${candidate.id}` }));
  return {
    type: 'YESTERDAYS_HARVEST',
    correctSequence: correctSequence,
    gardenObjects: shuffle([
      ...scene.objects.filter((obj) => obj.type === 'plant' || obj.type === 'flower'),
      ...correctSequence,
      ...distractors,
    ]),
    difficulty: Math.min(4, Math.max(1, Math.floor(difficulty))) as 1 | 2 | 3 | 4,
  };
}

function createNewRule(_scene: GardenScene, difficulty: number): TheNewRulePuzzle {
  const objects = getFlowerTemplate(10).slice(0, 6);
  const rules: TheNewRulePuzzle['rule'][] = ['COLOR', 'HEIGHT', 'FLOWERING', 'SEASON'];
  const baseRule = rules[difficulty - 1] ?? 'SEASON';
  const secondaryRule = difficulty >= 3 ? rules[(difficulty + 1) % rules.length] : baseRule;
  const sort = objects.slice().sort((a, b) => compareByRule(baseRule, a, b));
  const correctSort = sort.map((obj) => obj.id);
  const altSort = difficulty >= 3 ? objects.slice().sort((a, b) => compareByRule(secondaryRule, a, b)).map((obj) => obj.id) : correctSort;
  const final = difficulty >= 3 ? altSort : correctSort;
  return {
    type: 'THE_NEW_RULE',
    rule: baseRule,
    secondaryRule: difficulty >= 3 ? secondaryRule : undefined,
    switchAfter: difficulty >= 3 ? Math.ceil(objects.length / 2) : undefined,
    objects,
    correctSort: final,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createCount(_streak: number, difficulty: number): CountTheFlockPuzzle {
  const yesterdayCount = randomRange(3, 9);
  const spread = difficulty >= 4 ? 2 : 2;
  let todayCount = yesterdayCount + randomRange(-spread, spread);
  if (todayCount === yesterdayCount) {
    todayCount = yesterdayCount + (Math.random() < 0.5 ? 2 : -2);
  }
  todayCount = Math.max(3, Math.min(15, todayCount));
  const diff = Math.max(1, Math.abs(todayCount - yesterdayCount));
  return {
    type: 'COUNT_THE_FLOCK',
    yesterdayCount: Math.max(3, Math.min(15, yesterdayCount)),
    todayCount: Math.max(3, Math.min(15, todayCount)),
    answer: diff,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createRecipe(_scene: GardenScene, difficulty: number): TheRecipePuzzle {
  const plants = getFlowerTemplate(10);
  const want = 3 + Math.max(0, difficulty - 1);
  const selected = shuffle([...plants]).slice(0, want);
  const recipeName = [
    "Dorothy's Evening Tea",
    'Salad for Sunday',
    'The Cold Remedy',
    'Autumn Garden Blend',
  ][difficulty - 1] ?? 'Morning Garden Recipe';
  return {
    type: 'THE_RECIPE',
    recipe: selected.map((item, index) => ({ plant: item.variant, amount: index % 2 ? 1 : 1 + Math.floor((index + difficulty) / 3) })),
    gardenObjects: shuffle([...plants, ...plants.slice(0, difficulty)]),
    recipeName,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createBeesRoute(_scene: GardenScene, difficulty: number): TheBeesRoutePuzzle {
  const flowerCount = [4, 5, 6, 7, 8][Math.min(4, Math.max(1, difficulty))];
  const baseFlowerCount = Math.max(7, flowerCount + 2);
  const baseFlowers = getFlowerTemplate(baseFlowerCount);
  const selected = shuffle(baseFlowers).slice(0, flowerCount);
  const duplicateSpeciesCount = difficulty >= 4 ? 2 : 0;
  const duplicatedSpecies = selected.slice(0, duplicateSpeciesCount).map((flower, index) => ({
    ...flower,
    id: `${flower.id}-repeat-${index}`,
    x: Math.max(8, Math.min(92, flower.x + 10)),
    y: Math.max(28, Math.min(74, flower.y + 8)),
    size: Math.max(0.9, flower.size * 0.85),
  }));
  const flowers = shuffle([...selected, ...duplicatedSpecies]);
  const routeLength = difficulty >= 4 ? flowerCount + 2 : flowerCount;
  const route = shuffle([...flowers]).slice(0, routeLength).map((flower) => flower.id);
  return {
    type: 'THE_BEES_ROUTE',
    route,
    flowers,
    beeSpeed: difficulty >= 4 ? 250 : difficulty >= 3 ? 400 : 600,
    trailDuration: difficulty >= 4 ? 900 : 3000,
    difficulty: Math.min(4, Math.max(1, difficulty)) as 1 | 2 | 3 | 4,
  };
}

function createNeighbourPuzzle(streak: number): TheNeighbourPuzzle {
  const neighbour = {
    id: 'neighbour-mary',
    type: 'person' as const,
    x: 58,
    y: 32,
    variant: `neighbour-${streak}`,
    size: 3,
    color: '#6f4f2a',
    label: streak % 2 ? 'Mary' : 'June',
    detail: streak % 2 ? 'grew sage by the porch' : 'shared blueberry muffins',
  };
  const distractors: TheNeighbourPuzzle['distractorFaces'] = [
    {
      ...neighbour,
      id: 'neighbour-rose',
      x: 38,
      y: 32,
      label: 'Lily',
      variant: `${neighbour.variant}-d1`,
      detail: 'she grows rosemary',
      color: '#7b5c2a',
    },
    {
      ...neighbour,
      id: 'neighbour-june',
      x: 66,
      y: 33,
      label: 'June',
      variant: `${neighbour.variant}-d2`,
      detail: 'feeds the doves',
      color: '#a44d1f',
    },
    {
      ...neighbour,
      id: 'neighbour-ela',
      x: 50,
      y: 33,
      label: 'Elaine',
      variant: `${neighbour.variant}-d3`,
      detail: 'starts small herbs',
      color: '#6f4f2a',
    },
  ];
  const allNames = [neighbour.label!, ...distractors.map((face) => face.label || 'Guest')];
  const difficulty: 1 | 2 | 3 | 4 = (Math.min(4, Math.max(1, Math.floor(streak / 3) + 1)) as 1 | 2 | 3 | 4);

  const recallQuestions = [
    { prompt: 'Which face was your visitor?', options: shuffle([...allNames]), correct: neighbour.label || 'Mary' },
    { prompt: 'What was her name?', options: shuffle([...allNames, 'June', 'Elaine']), correct: neighbour.label || 'Mary' },
    { prompt: 'What did she grow?', options: shuffle(['sage', 'lavender', 'parsley', 'chives']), correct: neighbour.detail?.includes('sage') ? 'sage' : 'lavender' },
    { prompt: 'Which face? What was her name?', options: shuffle([...allNames]), correct: neighbour.label || 'Mary' },
  ].slice(0, difficulty);

  return {
    type: 'THE_NEIGHBOUR',
    neighbour,
    distractorFaces: distractors,
    recallQuestions,
    difficulty,
  };
}

function shouldInjectNeighbour(streak: number): boolean {
  return streak > 0 && streak % 2 === 0;
}

function createPlantObject(_id: number, suffix: string, season: string, x: number, y: number, size: number): GardenObject {
  const plantType = PLANT_TYPES[(_id + suffix.length) % PLANT_TYPES.length];
  const colorSeed = getPlantTypeFor(`${_id}-${suffix}`);
  return {
    id: `${suffix}-${_id}`,
    type: 'flower',
    x,
    y,
    variant: plantType,
    size,
    color: plantType === getPlantTypeFor(colorSeed) ? '#e8834a' : plantType === 'orchid' ? '#e87ab0' : '#e8c44a',
  };
}

function createStoneObject(id: number, x: number, y: number, size: number) {
  return {
    id: `stone-${id}`,
    type: 'stone' as const,
    x,
    y,
    variant: 'stone',
    size,
    color: '#a89880',
  };
}

function compareByRule(rule: TheNewRulePuzzle['rule'], a: GardenObject, b: GardenObject) {
  switch (rule) {
    case 'HEIGHT':
      return a.size - b.size;
    case 'COLOR':
      return a.color.localeCompare(b.color);
    case 'FLOWERING':
      return a.variant.localeCompare(b.variant);
    case 'SEASON':
      return a.type.localeCompare(b.type);
    default:
      return 0;
  }
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, v));
}
