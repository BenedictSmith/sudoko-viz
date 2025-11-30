# SudokuViz: Polyglot Sudoku Benchmarking

A high-performance, interactive Sudoku solver and benchmarking suite. Visualize algorithms in real-time and race them across different programming languages.

## Features

- **Interactive Visualization**: Watch **Naive Backtracking**, **Optimized (MRV)**, and **Algorithm X (Dancing Links)** solvers in action.
- **Polyglot Benchmarking**: Race solvers written in:
  - **TypeScript** (Browser-based)
  - **Python** (Backend via Node.js)
  - **C++** (Backend via Node.js)
- **High Scores**: Track and compare performance across languages and algorithms.
- **Real-time Metrics**:
  - **Seismograph**: Visualizes recursion depth.
  - **Race Bar**: Logarithmic comparison of execution times.
  - **Heatmap**: Shows cell write frequency.
- **Time Travel**: Scrub through the solution history to inspect specific steps.

## Getting Started

### Prerequisites

- Node.js (v18+)
- Python 3.x
- GCC (for C++ solver)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/BenedictSmith/sudoko-viz.git
    cd sudoko-viz
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Application

1.  **Start the Backend Server** (required for Python/C++ benchmarks):
    ```bash
    npx tsx server/index.ts
    ```
    *Keep this running in a separate terminal.*

2.  **Start the Frontend**:
    ```bash
    npm run dev
    ```

3.  Open your browser at the URL provided by Vite (usually `http://localhost:5173`).

## Usage

- **Visualizer**: Select an algorithm and puzzle, then click **Play**. Use the speed slider to adjust visualization speed.
- **Benchmark**:
  1.  Select a **Runtime Environment** (TypeScript, Python, C++).
  2.  Click **Initiate Benchmark**.
  3.  View results in the **Race Bar** and **High Scores** page.
- **High Scores**: Click the trophy icon to view historical results. Use filters to analyze performance.

## License

MIT License. See [LICENSE](LICENSE) for details.
