import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useGameStore } from './store/useGameStore';
import { usePlayerStore } from './store/usePlayerStore';
import type { GameState, GardenScene, Puzzle, TheNeighbourPuzzle } from './types/game';
import { MorningGreeting } from './screens/MorningGreeting';
import { NightTransition } from './screens/NightTransition';
import { PuzzleIntro } from './screens/PuzzleIntro';
import { SessionComplete } from './screens/SessionComplete';
import { StudyGarden } from './screens/StudyGarden';
import { SomethingMoved } from './puzzles/SomethingMoved';
import { WhoVisited } from './puzzles/WhoVisited';
import { ThePath } from './puzzles/ThePath';
import { OddVisitor } from './puzzles/OddVisitor';
import { ShadowMatch } from './puzzles/ShadowMatch';
import { YesterdaysHarvest } from './puzzles/YesterdaysHarvest';
import { TheNewRule } from './puzzles/TheNewRule';
import { CountTheFlock } from './puzzles/CountTheFlock';
import { TheRecipe } from './puzzles/TheRecipe';
import { TheBeesRoute } from './puzzles/TheBeesRoute';
import { TheNeighbourPuzzleScreen } from './puzzles/TheNeighbour';
import { GardenCanvas } from './components/GardenCanvas';

function currentSceneLabel(state: GameState | 'IDLE') {
  switch (state) {
    case 'MORNING_GREETING':
      return 'Morning Welcome';
    case 'STUDY_GARDEN':
      return 'Study your garden';
    case 'NIGHT_TRANSITION':
      return 'Night Shift';
    case 'PUZZLE_INTRO':
      return 'Ready to play';
    case 'PUZZLE_ACTIVE':
      return 'Puzzle time';
    case 'PUZZLE_RESULT':
      return 'Try again';
    case 'SESSION_COMPLETE':
      return 'Garden grows';
    default:
      return 'Morning Plot';
  }
}

function SessionNotReady() {
  return (
    <section className="screen-shell story-shell">
      <div className="story-shell__header">
        <p className="season-pill">Today&apos;s garden is resting</p>
        <h2 className="screen-title">The Plot is quietly blooming</h2>
      </div>
      <p className="helper-text">You&apos;ve already completed today&apos;s garden visit.</p>
      <p className="status-text">Come back tomorrow for a fresh set of puzzle paths, visitors, and small surprises.</p>
    </section>
  );
}

function ActivePuzzleError() {
  return (
    <section className="screen-shell">
      <h2 className="screen-title">That round is ready</h2>
      <p className="helper-text">We are setting this puzzle up again.</p>
    </section>
  );
}

function App() {
  const {
    gameState,
    sessionPlan,
    activePuzzle,
    neighbourPuzzle,
    neighbourStartSeen,
    neighbourRecallStep,
    puzzleResultMessage,
    puzzleResultSolved,
    completedReward,
    initSession,
    beginStudy,
    beginPuzzleActive,
    beginPuzzleIntro,
    beginNightTransition,
    markNeighbourSeen,
    submitPuzzle,
    submitNeighbourAnswer,
    advanceAfterResult,
    continueAfterComplete,
  } = useGameStore();
  const playerGarden = usePlayerStore((state) => state.playerGarden);
  const hasSessionAvailable = usePlayerStore((state) => state.hasSessionAvailable());

  useEffect(() => {
    usePlayerStore.getState().load();
  }, []);

  if (gameState === 'IDLE') {
    if (!hasSessionAvailable) {
      return <SessionNotReady />;
    }
    const previewScene = gardenPreviewScene(playerGarden);
    return (
      <section className="app-shell">
        <div className="screen-shell story-shell start-shell">
          <div className="story-shell__header">
            <p className="season-pill">{playerGarden.currentSeason} garden morning</p>
            <h1 className="screen-title">The Plot</h1>
            <p className="story-lede">
              A five-minute garden puzzle ritual built to feel warm, beautiful, and gently challenging.
            </p>
          </div>
          <GardenCanvas scene={previewScene} className="hero-garden" />
          <div className="story-grid">
            <div className="story-card">
              <strong>Today&apos;s walk</strong>
              <span>Study the garden, solve four changing puzzles, and help your plot grow.</span>
            </div>
            <div className="story-card">
              <strong>How it should feel</strong>
              <span>Like tending a favorite place, not taking a test.</span>
            </div>
          </div>
          <button className="start-btn" onClick={initSession}>
            Start Today&apos;s Plot
          </button>
        </div>
      </section>
    );
  }

  if (!sessionPlan || !activePuzzle) {
    return <SessionNotReady />;
  }

  return (
    <main className="app-shell">
      <p className="scene-label">{currentSceneLabel(gameState)}</p>
      <AnimatePresence mode="wait">
        {gameState === 'MORNING_GREETING' && (
          <motion.div key="greet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <MorningGreeting onContinue={beginStudy} />
          </motion.div>
        )}

        {gameState === 'STUDY_GARDEN' && (
          <motion.div key="study" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <StudyGarden
              scene={sessionPlan.studyScene}
              neighbour={neighbourPuzzle}
              neighbourSeen={neighbourStartSeen}
              onNeighbourSeen={() => {
                markNeighbourSeen();
                beginNightTransition();
              }}
              onStart={() => beginNightTransition()}
            />
          </motion.div>
        )}

        {gameState === 'NIGHT_TRANSITION' && (
          <motion.div key="night" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <NightTransition onDone={beginPuzzleIntro} />
          </motion.div>
        )}

        {gameState === 'PUZZLE_INTRO' && activePuzzle && (
          <motion.div key="intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <PuzzleIntro puzzle={activePuzzle} />
            <button className="start-btn" onClick={beginPuzzleActive}>
              Tap to begin
            </button>
          </motion.div>
        )}

        {gameState === 'PUZZLE_ACTIVE' && (
          <motion.div key={`active-${activePuzzle.type}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderPuzzle(activePuzzle, submitPuzzle, neighbourPuzzle, neighbourRecallStep, submitNeighbourAnswer)}
          </motion.div>
        )}

        {gameState === 'PUZZLE_RESULT' && (
          <motion.div key={`result-${activePuzzle.type}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <section className="screen-shell story-shell">
              <p className="season-pill">{puzzleResultSolved ? 'A little spark' : 'Try a new angle'}</p>
              <h2 className="screen-title">{puzzleResultSolved ? 'That clicked beautifully' : 'Stay with the pattern'}</h2>
              <p className="helper-text">{puzzleResultMessage}</p>
              <p className="status-text">{puzzleResultSolved ? 'The next garden puzzle is ready.' : 'Take another calm pass at the same round.'}</p>
              <button className="start-btn" onClick={advanceAfterResult}>
                {puzzleResultSolved ? 'Into the next round' : 'Try again'}
              </button>
            </section>
          </motion.div>
        )}

        {gameState === 'SESSION_COMPLETE' && completedReward && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SessionComplete
              day={completedReward.day}
              reward={completedReward.rewardObject}
              onClose={continueAfterComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function gardenPreviewScene(playerGarden: ReturnType<typeof usePlayerStore.getState>['playerGarden']): GardenScene {
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return {
    objects: playerGarden.gardenLayout,
    season: playerGarden.currentSeason,
    timeOfDay,
    weatherOverlay: 'sunny',
  };
}

function renderPuzzle(
  puzzle: Puzzle | null,
  onSubmit: (answer: unknown) => void,
  neighbourPuzzle: TheNeighbourPuzzle | null,
  neighbourRecallStep: number,
  onNeighbour: (answer: string) => void,
) {
  switch (puzzle?.type) {
    case 'SOMETHING_MOVED':
      return <SomethingMoved puzzle={puzzle} onSubmit={onSubmit} />;
    case 'WHO_VISITED':
      return <WhoVisited puzzle={puzzle} onSubmit={onSubmit} />;
    case 'THE_PATH':
      return <ThePath puzzle={puzzle} onSubmit={onSubmit} />;
    case 'ODD_VISITOR':
      return <OddVisitor puzzle={puzzle} onSubmit={onSubmit} />;
    case 'SHADOW_MATCH':
      return <ShadowMatch puzzle={puzzle} onSubmit={onSubmit} />;
    case 'YESTERDAYS_HARVEST':
      return <YesterdaysHarvest puzzle={puzzle} onSubmit={onSubmit} />;
    case 'THE_NEW_RULE':
      return <TheNewRule puzzle={puzzle} onSubmit={onSubmit} />;
    case 'COUNT_THE_FLOCK':
      return <CountTheFlock puzzle={puzzle} onSubmit={onSubmit} />;
    case 'THE_RECIPE':
      return <TheRecipe puzzle={puzzle} onSubmit={onSubmit} />;
    case 'THE_BEES_ROUTE':
      return <TheBeesRoute puzzle={puzzle} onSubmit={onSubmit} />;
    case 'THE_NEIGHBOUR':
      return neighbourPuzzle ? (
        <TheNeighbourPuzzleScreen
          puzzle={neighbourPuzzle}
          stepIndex={neighbourRecallStep}
          onAnswer={onNeighbour}
        />
      ) : (
        <ActivePuzzleError />
      );
    default:
      return <ActivePuzzleError />;
  }
}

export default App;
