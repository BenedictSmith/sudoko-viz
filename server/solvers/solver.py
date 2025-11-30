import sys
import time
import json

# --- Solvers ---

def solve_naive(grid):
    empty = find_empty(grid)
    if not empty:
        return True
    row, col = empty

    for num in range(1, 10):
        if is_valid(grid, row, col, num):
            grid[row * 9 + col] = num
            if solve_naive(grid):
                return True
            grid[row * 9 + col] = 0
    return False

def find_empty(grid):
    for i in range(81):
        if grid[i] == 0:
            return (i // 9, i % 9)
    return None

def is_valid(grid, row, col, num):
    # Row
    for x in range(9):
        if grid[row * 9 + x] == num:
            return False
    # Col
    for x in range(9):
        if grid[x * 9 + col] == num:
            return False
    # Box
    start_row = row - row % 3
    start_col = col - col % 3
    for i in range(3):
        for j in range(3):
            if grid[(i + start_row) * 9 + (j + start_col)] == num:
                return False
    return True

def solve_optimized(grid):
    empty = find_empty_mrv(grid)
    if not empty:
        return True
    row, col = empty

    for num in range(1, 10):
        if is_valid(grid, row, col, num):
            grid[row * 9 + col] = num
            if solve_optimized(grid):
                return True
            grid[row * 9 + col] = 0
    return False

def find_empty_mrv(grid):
    min_candidates = 10
    best_cell = None

    for i in range(81):
        if grid[i] == 0:
            row, col = i // 9, i % 9
            count = 0
            for num in range(1, 10):
                if is_valid(grid, row, col, num):
                    count += 1
            
            if count == 0:
                return (row, col) # Dead end, return immediately to fail fast
            
            if count < min_candidates:
                min_candidates = count
                best_cell = (row, col)
                if count == 1:
                    return best_cell # Optimal
    
    return best_cell

# --- Main ---

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing arguments"}))
        sys.exit(1)

    algorithm = sys.argv[1]
    input_file = sys.argv[2]

    with open(input_file, 'r') as f:
        data = f.read().strip()
        grid = [int(x) for x in data.split(',')]

    start_time = time.time()
    success = False

    if algorithm == 'Naive':
        success = solve_naive(grid)
    elif algorithm == 'Optimized':
        success = solve_optimized(grid)
    elif algorithm == 'DLX':
         # Use Optimized as a faster fallback for DLX in Python for now
        success = solve_optimized(grid)
    else:
        print(json.dumps({"error": "Unknown algorithm"}))
        sys.exit(1)

    end_time = time.time()
    duration_ms = (end_time - start_time) * 1000

    result = {
        "success": success,
        "timeMs": duration_ms,
        "steps": 0 # Not tracking steps for backend benchmark
    }

    print(json.dumps(result))
