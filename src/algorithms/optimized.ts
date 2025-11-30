import type { Grid, SolverStrategy, Step } from './types';

const getCandidates = (grid: Grid, index: number): number[] => {
    const candidates: number[] = [];
    const row = Math.floor(index / 9);
    const col = index % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let num = 1; num <= 9; num++) {
        let valid = true;

        // Check row
        for (let i = 0; i < 9; i++) {
            if (grid[row * 9 + i] === num) { valid = false; break; }
        }
        if (!valid) continue;

        // Check col
        for (let i = 0; i < 9; i++) {
            if (grid[i * 9 + col] === num) { valid = false; break; }
        }
        if (!valid) continue;

        // Check box
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[(boxRow + i) * 9 + (boxCol + j)] === num) { valid = false; break; }
            }
        }
        if (valid) candidates.push(num);
    }
    return candidates;
};

// MRV: Minimum Remaining Values
const getBestCell = (grid: Grid): number => {
    let minCandidates = 10;
    let bestIndex = -1;

    for (let i = 0; i < 81; i++) {
        if (grid[i] === 0) {
            const count = getCandidates(grid, i).length;
            if (count === 0) return -2; // Dead end
            if (count < minCandidates) {
                minCandidates = count;
                bestIndex = i;
                if (minCandidates === 1) break; // Optimization: can't do better than 1
            }
        }
    }
    return bestIndex;
};

export const OptimizedSolver: SolverStrategy = {
    name: "Optimized Backtracker (MRV)",

    solve: function* (initialGrid: Grid) {
        const grid = [...initialGrid];

        function* backtrack(depth: number): Generator<Step, boolean, void> {
            const index = getBestCell(grid);

            if (index === -1) return true; // Solved
            if (index === -2) return false; // Dead end

            const candidates = getCandidates(grid, index);

            // LCV could sort candidates here, but for Sudoku MRV is dominant.
            // We'll just iterate through candidates.

            for (const num of candidates) {
                grid[index] = num;

                yield {
                    grid: [...grid],
                    index,
                    value: num,
                    depth,
                    status: 'solving'
                };

                if (yield* backtrack(depth + 1)) {
                    return true;
                }

                grid[index] = 0;
                yield {
                    grid: [...grid],
                    index,
                    value: 0,
                    depth,
                    status: 'backtracking'
                };
            }

            return false;
        }

        const success = yield* backtrack(0);
        if (success) {
            yield {
                grid: [...grid],
                index: -1,
                value: 0,
                depth: 0,
                status: 'solved'
            };
        } else {
            yield {
                grid: [...grid],
                index: -1,
                value: 0,
                depth: 0,
                status: 'failed'
            };
        }
        return success;
    },

    solveFast: (initialGrid: Grid): boolean => {
        const grid = [...initialGrid];

        const solve = (): boolean => {
            const index = getBestCell(grid);
            if (index === -1) return true;
            if (index === -2) return false;

            const candidates = getCandidates(grid, index);
            for (const num of candidates) {
                grid[index] = num;
                if (solve()) return true;
                grid[index] = 0;
            }
            return false;
        };

        return solve();
    }
};
