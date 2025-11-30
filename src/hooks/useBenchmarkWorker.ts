import { useState, useEffect, useRef, useCallback } from 'react';
import * as Comlink from 'comlink';
import type { WorkerApi } from '../workers/solver.worker';
import type { Grid, BenchmarkResult } from '../algorithms/types';

export const useBenchmarkWorker = () => {
    const workerRef = useRef<Worker | null>(null);
    const apiRef = useRef<Comlink.Remote<WorkerApi> | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    const initWorker = useCallback(() => {
        if (workerRef.current) return;

        const worker = new Worker(new URL('../workers/solver.worker.ts', import.meta.url), {
            type: 'module'
        });
        workerRef.current = worker;
        apiRef.current = Comlink.wrap<WorkerApi>(worker);
    }, []);

    const terminateWorker = useCallback(() => {
        if (workerRef.current) {
            workerRef.current.terminate();
            workerRef.current = null;
            apiRef.current = null;
        }
    }, []);

    useEffect(() => {
        initWorker();
        return () => terminateWorker();
    }, [initWorker, terminateWorker]);

    const runBenchmark = async (
        puzzleName: string,
        grid: Grid,
        algorithmName: string,
        timeoutMs: number = 5000
    ): Promise<BenchmarkResult> => {
        setIsWorking(true);

        // Re-init worker if it was terminated (e.g. by previous timeout)
        if (!workerRef.current) initWorker();

        if (!apiRef.current) throw new Error("Worker API not ready");

        try {
            // Create a promise that rejects after timeout
            const timeoutPromise = new Promise<BenchmarkResult>((_, reject) => {
                setTimeout(() => reject(new Error("TIMEOUT")), timeoutMs);
            });

            // Race the worker against the timeout
            const result = await Promise.race([
                apiRef.current.runBenchmark(puzzleName, grid, algorithmName, timeoutMs),
                timeoutPromise
            ]);

            setIsWorking(false);
            return result;
        } catch (error: any) {
            if (error.message === "TIMEOUT") {
                console.warn("Benchmark timed out, terminating worker...");
                terminateWorker(); // Hard kill the stuck worker
                setIsWorking(false);
                return {
                    puzzleName,
                    algorithm: algorithmName,
                    timeMs: timeoutMs,
                    steps: 0,
                    success: false
                };
            }
            setIsWorking(false);
            throw error;
        }
    };

    return { runBenchmark, isWorking };
};
