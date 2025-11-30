import type { Grid, SolverStrategy, Step } from './types';

// Dancing Links Node
class Node {
    left: Node;
    right: Node;
    up: Node;
    down: Node;
    column: Column | null;
    rowIndex: number; // To map back to Sudoku move (r, c, v)

    constructor(column: Column | null = null, rowIndex: number = -1) {
        this.left = this;
        this.right = this;
        this.up = this;
        this.down = this;
        this.column = column;
        this.rowIndex = rowIndex;
    }
}

class Column extends Node {
    size: number;
    name: string;

    constructor(name: string) {
        super(null);
        this.size = 0;
        this.name = name;
        this.column = this;
    }

    cover() {
        this.right.left = this.left;
        this.left.right = this.right;

        for (let i = this.down; i !== this; i = i.down) {
            for (let j = i.right; j !== i; j = j.right) {
                j.down.up = j.up;
                j.up.down = j.down;
                if (j.column) j.column.size--;
            }
        }
    }

    uncover() {
        for (let i = this.up; i !== this; i = i.up) {
            for (let j = i.left; j !== i; j = j.left) {
                if (j.column) j.column.size++;
                j.down.up = j;
                j.up.down = j;
            }
        }
        this.right.left = this;
        this.left.right = this;
    }
}

class DLX {
    header: Column;
    columns: Column[];
    nodes: Node[];
    solution: number[]; // Array of rowIndexes
    initialGrid: Grid;

    constructor() {
        this.header = new Column("header");
        this.columns = [];
        this.nodes = [];
        this.solution = [];
        this.initialGrid = [];
    }

    // Create the 324 columns for Sudoku constraints
    buildMatrix(grid: Grid) {
        this.initialGrid = [...grid];
        // 1. Create Columns
        // 0-80: Cell constraints (one number per cell)
        // 81-161: Row constraints (number k in row r)
        // 162-242: Col constraints (number k in col c)
        // 243-323: Box constraints (number k in box b)

        for (let i = 0; i < 324; i++) {
            const col = new Column(i.toString());
            col.left = this.header.left;
            col.right = this.header;
            this.header.left.right = col;
            this.header.left = col;
            this.columns.push(col);
        }

        // 2. Add Rows (Candidates)
        // Each candidate (r, c, v) satisfies 4 constraints
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const idx = r * 9 + c;
                const val = grid[idx];

                // If cell is pre-filled, only add that value. Else add 1-9.
                const start = val === 0 ? 1 : val;
                const end = val === 0 ? 9 : val;

                for (let v = start; v <= end; v++) {
                    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);

                    // Constraint Indices
                    const c1 = idx; // Cell (r,c)
                    const c2 = 81 + r * 9 + (v - 1); // Row r has val v
                    const c3 = 162 + c * 9 + (v - 1); // Col c has val v
                    const c4 = 243 + b * 9 + (v - 1); // Box b has val v

                    this.addRow(r, c, v, [c1, c2, c3, c4]);
                }
            }
        }
    }

    addRow(r: number, c: number, v: number, constraintIndices: number[]) {
        const rowIndex = (r * 9 + c) * 10 + v; // Encode move: index * 10 + val
        let firstNode: Node | null = null;

        for (const idx of constraintIndices) {
            const col = this.columns[idx];
            const node = new Node(col, rowIndex);

            // Vertical Link
            node.down = col;
            node.up = col.up;
            col.up.down = node;
            col.up = node;
            col.size++;

            // Horizontal Link
            if (firstNode) {
                node.left = firstNode.left;
                node.right = firstNode;
                firstNode.left.right = node;
                firstNode.left = node;
            } else {
                firstNode = node;
            }
        }
    }

    *search(depth: number): Generator<Step, boolean, void> {
        if (this.header.right === this.header) {
            return true; // Solved
        }

        // Choose column with min size (MRV heuristic built-in to DLX)
        let minCol = this.header.right as Column;
        for (let c = minCol.right; c !== this.header; c = c.right) {
            if ((c as Column).size < minCol.size) minCol = c as Column;
        }

        minCol.cover();

        for (let r = minCol.down; r !== minCol; r = r.down) {
            this.solution.push(r.rowIndex);

            for (let j = r.right; j !== r; j = j.right) {
                if (j.column) j.column.cover();
            }

            // Decode move for visualization
            const encoded = r.rowIndex;
            const val = encoded % 10;
            const idx = Math.floor(encoded / 10);

            // Reconstruct grid for visualization
            const currentGrid = [...this.initialGrid];
            for (const code of this.solution) {
                const v = code % 10;
                const i = Math.floor(code / 10);
                currentGrid[i] = v;
            }

            yield {
                grid: currentGrid,
                index: idx,
                value: val,
                depth,
                status: 'solving'
            };

            if (yield* this.search(depth + 1)) return true;

            // Backtrack
            this.solution.pop();
            for (let j = r.left; j !== r; j = j.left) {
                if (j.column) j.column.uncover();
            }

            // Reconstruct grid for backtrack step (remove the value)
            const backtrackGrid = [...this.initialGrid];
            for (const code of this.solution) {
                const v = code % 10;
                const i = Math.floor(code / 10);
                backtrackGrid[i] = v;
            }

            yield {
                grid: backtrackGrid,
                index: idx,
                value: 0,
                depth,
                status: 'backtracking'
            };
        }

        minCol.uncover();
        return false;
    }

    solveFast(): boolean {
        if (this.header.right === this.header) return true;

        let minCol = this.header.right as Column;
        for (let c = minCol.right; c !== this.header; c = c.right) {
            if ((c as Column).size < minCol.size) minCol = c as Column;
        }

        minCol.cover();

        for (let r = minCol.down; r !== minCol; r = r.down) {
            for (let j = r.right; j !== r; j = j.right) {
                if (j.column) j.column.cover();
            }

            if (this.solveFast()) return true;

            for (let j = r.left; j !== r; j = j.left) {
                if (j.column) j.column.uncover();
            }
        }

        minCol.uncover();
        return false;
    }
}

export const DLXSolver: SolverStrategy = {
    name: "Algorithm X (DLX)",

    solve: function* (initialGrid: Grid) {
        const dlx = new DLX();
        dlx.buildMatrix(initialGrid);

        // We need to yield the initial state first? 
        // Actually DLX modifies the matrix structure. 
        // The recursive search yields steps.

        const success = yield* dlx.search(0);

        if (success) {
            // Reconstruct final grid from solution
            const finalGrid = [...initialGrid];
            for (const code of dlx.solution) {
                const val = code % 10;
                const idx = Math.floor(code / 10);
                finalGrid[idx] = val;
            }

            yield {
                grid: finalGrid,
                index: -1,
                value: 0,
                depth: 0,
                status: 'solved'
            }
        } else {
            yield {
                grid: [...initialGrid],
                index: -1,
                value: 0,
                depth: 0,
                status: 'failed'
            }
        }

        return success;
    },

    solveFast: (initialGrid: Grid): boolean => {
        const dlx = new DLX();
        dlx.buildMatrix(initialGrid);
        return dlx.solveFast();
    }
};
