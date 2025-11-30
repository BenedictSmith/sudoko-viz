import { create } from 'zustand';
import type { Grid, Puzzle, Step, BenchmarkResult } from '../algorithms/types';
import { RAW_PUZZLES } from '../data/puzzles';
import { parsePuzzle } from '../utils/parser';

interface AppState {
    puzzles: Puzzle[];
    currentPuzzleIndex: number;
    grid: Grid;
    initialGrid: Grid;
    status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
    speed: number; // Delay in ms
    steps: Step[];
    historyIndex: number;
    writes: number[]; // Track writes per cell

    // Actions
    loadPuzzle: (index: number) => void;
    setGrid: (grid: Grid) => void;
    setStatus: (status: AppState['status']) => void;
    setSpeed: (speed: number) => void;
    addStep: (step: Step) => void;
    reset: () => void;
    timeTravel: (index: number) => void;
    highScores: (BenchmarkResult & { language: string, timestamp: number })[];
    addHighScore: (result: BenchmarkResult & { language: string, timestamp: number }) => void;
    clearHighScores: () => void;
}

export const useStore = create<AppState>((set, get) => ({
    puzzles: RAW_PUZZLES.map(p => ({ name: p.name, data: parsePuzzle(p.data) })),
    currentPuzzleIndex: 0,
    grid: new Array(81).fill(0),
    initialGrid: new Array(81).fill(0),
    status: 'idle',
    speed: 50,
    steps: [],
    historyIndex: -1,
    writes: new Array(81).fill(0),

    loadPuzzle: (index) => {
        const puzzle = get().puzzles[index];
        if (puzzle) {
            set({
                currentPuzzleIndex: index,
                grid: [...puzzle.data],
                initialGrid: [...puzzle.data],
                steps: [],
                historyIndex: -1,
                writes: new Array(81).fill(0),
                status: 'idle'
            });
        }
    },

    setGrid: (grid) => set({ grid }),
    setStatus: (status) => set({ status }),
    setSpeed: (speed) => set({ speed }),

    addStep: (step) => set((state) => {
        const newSteps = [...state.steps, step];
        const newWrites = [...state.writes];
        if (step.index >= 0) {
            newWrites[step.index]++;
        }
        return {
            steps: newSteps,
            historyIndex: newSteps.length - 1,
            grid: step.grid,
            writes: newWrites
        };
    }),

    reset: () => {
        const { initialGrid } = get();
        set({
            grid: [...initialGrid],
            steps: [],
            historyIndex: -1,
            writes: new Array(81).fill(0),
            status: 'idle'
        });
    },

    timeTravel: (index) => {
        const { steps, initialGrid } = get();
        if (index < 0) {
            set({ grid: [...initialGrid], historyIndex: -1 });
        } else if (index < steps.length) {
            set({ grid: steps[index].grid, historyIndex: index });
        }
    },

    highScores: JSON.parse(localStorage.getItem('sudoku_high_scores') || '[]'),

    addHighScore: (result) => set((state) => {
        const newScores = [result, ...state.highScores].slice(0, 100); // Keep last 100
        localStorage.setItem('sudoku_high_scores', JSON.stringify(newScores));
        return { highScores: newScores };
    }),

    clearHighScores: () => {
        localStorage.removeItem('sudoku_high_scores');
        set({ highScores: [] });
    }
}));
