class SudokuGame {
    constructor() {
        this.grid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.solution = Array(9).fill(null).map(() => Array(9).fill(0));
        this.initialGrid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.selectedCell = null;
        this.difficulty = 'easy';
        this.timer = 0;
        this.timerInterval = null;
        this.init();
    }

    init() {
        this.renderGrid();
        this.attachEventListeners();
        this.showDifficultySelector();
    }

    renderGrid() {
        const gridElement = document.getElementById('sudoku-grid');
        gridElement.innerHTML = '';

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                if ((Math.floor(row / 3) + Math.floor(col / 3)) % 2 === 1) {
                    cell.classList.add('shaded');
                }

                if (this.grid[row][col] !== 0) {
                    cell.textContent = this.grid[row][col];
                    if (this.initialGrid[row][col] !== 0) {
                        cell.classList.add('initial');
                    }
                }

                cell.addEventListener('click', () => this.selectCell(row, col));
                gridElement.appendChild(cell);
            }
        }
    }

    selectCell(row, col) {
        if (this.initialGrid[row][col] !== 0) return;

        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('selected', 'highlighted');
        });

        this.selectedCell = { row, col };
        const selectedElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        selectedElement.classList.add('selected');

        this.highlightRelatedCells(row, col);
    }

    highlightRelatedCells(row, col) {
        document.querySelectorAll('.cell').forEach(cell => {
            const cellRow = parseInt(cell.dataset.row);
            const cellCol = parseInt(cell.dataset.col);

            if (cellRow === row || cellCol === col ||
                (Math.floor(cellRow / 3) === Math.floor(row / 3) &&
                 Math.floor(cellCol / 3) === Math.floor(col / 3))) {
                cell.classList.add('highlighted');
            }
        });
    }

    inputNumber(number) {
        if (!this.selectedCell) {
            this.showMessage('Please select a cell first', 'warning');
            return;
        }

        const { row, col } = this.selectedCell;
        if (this.initialGrid[row][col] !== 0) return;

        this.grid[row][col] = number;
        this.renderGrid();

        if (this.selectedCell) {
            this.selectCell(row, col);
        }

        if (this.isGridComplete() && this.validateGrid()) {
            this.gameComplete();
        }
    }

    eraseCell() {
        if (!this.selectedCell) {
            this.showMessage('Please select a cell first', 'warning');
            return;
        }

        const { row, col } = this.selectedCell;
        if (this.initialGrid[row][col] !== 0) return;

        this.grid[row][col] = 0;
        this.renderGrid();
        this.selectCell(row, col);
    }

    isValid(grid, row, col, num) {
        for (let x = 0; x < 9; x++) {
            if (grid[row][x] === num || grid[x][col] === num) {
                return false;
            }
        }

        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[startRow + i][startCol + j] === num) {
                    return false;
                }
            }
        }

        return true;
    }

    solveSudoku(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    for (let num of numbers) {
                        if (this.isValid(grid, row, col, num)) {
                            grid[row][col] = num;
                            if (this.solveSudoku(grid)) {
                                return true;
                            }
                            grid[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    generatePuzzle(difficulty) {
        this.grid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.solution = Array(9).fill(null).map(() => Array(9).fill(0));

        this.solveSudoku(this.grid);
        this.solution = this.grid.map(row => [...row]);

        const cellsToRemove = {
            'easy': 35,
            'medium': 45,
            'hard': 52,
            'expert': 58
        }[difficulty];

        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);

            if (this.grid[row][col] !== 0) {
                this.grid[row][col] = 0;
                removed++;
            }
        }

        this.initialGrid = this.grid.map(row => [...row]);
    }

    validateGrid() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const num = this.grid[row][col];
                if (num === 0) return false;

                this.grid[row][col] = 0;
                const valid = this.isValid(this.grid, row, col, num);
                this.grid[row][col] = num;

                if (!valid) return false;
            }
        }
        return true;
    }

    isGridComplete() {
        return this.grid.every(row => row.every(cell => cell !== 0));
    }

    checkSolution() {
        if (!this.isGridComplete()) {
            this.showMessage('Please fill all cells first', 'warning');
            return;
        }

        if (this.validateGrid()) {
            this.gameComplete();
        } else {
            this.showMessage('Some cells are incorrect. Keep trying!', 'error');
            this.highlightErrors();
        }
    }

    highlightErrors() {
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('error');
        });

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] !== 0 && this.grid[row][col] !== this.solution[row][col]) {
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    cell.classList.add('error');
                }
            }
        }

        setTimeout(() => {
            document.querySelectorAll('.cell').forEach(cell => {
                cell.classList.remove('error');
            });
        }, 2000);
    }

    giveHint() {
        if (!this.selectedCell) {
            const emptyCells = [];
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (this.grid[row][col] === 0) {
                        emptyCells.push({ row, col });
                    }
                }
            }

            if (emptyCells.length === 0) return;

            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.selectedCell = randomCell;
        }

        const { row, col } = this.selectedCell;
        if (this.initialGrid[row][col] !== 0) {
            this.showMessage('This is an initial cell', 'warning');
            return;
        }

        this.grid[row][col] = this.solution[row][col];
        this.renderGrid();
        this.showMessage('Hint added!', 'success');

        if (this.isGridComplete() && this.validateGrid()) {
            this.gameComplete();
        }
    }

    gameComplete() {
        this.stopTimer();
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        this.showMessage(`🎉 Congratulations! You solved it in ${minutes}:${seconds.toString().padStart(2, '0')}!`, 'success');

        setTimeout(() => {
            this.showDifficultySelector();
        }, 3000);
    }

    newGame() {
        this.showDifficultySelector();
    }

    showDifficultySelector() {
        document.getElementById('difficulty-selector').classList.add('active');
        this.stopTimer();
    }

    hideDifficultySelector() {
        document.getElementById('difficulty-selector').classList.remove('active');
    }

    startGame(difficulty) {
        this.difficulty = difficulty;
        document.getElementById('difficulty').textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
        this.generatePuzzle(difficulty);
        this.renderGrid();
        this.hideDifficultySelector();
        this.selectedCell = null;
        this.startTimer();
    }

    startTimer() {
        this.timer = 0;
        this.updateTimerDisplay();
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimerDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        document.getElementById('timer').textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    showMessage(text, type = 'info') {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
        messageElement.className = `message ${type} active`;

        setTimeout(() => {
            messageElement.classList.remove('active');
        }, 3000);
    }

    attachEventListeners() {
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const number = parseInt(btn.dataset.number);
                this.inputNumber(number);
            });
        });

        document.getElementById('erase-btn').addEventListener('click', () => {
            this.eraseCell();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            this.giveHint();
        });

        document.getElementById('validate-btn').addEventListener('click', () => {
            this.checkSolution();
        });

        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.newGame();
        });

        document.querySelectorAll('.difficulty-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const difficulty = btn.dataset.difficulty;
                this.startGame(difficulty);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9') {
                this.inputNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                this.eraseCell();
            }
        });
    }
}

const game = new SudokuGame();
