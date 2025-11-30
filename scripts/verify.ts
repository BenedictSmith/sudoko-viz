import { NaiveSolver } from '../src/algorithms/naive';
import { OptimizedSolver } from '../src/algorithms/optimized';
import { DLXSolver } from '../src/algorithms/dlx';
import { RAW_PUZZLES } from '../src/data/puzzles';
import { parsePuzzle } from '../src/utils/parser';

const runVerification = () => {
    console.log("Starting Verification...");

    const easyPuzzle = parsePuzzle(RAW_PUZZLES[0].data);
    const hardPuzzle = parsePuzzle(RAW_PUZZLES[1].data);

    const solvers = [NaiveSolver, OptimizedSolver, DLXSolver];

    let allPassed = true;

    solvers.forEach(solver => {
        console.log(`Testing ${solver.name}...`);

        const start = performance.now();
        const resultEasy = solver.solveFast([...easyPuzzle]);
        const timeEasy = performance.now() - start;

        if (resultEasy) {
            console.log(`  ✅ Easy Puzzle: Solved in ${timeEasy.toFixed(2)}ms`);
        } else {
            console.error(`  ❌ Easy Puzzle: FAILED`);
            allPassed = false;
        }

        const startHard = performance.now();
        const resultHard = solver.solveFast([...hardPuzzle]);
        const timeHard = performance.now() - startHard;

        if (resultHard) {
            console.log(`  ✅ Hard Puzzle: Solved in ${timeHard.toFixed(2)}ms`);
        } else {
            console.error(`  ❌ Hard Puzzle: FAILED`);
            allPassed = false;
        }
    });

    if (allPassed) {
        console.log("\n✨ All Solvers Verified Successfully!");
        process.exit(0);
    } else {
        console.error("\n💀 Some tests failed.");
        process.exit(1);
    }
};

runVerification();
