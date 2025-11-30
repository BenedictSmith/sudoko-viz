import type { Grid, SolverStrategy, Step } from './types';

const isValid = (grid: Grid, index: number, value: number): boolean => {
    const row = Math.floor(index / 9);
    const col = index % 9;

    // Check row
    for (let i = 0; i < 9; i++) {
        if (grid[row * 9 + i] === value) return false;
    }

    // Check col
    for (let i = 0; i < 9; i++) {
        if (grid[i * 9 + col] === value) return false;
    }

    // Check box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (grid[(boxRow + i) * 9 + (boxCol + j)] === value) return false;
        }
    }

    return true;
};

export const NaiveSolver: SolverStrategy = {
    name: "Naive Backtracker",

    solve: function* (initialGrid: Grid) {
        const grid = [...initialGrid];

        function* backtrack(index: number, depth: number): Generator<Step, boolean, void> {
            if (index === 81) return true;

            if (grid[index] !== 0) {
                return yield* backtrack(index + 1, depth);
            }

            for (let num = 1; num <= 9; num++) {
                if (isValid(grid, index, num)) {
                    grid[index] = num;

                    yield {
                        grid: [...grid],
                        index,
                        value: num,
                        depth,
                        status: 'solving'
                    };

                    if (yield* backtrack(index + 1, depth + 1)) {
                        return true;
                    }

                    grid[index] = 0; // Backtrack
                    yield {
                        grid: [...grid],
                        index,
                        value: 0,
                        depth,
                        status: 'backtracking'
                    };
                }
            }

            return false;
        }

        const success = yield* backtrack(0, 0);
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

        const solve = (index: number): boolean => {
            if (index === 81) return true;
            if (grid[index] !== 0) return solve(index + 1);

            for (let num = 1; num <= 9; num++) {
                if (isValid(grid, index, num)) {
                    grid[index] = num;
                    if (solve(index + 1)) return true;
                    grid[index] = 0;
                }
            }
            return false;
        };

        return solve(0);
    }
};
