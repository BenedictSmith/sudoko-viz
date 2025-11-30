import React from 'react';
import { useStore } from '../store/useGridStore';
import clsx from 'clsx';

interface ControlsProps {
    onPlay: () => void;
    onPause: () => void;
    onReset: () => void;
    onTimeTravel: (val: number) => void;
}

export const Controls: React.FC<ControlsProps> = ({ onPlay, onPause, onReset, onTimeTravel }) => {
    const { status, speed, setSpeed, steps, historyIndex } = useStore();

    return (
        <div className="flex flex-col gap-4 p-4 bg-cyber-black border border-cyber-gray rounded-lg">
            <div className="flex items-center justify-between">
                <div className="flex gap-2">
                    <button
                        onClick={status === 'running' ? onPause : onPlay}
                        className={clsx(
                            "px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-all border rounded",
                            status === 'running'
                                ? "border-cyber-red text-cyber-red hover:bg-cyber-red/10"
                                : "border-cyber-green text-cyber-green hover:bg-cyber-green/10"
                        )}
                    >
                        {status === 'running' ? 'Pause' : 'Play'}
                    </button>
                    <button
                        onClick={onReset}
                        className="px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-all border rounded border-cyber-neon text-cyber-neon hover:bg-cyber-neon/10"
                    >
                        Reset
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-cyber-neon">SPEED</span>
                    <input
                        type="range"
                        min="1"
                        max="200"
                        value={201 - speed} // Invert so right is faster
                        onChange={(e) => setSpeed(201 - parseInt(e.target.value))}
                        className="w-32 h-2 bg-cyber-gray rounded-lg appearance-none cursor-pointer accent-cyber-neon"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-mono text-cyber-purple">
                    <span>TIME TRAVEL</span>
                    <span>{historyIndex + 1} / {steps.length}</span>
                </div>
                <input
                    type="range"
                    min="-1"
                    max={steps.length - 1}
                    value={historyIndex}
                    onChange={(e) => onTimeTravel(parseInt(e.target.value))}
                    disabled={status === 'running'}
                    className="w-full h-2 bg-cyber-gray rounded-lg appearance-none cursor-pointer accent-cyber-purple disabled:opacity-50"
                />
            </div>
        </div>
    );
};
