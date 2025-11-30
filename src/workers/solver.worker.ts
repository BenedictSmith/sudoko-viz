import * as Comlink from 'comlink';
import { NaiveSolver } from '../algorithms/naive';
import { OptimizedSolver } from '../algorithms/optimized';
import { DLXSolver } from '../algorithms/dlx';
import type { Grid, BenchmarkResult } from '../algorithms/types';

const solvers = {
    'Naive': NaiveSolver,
    'Optimized': OptimizedSolver,
    'DLX': DLXSolver
};

const api = {
    runBenchmark(puzzleName: string, grid: Grid, algorithmName: string, _timeoutMs: number = 5000): BenchmarkResult {
        const solver = solvers[algorithmName as keyof typeof solvers];
        if (!solver) throw new Error(`Unknown algorithm: ${algorithmName}`);

        const start = performance.now();

        let success = false;
        try {
            success = solver.solveFast(grid);
        } catch (e) {
            console.error(e);
            success = false;
        }

        const end = performance.now();

        return {
            puzzleName,
            algorithm: algorithmName,
            timeMs: end - start,
            steps: 0,
            success
        };
    }
};

Comlink.expose(api);
export type WorkerApi = typeof api;
