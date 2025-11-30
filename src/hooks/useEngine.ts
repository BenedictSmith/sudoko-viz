import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useGridStore';
import { NaiveSolver } from '../algorithms/naive';
import { OptimizedSolver } from '../algorithms/optimized';
import { DLXSolver } from '../algorithms/dlx';
import type { Step } from '../algorithms/types';

const solvers = {
    'Naive': NaiveSolver,
    'Optimized': OptimizedSolver,
    'DLX': DLXSolver
};

export const useEngine = (algorithmName: string) => {
    const {
        status,
        speed,
        setStatus,
        addStep,
        reset,
        initialGrid
    } = useStore();

    const generatorRef = useRef<Generator<Step, boolean, void> | null>(null);
    const timerRef = useRef<number | null>(null);

    const initGenerator = useCallback(() => {
        const solver = solvers[algorithmName as keyof typeof solvers];
        if (solver) {
            generatorRef.current = solver.solve(initialGrid);
        }
    }, [algorithmName, initialGrid]);

    const step = useCallback(() => {
        if (!generatorRef.current) initGenerator();

        const result = generatorRef.current?.next();

        if (result && !result.done) {
            addStep(result.value);
        } else if (result && result.done) {
            setStatus(result.value ? 'completed' : 'failed');
            stop();
        }
    }, [addStep, setStatus, initGenerator]);

    const play = useCallback(() => {
        if (status === 'completed' || status === 'failed') return;
        setStatus('running');
    }, [setStatus, status]);

    const pause = useCallback(() => {
        setStatus('paused');
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, [setStatus]);

    const stop = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (status === 'running') {
            const loop = () => {
                step();
                timerRef.current = setTimeout(loop, speed);
            };
            loop();
        } else {
            stop();
        }
        return () => stop();
    }, [status, speed, step, stop]);

    // Reset generator when grid changes or reset is called
    useEffect(() => {
        if (status === 'idle') {
            generatorRef.current = null;
        }
    }, [status]);

    return { play, pause, step, reset };
};
