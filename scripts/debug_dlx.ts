import { DLXSolver } from '../src/algorithms/dlx';
import { RAW_PUZZLES } from '../src/data/puzzles';
import { parsePuzzle } from '../src/utils/parser';

const debugDLX = () => {
    // Find "Against Brute Force" puzzle
    const puzzleObj = RAW_PUZZLES.find(p => p.name.includes("Against Brute Force"));
    if (!puzzleObj) {
        console.error("Puzzle not found");
        return;
    }

    const puzzleData = parsePuzzle(puzzleObj.data);

    console.log("Puzzle loaded. Testing DLX...");

    // 1. Test Generator (simulate UI)
    console.log("--- Generator Test ---");
    const genStart = performance.now();
    const generator = DLXSolver.solve(puzzleData);
    let steps = 0;
    let result = generator.next();
    while (!result.done) {
        steps++;
        result = generator.next();
    }
    const genEnd = performance.now();
    console.log(`Generator finished in ${steps} steps.`);
    console.log(`Generator Time: ${(genEnd - genStart).toFixed(2)}ms`);
    console.log(`Result: ${result.value ? 'Success' : 'Failure'}`);

    // 2. Test solveFast (Benchmark)
    console.log("\n--- solveFast Test ---");
    const fastStart = performance.now();
    const success = DLXSolver.solveFast(puzzleData);
    const fastEnd = performance.now();
    console.log(`solveFast Time: ${(fastEnd - fastStart).toFixed(2)}ms`);
    console.log(`Result: ${success ? 'Success' : 'Failure'}`);
};

debugDLX();
