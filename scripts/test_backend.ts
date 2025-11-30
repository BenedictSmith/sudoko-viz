import { runBackendBenchmark } from '../src/api/client';
import { RAW_PUZZLES } from '../src/data/puzzles';
import { parsePuzzle } from '../src/utils/parser';

const testBackend = async () => {
    // Find "Against Brute Force" puzzle
    const puzzleObj = RAW_PUZZLES.find(p => p.name.includes("Against Brute Force"));
    if (!puzzleObj) {
        console.error("Puzzle not found");
        return;
    }
    const puzzle = parsePuzzle(puzzleObj.data);

    console.log("Testing Python DLX (expecting slow if fallback)...");
    try {
        const resPy = await runBackendBenchmark('python', 'DLX', puzzle);
        console.log("Python Result:", resPy);
    } catch (e) {
        console.error("Python Failed:", e);
    }

    console.log("\nTesting C++ DLX (expecting slow if fallback)...");
    try {
        const resCpp = await runBackendBenchmark('cpp', 'DLX', puzzle);
        console.log("C++ Result:", resCpp);
    } catch (e) {
        console.error("C++ Failed:", e);
    }
};

testBackend();
