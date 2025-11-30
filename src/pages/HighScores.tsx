import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useGridStore';
import { Trophy, Code, Cpu, ArrowUpDown, ArrowUp, ArrowDown, Filter, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

type SortField = 'timestamp' | 'puzzleName' | 'algorithm' | 'language' | 'timeMs' | 'totalTimeMs';
type SortDirection = 'asc' | 'desc';

export const HighScores: React.FC = () => {
    const { highScores } = useStore();

    const [sortConfig, setSortConfig] = useState<{ field: SortField; direction: SortDirection }>({
        field: 'timestamp',
        direction: 'desc'
    });

    const [filters, setFilters] = useState({
        puzzle: 'All',
        algorithm: 'All',
        language: 'All'
    });

    const handleSort = (field: SortField) => {
        setSortConfig(current => ({
            field,
            direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const filteredAndSortedScores = useMemo(() => {
        let result = [...highScores];

        // Filter
        if (filters.puzzle !== 'All') {
            result = result.filter(s => s.puzzleName === filters.puzzle);
        }
        if (filters.algorithm !== 'All') {
            result = result.filter(s => s.algorithm === filters.algorithm);
        }
        if (filters.language !== 'All') {
            result = result.filter(s => s.language === filters.language);
        }

        // Sort
        result.sort((a, b) => {
            const aValue = a[sortConfig.field] ?? 0;
            const bValue = b[sortConfig.field] ?? 0;

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [highScores, sortConfig, filters]);

    // Extract unique values for filters
    const uniquePuzzles = Array.from(new Set(highScores.map(s => s.puzzleName))).sort();
    const uniqueAlgorithms = Array.from(new Set(highScores.map(s => s.algorithm))).sort();
    const uniqueLanguages = Array.from(new Set(highScores.map(s => s.language))).sort();

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortConfig.field !== field) return <ArrowUpDown className="w-4 h-4 opacity-20" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="w-4 h-4 text-cyber-neon" /> : <ArrowDown className="w-4 h-4 text-cyber-neon" />;
    };

    return (
        <div className="min-h-screen bg-cyber-black text-white p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-4xl font-bold font-mono text-cyber-neon flex items-center gap-3">
                        <Trophy className="w-10 h-10 text-cyber-pink" />
                        HIGH SCORES
                    </h1>
                    <div className="flex gap-4">
                        <button
                            onClick={useStore.getState().clearHighScores}
                            className="px-4 py-2 border border-cyber-red text-cyber-red rounded hover:bg-cyber-red/10 transition-colors font-mono uppercase text-sm flex items-center gap-2"
                        >
                            <Trash2 className="w-4 h-4" /> Clear History
                        </button>
                        <Link to="/" className="px-4 py-2 border border-cyber-neon text-cyber-neon rounded hover:bg-cyber-neon/10 transition-colors font-mono">
                            BACK TO DASHBOARD
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-cyber-dark border border-cyber-gray rounded-xl p-4 mb-6 flex flex-wrap gap-4 items-center">
                    <div className="flex items-center gap-2 text-cyber-purple font-mono uppercase text-sm">
                        <Filter className="w-4 h-4" /> Filters
                    </div>

                    <select
                        value={filters.puzzle}
                        onChange={(e) => setFilters(prev => ({ ...prev, puzzle: e.target.value }))}
                        className="bg-cyber-black border border-cyber-gray rounded px-3 py-1 text-sm font-mono focus:border-cyber-neon outline-none"
                    >
                        <option value="All">All Puzzles</option>
                        {uniquePuzzles.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>

                    <select
                        value={filters.algorithm}
                        onChange={(e) => setFilters(prev => ({ ...prev, algorithm: e.target.value }))}
                        className="bg-cyber-black border border-cyber-gray rounded px-3 py-1 text-sm font-mono focus:border-cyber-neon outline-none"
                    >
                        <option value="All">All Algorithms</option>
                        {uniqueAlgorithms.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>

                    <select
                        value={filters.language}
                        onChange={(e) => setFilters(prev => ({ ...prev, language: e.target.value }))}
                        className="bg-cyber-black border border-cyber-gray rounded px-3 py-1 text-sm font-mono focus:border-cyber-neon outline-none"
                    >
                        <option value="All">All Languages</option>
                        {uniqueLanguages.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>

                <div className="bg-cyber-dark border border-cyber-gray rounded-xl overflow-hidden shadow-2xl shadow-cyber-neon/10">
                    <table className="w-full text-left">
                        <thead className="bg-cyber-gray/50 text-cyber-purple font-mono text-sm uppercase tracking-wider">
                            <tr>
                                <th
                                    className="p-4 cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('timestamp')}
                                >
                                    <div className="flex items-center gap-2">Time <SortIcon field="timestamp" /></div>
                                </th>
                                <th
                                    className="p-4 cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('puzzleName')}
                                >
                                    <div className="flex items-center gap-2">Puzzle <SortIcon field="puzzleName" /></div>
                                </th>
                                <th
                                    className="p-4 cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('algorithm')}
                                >
                                    <div className="flex items-center gap-2">Algorithm <SortIcon field="algorithm" /></div>
                                </th>
                                <th
                                    className="p-4 cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('language')}
                                >
                                    <div className="flex items-center gap-2">Language <SortIcon field="language" /></div>
                                </th>
                                <th
                                    className="p-4 text-right cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('timeMs')}
                                >
                                    <div className="flex items-center justify-end gap-2">Compute Time <SortIcon field="timeMs" /></div>
                                </th>
                                <th
                                    className="p-4 text-right cursor-pointer hover:text-white transition-colors select-none"
                                    onClick={() => handleSort('totalTimeMs')}
                                >
                                    <div className="flex items-center justify-end gap-2">Total Time <SortIcon field="totalTimeMs" /></div>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-cyber-gray">
                            {filteredAndSortedScores.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500 font-mono">
                                        No benchmarks found matching filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredAndSortedScores.map((score, i) => (
                                    <tr key={i} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-gray-400 text-sm font-mono">
                                            {new Date(score.timestamp).toLocaleString()}
                                        </td>
                                        <td className="p-4 font-medium text-white">
                                            {score.puzzleName}
                                        </td>
                                        <td className="p-4 text-cyber-neon font-mono text-sm">
                                            {score.algorithm}
                                        </td>
                                        <td className="p-4">
                                            <span className={clsx(
                                                "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold uppercase tracking-wide",
                                                score.language === 'typescript' ? 'bg-blue-500/20 text-blue-400' :
                                                    score.language === 'python' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-red-500/20 text-red-400'
                                            )}>
                                                {score.language === 'typescript' && <Code className="w-3 h-3" />}
                                                {score.language === 'python' && <Code className="w-3 h-3" />}
                                                {score.language === 'cpp' && <Cpu className="w-3 h-3" />}
                                                {score.language}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right font-mono text-cyber-pink font-bold">
                                            {score.timeMs.toFixed(2)}ms
                                        </td>
                                        <td className="p-4 text-right font-mono text-gray-400 text-sm">
                                            {score.totalTimeMs ? `${score.totalTimeMs.toFixed(2)}ms` : '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
