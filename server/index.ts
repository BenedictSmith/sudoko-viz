import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);
const writeFileAsync = promisify(fs.writeFile);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOLVERS_DIR = path.join(__dirname, 'solvers');

interface BenchmarkRequest {
    language: 'python' | 'cpp' | 'typescript';
    algorithm: 'Naive' | 'Optimized' | 'DLX';
    puzzle: number[];
}

app.post('/benchmark', async (req, res) => {
    const { language, algorithm, puzzle } = req.body as BenchmarkRequest;

    if (!puzzle || puzzle.length !== 81) {
        return res.status(400).json({ error: 'Invalid puzzle data' });
    }

    try {
        // Write puzzle to temp file
        const puzzleStr = puzzle.join(',');
        const tempFile = path.join(SOLVERS_DIR, `temp_${Date.now()}.txt`);
        await writeFileAsync(tempFile, puzzleStr);

        let command = '';

        if (language === 'python') {
            command = `python3 ${path.join(SOLVERS_DIR, 'solver.py')} "${algorithm}" "${tempFile}"`;
        } else if (language === 'cpp') {
            const binary = path.join(SOLVERS_DIR, 'solver');
            // Ensure binary exists
            if (!fs.existsSync(binary)) {
                // Compile if missing (should be pre-compiled, but just in case)
                await execAsync(`g++ -O3 ${path.join(SOLVERS_DIR, 'solver.cpp')} -o ${binary}`);
            }
            command = `${binary} "${algorithm}" "${tempFile}"`;
        } else {
            return res.status(400).json({ error: 'Unsupported language for backend execution' });
        }

        const { stdout, stderr } = await execAsync(command);

        // Clean up
        fs.unlinkSync(tempFile);

        if (stderr) {
            console.error(`Solver Error (${language}):`, stderr);
        }

        try {
            const result = JSON.parse(stdout.trim());
            res.json(result);
        } catch (e) {
            console.error("Failed to parse solver output:", stdout);
            res.status(500).json({ error: 'Invalid output from solver', raw: stdout });
        }

    } catch (error: any) {
        console.error('Benchmark failed:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
