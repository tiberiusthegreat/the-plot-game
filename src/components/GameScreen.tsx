import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Flower2,
  Play,
  RefreshCcw,
  Sparkles,
  SunMedium,
  Trophy,
} from 'lucide-react';
import {
  FINAL_MESSAGES,
  FOOD_CARDS,
  GAME_ROUNDS,
  GAME_THEME,
  MATCH_PAIRS,
  PUZZLE_FAMILIES,
  ROUND_COMPLETE_MESSAGES,
  SCENE_STEPS,
  SEQUENCE_CARDS,
  SEQUENCE_ORDER,
} from '../content/gameContent';
import type { FoodBucket } from '../types';

type Phase = 'idle' | 'playing' | 'roundComplete' | 'complete';

type KeepsakeShelf = {
  gardensCompleted: number;
  bestGlow: number;
  lastPlayedDay: string | null;
};

const STORAGE_KEY = 'morning-compass-breakfast-garden';
const DEFAULT_SHELF: KeepsakeShelf = {
  gardensCompleted: 0,
  bestGlow: 0,
  lastPlayedDay: null,
};

export function GameScreen() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [feedback, setFeedback] = useState('Tap Start to wake the garden.');
  const [shelf, setShelf] = useState<KeepsakeShelf>(DEFAULT_SHELF);

  const [matchOpenIds, setMatchOpenIds] = useState<string[]>([]);
  const [matchedPairKeys, setMatchedPairKeys] = useState<string[]>([]);

  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);
  const [foodPlacements, setFoodPlacements] = useState<Record<string, FoodBucket | null>>({});

  const [sequenceProgress, setSequenceProgress] = useState<string[]>([]);

  const currentRound = GAME_ROUNDS[roundIndex];
  const currentRoundType = currentRound?.type;

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<KeepsakeShelf>;
      setShelf({
        gardensCompleted: parsed.gardensCompleted ?? 0,
        bestGlow: parsed.bestGlow ?? 0,
        lastPlayedDay: parsed.lastPlayedDay ?? null,
      });
    } catch {
      setShelf(DEFAULT_SHELF);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(shelf));
  }, [shelf]);

  useEffect(() => {
    if (phase === 'idle') {
      setFeedback('Tap Start to wake the garden.');
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing' || !currentRound) {
      return;
    }

    setRoundScore(0);
    setFeedback(currentRound.instruction);
    setMatchOpenIds([]);
    setMatchedPairKeys([]);
    setSelectedFoodId(null);
    setFoodPlacements({});
    setSequenceProgress([]);
  }, [currentRound?.id, phase]);

  useEffect(() => {
    if (phase !== 'roundComplete') {
      return;
    }

    const timer = window.setTimeout(() => {
      setFeedback('Tap Continue to build the next piece of the morning.');
    }, 300);

    return () => window.clearTimeout(timer);
  }, [phase]);

  const totalGlow = score + roundScore;
  const maxGlow = 12;
  const overallProgress = phase === 'complete'
    ? 100
    : phase === 'idle'
      ? 0
      : ((roundIndex * 4 + roundScore) / maxGlow) * 100;

  const progressLabel = phase === 'idle'
    ? 'Ready to bloom'
    : phase === 'complete'
      ? 'Garden complete'
      : `Round ${Math.min(roundIndex + 1, GAME_ROUNDS.length)} of ${GAME_ROUNDS.length}`;

  const finalMessage = useMemo(() => {
    const index = totalGlow % FINAL_MESSAGES.length;
    return FINAL_MESSAGES[index];
  }, [totalGlow]);

  const todayLabel = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const beginGame = () => {
    setPhase('playing');
    setRoundIndex(0);
    setScore(0);
    setRoundScore(0);
    setFeedback(GAME_ROUNDS[0].instruction);
  };

  const finishRound = () => {
    const earnedGlow = roundScore;
    setScore((current) => current + earnedGlow);
    setRoundScore(0);
    setPhase('roundComplete');
    setFeedback(ROUND_COMPLETE_MESSAGES[currentRoundType]);
  };

  const goNext = () => {
    const nextRoundIndex = roundIndex + 1;
    if (nextRoundIndex >= GAME_ROUNDS.length) {
      const finalGlow = score;
      setShelf((current) => ({
        gardensCompleted: current.gardensCompleted + 1,
        bestGlow: Math.max(current.bestGlow, finalGlow),
        lastPlayedDay: todayLabel,
      }));
      setPhase('complete');
      return;
    }

    setRoundIndex(nextRoundIndex);
    setPhase('playing');
    setFeedback(GAME_ROUNDS[nextRoundIndex].instruction);
  };

  const playAgain = () => {
    setPhase('idle');
    setRoundIndex(0);
    setScore(0);
    setRoundScore(0);
    setFeedback('Tap Start to wake the garden.');
  };

  const handleMatchTap = (cardId: string) => {
    if (phase !== 'playing' || currentRoundType !== 'match') return;

    const nextOpenIds = matchOpenIds.includes(cardId)
      ? matchOpenIds
      : [...matchOpenIds, cardId];

    setMatchOpenIds(nextOpenIds);

    if (nextOpenIds.length < 2) {
      setFeedback('Find one more matching garden piece.');
      return;
    }

    const [firstId, secondId] = nextOpenIds;
    const firstCard = MATCH_PAIRS.find((card) => card.id === firstId);
    const secondCard = MATCH_PAIRS.find((card) => card.id === secondId);

    if (firstCard?.pairKey === secondCard?.pairKey && firstCard?.id !== secondCard?.id) {
      setMatchedPairKeys((current) => [...current, firstCard.pairKey]);
      setRoundScore((current) => current + 1);
      setFeedback(`Lovely match. ${firstCard.label} is awake.`);
      setMatchOpenIds([]);
      const nextMatchedCount = matchedPairKeys.length + 1;
      if (nextMatchedCount === 3) {
        window.setTimeout(finishRound, 650);
      }
    } else {
      setFeedback('Not quite. Try another garden twin.');
      window.setTimeout(() => setMatchOpenIds([]), 450);
    }
  };

  const handleFoodSelect = (foodId: string) => {
    if (phase !== 'playing' || currentRoundType !== 'food') return;
    if (foodPlacements[foodId]) return;

    setSelectedFoodId(foodId);
    const label = FOOD_CARDS.find((item) => item.id === foodId)?.label ?? 'Food';
    setFeedback(`Place ${label} into the right breakfast basket.`);
  };

  const handleFoodBucket = (bucket: FoodBucket) => {
    if (phase !== 'playing' || currentRoundType !== 'food') return;
    if (!selectedFoodId) {
      setFeedback('Pick a food card first.');
      return;
    }

    const food = FOOD_CARDS.find((item) => item.id === selectedFoodId);
    if (!food) return;

    if (food.bucket === bucket) {
      setRoundScore((current) => current + 1);
      setFoodPlacements((current) => ({
        ...current,
        [selectedFoodId]: bucket,
      }));
      setFeedback(`${food.label} brightens the basket.`);
      setSelectedFoodId(null);
    } else {
      setFeedback(`${food.label} belongs in the other basket.`);
      return;
    }

    const nextPlacementCount = Object.keys({
      ...foodPlacements,
      [selectedFoodId]: bucket,
    }).length;

    if (nextPlacementCount === FOOD_CARDS.length) {
      window.setTimeout(finishRound, 650);
    }
  };

  const handleSequenceTap = (cardId: string) => {
    if (phase !== 'playing' || currentRoundType !== 'sequence') return;

    const expectedId = SEQUENCE_ORDER[sequenceProgress.length];
    if (cardId !== expectedId) {
      const expectedLabel = SEQUENCE_CARDS.find((item) => item.id === expectedId)?.label ?? 'the next step';
      setFeedback(`Try ${expectedLabel} next.`);
      return;
    }

    const nextProgress = [...sequenceProgress, cardId];
    setSequenceProgress(nextProgress);
    setRoundScore((current) => current + 1);

    const tappedLabel = SEQUENCE_CARDS.find((item) => item.id === cardId)?.label ?? 'Step';
    setFeedback(`${tappedLabel} is in the right place.`);

    if (nextProgress.length === SEQUENCE_ORDER.length) {
      window.setTimeout(finishRound, 650);
    }
  };

  const stageTitle = phase === 'complete'
    ? 'Breakfast Garden complete'
    : phase === 'roundComplete'
      ? currentRound?.title ?? GAME_THEME.name
      : currentRound?.title ?? GAME_THEME.name;

  const unlockedScenes = phase === 'complete' ? 3 : phase === 'roundComplete' ? roundIndex + 1 : roundIndex;
  const rewardPreview = GAME_THEME.rewards[(shelf.gardensCompleted + roundIndex) % GAME_THEME.rewards.length];

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="game-shell garden-shell">
        <header className="game-topbar">
          <div>
            <p className="game-kicker">Morning puzzle ritual</p>
            <h1 className="game-title">{stageTitle}</h1>
            <p className="theme-copy">{GAME_THEME.subtitle}</p>
          </div>

          <div className="topbar-stats">
            <StatPill icon={<SunMedium size={16} />} label={progressLabel} />
            <StatPill icon={<Sparkles size={16} />} label={`${Math.max(totalGlow, score)} glow`} />
          </div>
        </header>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill garden-fill" style={{ width: `${overallProgress}%` }} />
        </div>

        <section className="scene-strip">
          <div className="scene-card">
            <p className="scene-kicker">Today&apos;s build</p>
            <div className="scene-icons">
              {SCENE_STEPS.map((scene, index) => {
                const isUnlocked = unlockedScenes > index;
                return (
                  <div key={scene.id} className={`scene-token ${isUnlocked ? 'is-unlocked' : ''}`}>
                    <span className="scene-glyph">{index === 0 ? '✿' : index === 1 ? '◔' : '⌂'}</span>
                    <strong>{scene.title}</strong>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="scene-card shelf-card">
            <p className="scene-kicker">Keepsake shelf</p>
            <div className="shelf-stats">
              <div>
                <strong>{shelf.gardensCompleted}</strong>
                <span>gardens grown</span>
              </div>
              <div>
                <strong>{Math.max(shelf.bestGlow, totalGlow)}</strong>
                <span>best glow</span>
              </div>
              <div>
                <strong>{rewardPreview}</strong>
                <span>next delight</span>
              </div>
            </div>
          </div>
        </section>

        <main className="game-stage">
          <AnimatePresence mode="wait">
            {phase === 'idle' && (
              <motion.section
                key="idle"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="intro-panel garden-intro"
              >
                <div className="intro-mark">
                  <Flower2 size={42} />
                </div>
                <p className="game-kicker">Breakfast Garden</p>
                <h2 className="intro-title">Wake something lovely every morning.</h2>
                <p className="intro-copy">
                  Today you&apos;ll open the flowers, gather the breakfast basket, and set the table in order.
                </p>

                <div className="delight-grid">
                  {SCENE_STEPS.map((scene) => (
                    <div key={scene.id} className="delight-card">
                      <strong>{scene.title}</strong>
                      <span>{scene.description}</span>
                    </div>
                  ))}
                </div>

                <div className="cabinet-panel">
                  <div className="cabinet-header">
                    <p className="scene-kicker">Puzzle cabinet</p>
                    <span>Choose from face, nature, sun, and movement puzzles.</span>
                  </div>
                  <div className="cabinet-grid">
                    {PUZZLE_FAMILIES.map((family) => (
                      <div key={family.id} className="family-card">
                        <span className="family-emoji">{family.emoji}</span>
                        <strong>{family.title}</strong>
                        <p>{family.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <button className="start-button garden-button" onClick={beginGame}>
                  <Play size={20} />
                  Start today&apos;s garden
                </button>
              </motion.section>
            )}

            {phase === 'playing' && currentRound?.type === 'match' && (
              <motion.section
                key={currentRound.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="round-panel"
              >
                <RoundHeader title={currentRound.title} instruction={currentRound.instruction} />
                <div className="match-grid">
                  {MATCH_PAIRS.map((card) => {
                    const matched = matchedPairKeys.includes(card.pairKey);
                    const open = matchOpenIds.includes(card.id);
                    return (
                      <button
                        key={card.id}
                        className={`match-tile garden-card ${matched ? 'is-matched' : ''} ${open ? 'is-open' : ''}`}
                        onClick={() => handleMatchTap(card.id)}
                        disabled={matched}
                      >
                        <span className="match-emoji">{card.emoji}</span>
                        <span className="match-label">{open || matched ? card.label : 'Find me'}</span>
                      </button>
                    );
                  })}
                </div>
                <RoundFooter feedback={feedback} helper="Wake all 3 matching pairs to open the path." />
              </motion.section>
            )}

            {phase === 'playing' && currentRound?.type === 'food' && (
              <motion.section
                key={currentRound.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="round-panel"
              >
                <RoundHeader title={currentRound.title} instruction={currentRound.instruction} />

                <div className="food-grid">
                  {FOOD_CARDS.map((food) => {
                    const placed = foodPlacements[food.id];
                    const isSelected = selectedFoodId === food.id;
                    const isDone = Boolean(placed);
                    return (
                      <button
                        key={food.id}
                        className={`food-card garden-card ${isSelected ? 'is-selected' : ''} ${isDone ? `is-${placed}` : ''}`}
                        onClick={() => handleFoodSelect(food.id)}
                        disabled={isDone}
                      >
                        <span className="food-emoji">{food.emoji}</span>
                        <span className="food-label">{food.label}</span>
                        <span className="food-hint">{food.hint}</span>
                        {placed && <span className="food-status">{placed === 'more' ? 'More often' : 'Less often'}</span>}
                      </button>
                    );
                  })}
                </div>

                <div className="basket-row">
                  <button className="basket more-basket" onClick={() => handleFoodBucket('more')}>
                    <span>More often</span>
                    <small>Bright breakfast picks</small>
                  </button>
                  <button className="basket less-basket" onClick={() => handleFoodBucket('less')}>
                    <span>Less often</span>
                    <small>Sometimes treats</small>
                  </button>
                </div>

                <RoundFooter
                  feedback={feedback}
                  helper={`Fill the basket with bright choices. ${Object.keys(foodPlacements).length} of ${FOOD_CARDS.length} placed.`}
                />
              </motion.section>
            )}

            {phase === 'playing' && currentRound?.type === 'sequence' && (
              <motion.section
                key={currentRound.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="round-panel"
              >
                <RoundHeader title={currentRound.title} instruction={currentRound.instruction} />

                <div className="sequence-slots">
                  {SEQUENCE_ORDER.map((stepId, index) => {
                    const placedId = sequenceProgress[index];
                    const placedStep = SEQUENCE_CARDS.find((item) => item.id === placedId);
                    return (
                      <div key={stepId} className="sequence-slot garden-slot">
                        <span className="sequence-number">{index + 1}</span>
                        <span className="sequence-slot-label">
                          {placedStep ? `${placedStep.emoji} ${placedStep.label}` : 'Waiting'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="sequence-grid">
                  {SEQUENCE_CARDS.map((step) => {
                    const placed = sequenceProgress.includes(step.id);
                    return (
                      <button
                        key={step.id}
                        className={`sequence-card garden-card ${placed ? 'is-placed' : ''}`}
                        onClick={() => handleSequenceTap(step.id)}
                        disabled={placed}
                      >
                        <span className="sequence-emoji">{step.emoji}</span>
                        <span className="sequence-label">{step.label}</span>
                      </button>
                    );
                  })}
                </div>

                <RoundFooter feedback={feedback} helper="Lay out the morning in the calmest order." />
              </motion.section>
            )}

            {phase === 'roundComplete' && currentRound && (
              <motion.section
                key={`done-${currentRound.id}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="completion-panel"
              >
                <div className="completion-badge">
                  <CheckCircle2 size={42} />
                </div>
                <p className="game-kicker">A new piece unlocked</p>
                <h2 className="completion-title">{currentRound.title}</h2>
                <p className="completion-copy">{currentRound.summary}</p>
                <p className="completion-feedback">{feedback}</p>
                <div className="score-chip garden-chip">+{score} glow in the garden</div>

                <button className="start-button garden-button" onClick={goNext}>
                  Continue
                  <ArrowRight size={20} />
                </button>
              </motion.section>
            )}

            {phase === 'complete' && (
              <motion.section
                key="complete"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="completion-panel garden-finale"
              >
                <div className="completion-badge reward">
                  <Trophy size={42} />
                </div>
                <p className="game-kicker">Garden complete</p>
                <h2 className="completion-title">The whole morning is glowing.</h2>
                <p className="completion-copy">{finalMessage}</p>
                <div className="finale-tiles">
                  {GAME_THEME.rewards.map((reward) => (
                    <span key={reward} className="finale-tile">{reward}</span>
                  ))}
                </div>
                <div className="score-chip garden-chip">{score} glow collected today</div>
                <button className="start-button garden-button" onClick={playAgain}>
                  <RefreshCcw size={20} />
                  Grow another morning
                </button>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function RoundHeader({ title, instruction }: { title: string; instruction: string }) {
  return (
    <div className="round-header">
      <h2 className="round-title">{title}</h2>
      <p className="round-instruction">{instruction}</p>
    </div>
  );
}

function RoundFooter({ feedback, helper }: { feedback: string; helper: string }) {
  return (
    <div className="round-footer">
      <div className="feedback-pill">{feedback}</div>
      <p className="helper-copy">{helper}</p>
    </div>
  );
}

function StatPill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="stat-pill">
      {icon}
      <span>{label}</span>
    </div>
  );
}
