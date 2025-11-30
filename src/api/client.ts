import type { BenchmarkResult } from '../algorithms/types';

const API_URL = 'http://localhost:3001';

export const runBackendBenchmark = async (
    language: 'python' | 'cpp',
    algorithm: string,
    puzzle: number[]
): Promise<BenchmarkResult> => {
    const start = performance.now();
    const response = await fetch(`${API_URL}/benchmark`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ language, algorithm, puzzle }),
    });

    if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
    }

    const result = await response.json();
    const end = performance.now();

    return {
        ...result,
        algorithm, // Ensure algorithm name is preserved
        puzzleName: 'Unknown', // Will be filled by caller
        totalTimeMs: end - start
    };
};
