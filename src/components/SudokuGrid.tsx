import React from 'react';
import { useStore } from '../store/useGridStore';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { HeatmapOverlay } from './HeatmapOverlay';

export const SudokuGrid: React.FC = () => {
    const { grid, initialGrid } = useStore();

    return (
        <div className="relative p-1 bg-cyber-black border-2 border-cyber-neon/30 rounded-lg shadow-[0_0_20px_rgba(0,243,255,0.1)]">
            <HeatmapOverlay />
            <div className="grid grid-cols-9 gap-px bg-cyber-gray border-2 border-cyber-gray">
                {grid.map((value, index) => {
                    const isInitial = initialGrid[index] !== 0;
                    const row = Math.floor(index / 9);
                    const col = index % 9;

                    // Borders for 3x3 boxes
                    const borderRight = (col + 1) % 3 === 0 && col !== 8 ? 'border-r-2 border-r-cyber-neon/50' : '';
                    const borderBottom = (row + 1) % 3 === 0 && row !== 8 ? 'border-b-2 border-b-cyber-neon/50' : '';

                    return (
                        <motion.div
                            key={index}
                            initial={false}
                            animate={{
                                backgroundColor: value !== 0 ? (isInitial ? 'rgba(30, 30, 42, 1)' : 'rgba(18, 18, 26, 0.8)') : 'rgba(10, 10, 15, 1)',
                                color: isInitial ? '#00f3ff' : '#ff00ff',
                                scale: value !== 0 ? [1.1, 1] : 1,
                            }}
                            transition={{ duration: 0.1 }}
                            className={clsx(
                                "w-10 h-10 flex items-center justify-center text-xl font-mono relative z-10",
                                borderRight,
                                borderBottom
                            )}
                        >
                            {value !== 0 ? value : ''}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
