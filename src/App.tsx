import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SudokuGrid } from './components/SudokuGrid';
import { Controls } from './components/Controls';
import { Seismograph } from './components/Seismograph';
import { RaceBar } from './components/RaceBar';
import { HeatmapOverlay } from './components/HeatmapOverlay';
import { useStore } from './store/useGridStore';
import { useEngine } from './hooks/useEngine';
import { useBenchmarkWorker } from './hooks/useBenchmarkWorker';
import { runBackendBenchmark } from './api/client';
import type { BenchmarkResult } from './algorithms/types';
import { HighScores } from './pages/HighScores';
import clsx from 'clsx';
import { Trophy, Code, Cpu, Terminal } from 'lucide-react';

function Dashboard() {
  const {
    puzzles,
    currentPuzzleIndex,
    loadPuzzle,
    status,
    addHighScore,
    timeTravel
  } = useStore();

  const [selectedAlgorithm, setSelectedAlgorithm] = useState('Naive');
  const [selectedLanguage, setSelectedLanguage] = useState<'typescript' | 'python' | 'cpp'>('typescript');
  const [benchmarkResults, setBenchmarkResults] = useState<BenchmarkResult[]>([]);
  const [isBenchmarking, setIsBenchmarking] = useState(false);

  // Engine for Visualization (TypeScript only)
  const { play, pause, reset } = useEngine(selectedAlgorithm);

  // Worker for TypeScript Benchmarks
  const { runBenchmark: runTSBenchmark } = useBenchmarkWorker();

  const handleRunBenchmark = async () => {
    setIsBenchmarking(true);
    setBenchmarkResults([]);
    const algorithms = ['Naive', 'Optimized', 'DLX'];
    const currentPuzzle = puzzles[currentPuzzleIndex];

    try {
      const results: BenchmarkResult[] = [];

      for (const algo of algorithms) {
        let result: BenchmarkResult;

        if (selectedLanguage === 'typescript') {
          result = await runTSBenchmark(currentPuzzle.name, [...currentPuzzle.data], algo);
          result.totalTimeMs = result.timeMs; // No network overhead
        } else {
          // Backend Benchmark
          result = await runBackendBenchmark(selectedLanguage, algo, [...currentPuzzle.data]);
          result.puzzleName = currentPuzzle.name;
        }

        results.push(result);
        setBenchmarkResults([...results]);

        // Save to High Scores
        addHighScore({
          ...result,
          language: selectedLanguage,
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error("Benchmark failed:", error);
      alert("Benchmark failed. Ensure backend server is running on port 3001.");
    } finally {
      setIsBenchmarking(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-black text-white font-sans selection:bg-cyber-neon selection:text-black">
      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Header */}
        <header className="lg:col-span-12 flex justify-between items-center border-b border-cyber-gray pb-4 mb-4">
          <div>
            <h1 className="text-4xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-cyber-neon to-cyber-purple">
              SUDOKU_VIZ
            </h1>
            <p className="text-xs text-cyber-gray font-mono mt-1">ALGORITHMIC BENCHMARKING SUITE // V.2.0 POLYGLOT</p>
          </div>

          <div className="flex gap-4">
            <Link to="/highscores" className="flex items-center gap-2 px-4 py-2 border border-cyber-pink text-cyber-pink rounded hover:bg-cyber-pink/10 transition-colors font-mono uppercase text-sm">
              <Trophy className="w-4 h-4" />
              High Scores
            </Link>
          </div>
        </header>

        {/* Left Panel: Controls & Config */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Puzzle Selector */}
          <div className="bg-cyber-dark p-4 rounded-xl border border-cyber-gray">
            <h2 className="text-sm font-mono text-cyber-neon mb-3 uppercase tracking-wider">Select Protocol</h2>
            <div className="flex flex-col gap-2">
              {puzzles.map((p, i) => (
                <button
                  key={i}
                  onClick={() => loadPuzzle(i)}
                  className={clsx(
                    "px-3 py-2 text-left font-mono text-xs rounded transition-all border",
                    currentPuzzleIndex === i
                      ? "border-cyber-neon bg-cyber-neon/10 text-cyber-neon shadow-[0_0_10px_rgba(0,243,255,0.2)]"
                      : "border-transparent hover:border-cyber-gray text-gray-400"
                  )}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Algorithm Selector */}
          <div className="bg-cyber-dark p-4 rounded-xl border border-cyber-gray">
            <h2 className="text-sm font-mono text-cyber-purple mb-3 uppercase tracking-wider">Algorithm</h2>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="w-full bg-cyber-black border border-cyber-gray rounded p-2 text-sm font-mono text-white focus:border-cyber-purple outline-none"
            >
              <option value="Naive">Naive Backtracker</option>
              <option value="Optimized">Optimized (MRV)</option>
              <option value="DLX">Algorithm X (DLX)</option>
            </select>
          </div>

          {/* Language Selector */}
          <div className="bg-cyber-dark p-4 rounded-xl border border-cyber-gray">
            <h2 className="text-sm font-mono text-cyber-green mb-3 uppercase tracking-wider">Runtime Environment</h2>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setSelectedLanguage('typescript')}
                className={clsx(
                  "flex items-center gap-2 px-3 py-2 text-left font-mono text-xs rounded transition-all border",
                  selectedLanguage === 'typescript'
                    ? "border-cyber-green bg-cyber-green/10 text-cyber-green"
                    : "border-transparent hover:border-cyber-gray text-gray-400"
                )}
              >
                <Code className="w-4 h-4" /> TypeScript (Browser)
              </button>
              <button
                onClick={() => setSelectedLanguage('python')}
                className={clsx(
                  "flex items-center gap-2 px-3 py-2 text-left font-mono text-xs rounded transition-all border",
                  selectedLanguage === 'python'
                    ? "border-yellow-400 bg-yellow-400/10 text-yellow-400"
                    : "border-transparent hover:border-cyber-gray text-gray-400"
                )}
              >
                <Terminal className="w-4 h-4" /> Python 3 (Backend)
              </button>
              <button
                onClick={() => setSelectedLanguage('cpp')}
                className={clsx(
                  "flex items-center gap-2 px-3 py-2 text-left font-mono text-xs rounded transition-all border",
                  selectedLanguage === 'cpp'
                    ? "border-blue-400 bg-blue-400/10 text-blue-400"
                    : "border-transparent hover:border-cyber-gray text-gray-400"
                )}
              >
                <Cpu className="w-4 h-4" /> C++ (Backend)
              </button>
            </div>
          </div>

          {/* Benchmark Trigger */}
          <button
            onClick={handleRunBenchmark}
            disabled={isBenchmarking}
            className="w-full py-4 bg-cyber-red/10 border border-cyber-red text-cyber-red font-mono font-bold uppercase tracking-widest hover:bg-cyber-red/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBenchmarking ? 'RUNNING BENCHMARK...' : 'INITIATE BENCHMARK'}
          </button>

          <RaceBar results={benchmarkResults} />
        </div>

        {/* Center Panel: Visualization */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyber-neon to-cyber-purple rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-cyber-black rounded-xl p-1">
              <div className="relative">
                <SudokuGrid />
                <HeatmapOverlay />

                {/* Status Overlay */}
                {status === 'completed' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20 pointer-events-none"
                  >
                    <h2 className="text-6xl font-black font-mono text-cyber-green tracking-tighter drop-shadow-[0_0_20px_rgba(10,255,0,0.5)]">
                      SOLVED
                    </h2>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          <Controls
            onPlay={play}
            onPause={pause}
            onReset={reset}
            onTimeTravel={timeTravel}
          />
        </div>

        {/* Right Panel: Metrics */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <Seismograph />

          <div className="bg-cyber-dark p-4 rounded-xl border border-cyber-gray h-full">
            <h2 className="text-sm font-mono text-cyber-neon mb-3 uppercase tracking-wider">System Logs</h2>
            <div className="font-mono text-xs text-gray-400 space-y-1 h-[200px] overflow-y-auto custom-scrollbar">
              <p>&gt; System initialized...</p>
              <p>&gt; Grid loaded: {puzzles[currentPuzzleIndex].name}</p>
              <p>&gt; Algorithm selected: {selectedAlgorithm}</p>
              <p>&gt; Runtime: {selectedLanguage}</p>
              {status === 'running' && <p className="text-cyber-neon animate-pulse">&gt; Solving in progress...</p>}
              {status === 'completed' && <p className="text-cyber-green">&gt; Solution verified.</p>}
              {status === 'failed' && <p className="text-cyber-red">&gt; Solution failed.</p>}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/highscores" element={<HighScores />} />
      </Routes>
    </BrowserRouter>
  );
}
