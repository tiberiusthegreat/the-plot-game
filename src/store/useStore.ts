import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  RoutineStep, 
  PersonProfile, 
  CaregiverProfile, 
  SessionResult 
} from '../types';

interface AppState {
  view: 'mom' | 'caregiver';
  setView: (view: 'mom' | 'caregiver') => void;
  
  // Profile Data
  person: PersonProfile;
  caregiver: CaregiverProfile;
  updatePerson: (data: Partial<PersonProfile>) => void;
  
  // Routine Engine
  routine: RoutineStep[];
  currentStepIndex: number;
  isRoutineRunning: boolean;
  completedStepIds: string[];
  routineStartedAt: string | null;
  sessionResults: SessionResult[];

  startRoutine: () => void;
  startRoutineAt: (stepIndex: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  markCurrentStepComplete: () => void;
  completeRoutine: (mood?: SessionResult['mood']) => void;
  resetRoutine: () => void;
  updateRoutine: (newRoutine: RoutineStep[]) => void;
  
  addCaregiverNote: (note: string) => void;
}

const DEFAULT_PERSON: PersonProfile = {
  name: 'Bernice',
  preferredLanguage: 'English',
  hearingSupport: false,
  visionSupport: true,
  favoriteMusic: 'Classical',
  orientationPeople: [
    { name: 'Sarah', relation: 'Daughter', photoUrl: 'https://picsum.photos/seed/sarah/200' },
    { name: 'David', relation: 'Grandson', photoUrl: 'https://picsum.photos/seed/david/200' }
  ]
};

const DEFAULT_ROUTINE: RoutineStep[] = [
  {
    id: 'welcome',
    type: 'orientation',
    title: 'Get Oriented',
    description: 'Pick the morning card that feels right and settle into the day.',
    evidence: 'strong',
    content: { 
      greeting: "Good morning",
      showWeather: true,
      showDay: true
    }
  },
  {
    id: 'stretch',
    type: 'movement',
    title: 'Move Gently',
    description: 'Complete each small movement one by one.',
    evidence: 'strong',
    content: {
      exercises: ['Guided arm stretches', 'Chair-based leg lifts', 'Deep breathing']
    }
  },
  {
    id: 'meds',
    type: 'sensory',
    title: 'Morning Support',
    description: 'Tap each morning essential as you check it.',
    evidence: 'strong',
    content: {
      checks: ['Glasses', 'Hearing Aids', 'Water or breakfast']
    }
  },
  {
    id: 'memory-game',
    type: 'engagement',
    title: 'Easy Match Game',
    description: 'Match the same shapes. This should feel simple, not stressful.',
    evidence: 'promising',
    content: {
      type: 'shape-match',
      prompt: 'Find the matching pair.'
    }
  },
  {
    id: 'wrap-up',
    type: 'close',
    title: 'Calm Finish',
    description: 'Three slow breaths to end the session.',
    evidence: 'supportive_only',
    content: {
      meditation: 'three breaths',
      summary: 'You are ready for a wonderful day.'
    }
  }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'mom',
      setView: (view) => set({ view }),
      
      person: DEFAULT_PERSON,
      caregiver: { name: 'Sarah', email: 'sarah@example.com' },
      updatePerson: (data) => set((state) => ({ person: { ...state.person, ...data } })),
      
      routine: DEFAULT_ROUTINE,
  currentStepIndex: 0,
  isRoutineRunning: false,
  completedStepIds: [],
  routineStartedAt: null,
  sessionResults: [],

      startRoutine: () => set({
        isRoutineRunning: true,
        currentStepIndex: 0,
        routineStartedAt: new Date().toISOString(),
        completedStepIds: []
      }),

      startRoutineAt: (stepIndex) => set({
        isRoutineRunning: true,
        currentStepIndex: stepIndex,
        routineStartedAt: new Date().toISOString(),
        completedStepIds: []
      }),
      
      nextStep: () => set((state) => ({
        currentStepIndex: Math.min(state.currentStepIndex + 1, state.routine.length - 1)
      })),

      prevStep: () => set((state) => ({
        currentStepIndex: Math.max(state.currentStepIndex - 1, 0)
      })),

      markCurrentStepComplete: () => set((state) => {
        const currentStep = state.routine[state.currentStepIndex];
        if (!currentStep) {
          return {};
        }
        if (state.completedStepIds.includes(currentStep.id)) {
          return {};
        }
        return {
          completedStepIds: [...state.completedStepIds, currentStep.id]
        };
      }),

      completeRoutine: (mood) => set((state) => {
        const startedAt = state.routineStartedAt ?? new Date().toISOString();
        const endedAt = new Date().toISOString();
        const newResult: SessionResult = {
          date: new Date().toISOString().split('T')[0],
          startTime: new Date(startedAt).toLocaleTimeString(),
          endTime: new Date(endedAt).toLocaleTimeString(),
          completedSteps: state.completedStepIds.length ? state.completedStepIds : state.routine.map(s => s.id),
          skippedSteps: state.routine
            .map((step) => step.id)
            .filter((stepId) => !state.completedStepIds.includes(stepId)),
          mood
        };
        return {
          isRoutineRunning: false,
          currentStepIndex: 0,
          completedStepIds: [],
          routineStartedAt: null,
          sessionResults: [newResult, ...state.sessionResults]
        };
      }),

      resetRoutine: () => set({ 
        isRoutineRunning: false, 
        currentStepIndex: 0,
        completedStepIds: [],
        routineStartedAt: null
      }),

      updateRoutine: (newRoutine) => set({ routine: newRoutine }),
      
      addCaregiverNote: (note) => set((state) => {
        const results = [...state.sessionResults];
        if (results.length > 0) {
          results[0].notes = note;
        }
        return { sessionResults: results };
      })
    }),
    {
      name: 'morning-compass-storage',
    }
  )
);
