export type Grid = number[];

export interface Puzzle {
    name: string;
    data: Grid;
}

export interface Step {
    grid: Grid;
    index: number; // Cell index being modified
    value: number; // Value being tried
    depth: number; // Recursion depth
    status: 'solving' | 'solved' | 'failed' | 'backtracking';
}

export interface SolverStrategy {
    name: string;
    solve: (grid: Grid, onStep?: (step: Step) => void) => Generator<Step, boolean, void>;
    solveFast: (grid: Grid) => boolean; // For benchmarking
}

export interface BenchmarkResult {
    puzzleName: string;
    algorithm: string;
    timeMs: number;
    totalTimeMs?: number; // End-to-end time including overhead
    steps: number;
    success: boolean;
}
