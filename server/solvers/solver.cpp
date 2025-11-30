#include <iostream>
#include <vector>
#include <fstream>
#include <sstream>
#include <chrono>
#include <algorithm>

using namespace std;

bool isValid(const vector<int>& grid, int row, int col, int num) {
    for (int x = 0; x < 9; x++) {
        if (grid[row * 9 + x] == num) return false;
    }
    for (int x = 0; x < 9; x++) {
        if (grid[x * 9 + col] == num) return false;
    }
    int startRow = row - row % 3;
    int startCol = col - col % 3;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            if (grid[(i + startRow) * 9 + (j + startCol)] == num) return false;
        }
    }
    return true;
}

bool solveNaive(vector<int>& grid) {
    int emptyIndex = -1;
    for (int i = 0; i < 81; i++) {
        if (grid[i] == 0) {
            emptyIndex = i;
            break;
        }
    }
    if (emptyIndex == -1) return true;

    int row = emptyIndex / 9;
    int col = emptyIndex % 9;

    for (int num = 1; num <= 9; num++) {
        if (isValid(grid, row, col, num)) {
            grid[emptyIndex] = num;
            if (solveNaive(grid)) return true;
            grid[emptyIndex] = 0;
        }
    }
    return false;
}

bool solveOptimized(vector<int>& grid) {
    int bestCell = -1;
    int minCandidates = 10;

    for (int i = 0; i < 81; i++) {
        if (grid[i] == 0) {
            int row = i / 9;
            int col = i % 9;
            int count = 0;
            for (int num = 1; num <= 9; num++) {
                if (isValid(grid, row, col, num)) count++;
            }
            
            if (count == 0) return false; // Dead end
            
            if (count < minCandidates) {
                minCandidates = count;
                bestCell = i;
                if (count == 1) break;
            }
        }
    }

    if (bestCell == -1) return true;

    int row = bestCell / 9;
    int col = bestCell % 9;

    for (int num = 1; num <= 9; num++) {
        if (isValid(grid, row, col, num)) {
            grid[bestCell] = num;
            if (solveOptimized(grid)) return true;
            grid[bestCell] = 0;
        }
    }
    return false;
}

int main(int argc, char* argv[]) {
    if (argc < 3) {
        cout << "{\"error\": \"Missing arguments\"}" << endl;
        return 1;
    }

    string algorithm = argv[1];
    string inputFile = argv[2];

    ifstream file(inputFile);
    string data;
    getline(file, data);
    
    vector<int> grid;
    stringstream ss(data);
    string item;
    while (getline(ss, item, ',')) {
        grid.push_back(stoi(item));
    }

    auto start = chrono::high_resolution_clock::now();
    bool success = false;

    if (algorithm == "Naive") {
        success = solveNaive(grid);
    } else if (algorithm == "Optimized") {
        success = solveOptimized(grid);
    } else {
        // Fallback to Optimized for DLX in C++ MVP
        success = solveOptimized(grid);
    }

    auto end = chrono::high_resolution_clock::now();
    double durationMs = chrono::duration<double, milli>(end - start).count();

    cout << "{ \"success\": " << (success ? "true" : "false") 
         << ", \"timeMs\": " << durationMs 
         << ", \"steps\": 0 }" << endl;

    return 0;
}
