// High Scores Module with reset functionality
        const highScores = (() => {
            // Get the highest score from localStorage or default to 0
            let highestScore = localStorage.getItem('highestScore') || 0;
            
            // Update the highest score if the current score is higher
            function updateHighestScore(score) {
                if (score > highestScore) {
                    highestScore = score;
                    localStorage.setItem('highestScore', highestScore);
                }
            }
            
            // Display the highest score in the UI
            function displayHighestScore() {
                document.getElementById('highest-score-value').textContent = highestScore;
            }
            
            // Reset the highest score to 0 and clear localStorage
            function resetHighestScore() {
               highestScore = 0;
                localStorage.removeItem('highestScore');
                displayHighestScore();
                
                // Show notification
                const notification = document.getElementById('notification');
                notification.classList.add('show');
                setTimeout(() => {
                    notification.classList.remove('show');
                }, 2000);
            }

            
            return {
                updateHighestScore,
                displayHighestScore,
                resetHighestScore
            };
        })();
        
        // Main Game Code
        document.addEventListener('DOMContentLoaded', () => {
            const { updateHighestScore, displayHighestScore, resetHighestScore } = highScores;
            
            const grid = document.getElementById('game-container');
            const scoreDisplay = document.getElementById('score-value');
            const restartButton = document.getElementById('restart-btn');
            const resetHighScoreBtn = document.getElementById('reset-high-score-btn');
            const gameOverMessage = document.getElementById('game-over-message');
            
            let score = 0;
            const gridSize = 4;
            let gridCells = [];
            let board = [];
            let gameInProgress = false;

            let startX = 0, startY = 0;
            let isMouseDown = false;
            let moved = false;

            // Display the highest score on page load
            displayHighestScore();

            // Initialize the grid and board array
            function initializeGrid() {
                grid.innerHTML = '';
                gridCells = [];

                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        const cell = document.createElement('div');
                        cell.classList.add('cell');
                        cell.dataset.row = i;
                        cell.dataset.col = j;
                        gridCells.push(cell);
                        grid.appendChild(cell);
                    }
                }

                board = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
                generateTile();
                generateTile();
                updateBoard();
                gameOverMessage.style.display = 'none';
                gameInProgress = true;
            }

            function generateTile() {
                const emptyCells = [];
                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        if (board[i][j] === 0) {
                            emptyCells.push({ row: i, col: j });
                        }
                    }
                }

                if (emptyCells.length > 0) {
                    const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                    const value = Math.random() < 0.9 ? 2 : 4;
                    board[row][col] = value;
                    updateBoard();
                }
            }

            function updateBoard() {
                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        const cell = grid.querySelector(`[data-row="${i}"][data-col="${j}"]`);
                        const value = board[i][j];
                        if (value === 0) {
                            cell.textContent = '';
                            cell.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                        } else {
                            cell.textContent = value;
                            cell.style.backgroundColor = getTileColor(value);
                            cell.style.fontSize = value > 1000 ? '1.8rem' : value > 100 ? '2rem' : '2.2rem';
                        }
                    }
                }
            }

            function getTileColor(value) {
                const colors = {
                    2: '#eee4da',
                    4: '#ede0c8',
                    8: '#f2b179',
                    16: '#f59563',
                    32: '#f67c5f',
                    64: '#f65e3b',
                    128: '#edcf72',
                    256: '#edcc61',
                    512: '#edc850',
                    1024: '#edc53f',
                    2048: '#edc22e'
                };
                return colors[value] || '#4ecdc4';
            }

            function handleMouseDown(event) {
                isMouseDown = true;
                startX = event.clientX;
                startY = event.clientY;
                moved = false;
            }

            function handleMouseMove(event) {
                if (isMouseDown && !moved) {
                    const moveX = event.clientX - startX;
                    const moveY = event.clientY - startY;
                    
                    if (Math.abs(moveX) > 30 || Math.abs(moveY) > 30) {
                        moved = true;
                        
                        if (Math.abs(moveX) > Math.abs(moveY)) {
                            if (moveX > 0) moveTiles('right');
                            else moveTiles('left');
                        } else {
                            if (moveY > 0) moveTiles('down');
                            else moveTiles('up');
                        }
                        
                        isMouseDown = false;
                    }
                }
            }

            function handleMouseUp() {
                isMouseDown = false;
                if (checkGameOver()) {
                    showGameOverMessage();
                    gameInProgress = false;
                    updateGameScore(score);
                }
            }

            function moveTiles(direction) {
                if (!gameInProgress) return;
                
                let moved = false;
                const moves = {
                    'up': () => {
                        for (let col = 0; col < gridSize; col++) {
                            let merged = Array(gridSize).fill(false);
                            for (let row = 1; row < gridSize; row++) {
                                if (board[row][col] !== 0) {
                                    let currentRow = row;
                                    while (currentRow > 0 && board[currentRow - 1][col] === 0) {
                                        board[currentRow - 1][col] = board[currentRow][col];
                                        board[currentRow][col] = 0;
                                        currentRow--;
                                        moved = true;
                                    }
                                    if (currentRow > 0 && board[currentRow - 1][col] === board[currentRow][col] && !merged[currentRow - 1]) {
                                        board[currentRow - 1][col] *= 2;
                                        board[currentRow][col] = 0;
                                        merged[currentRow - 1] = true;
                                        score += board[currentRow - 1][col];
                                        moved = true;
                                    }
                                }
                            }
                        }
                    },
                    'down': () => {
                        for (let col = 0; col < gridSize; col++) {
                            let merged = Array(gridSize).fill(false);
                            for (let row = gridSize - 2; row >= 0; row--) {
                                if (board[row][col] !== 0) {
                                    let currentRow = row;
                                    while (currentRow < gridSize - 1 && board[currentRow + 1][col] === 0) {
                                        board[currentRow + 1][col] = board[currentRow][col];
                                        board[currentRow][col] = 0;
                                        currentRow++;
                                        moved = true;
                                    }
                                    if (currentRow < gridSize - 1 && board[currentRow + 1][col] === board[currentRow][col] && !merged[currentRow + 1]) {
                                        board[currentRow + 1][col] *= 2;
                                        board[currentRow][col] = 0;
                                        merged[currentRow + 1] = true;
                                        score += board[currentRow + 1][col];
                                        moved = true;
                                    }
                                }
                            }
                        }
                    },
                    'left': () => {
                        for (let row = 0; row < gridSize; row++) {
                            let merged = Array(gridSize).fill(false);
                            for (let col = 1; col < gridSize; col++) {
                                if (board[row][col] !== 0) {
                                    let currentCol = col;
                                    while (currentCol > 0 && board[row][currentCol - 1] === 0) {
                                        board[row][currentCol - 1] = board[row][currentCol];
                                        board[row][currentCol] = 0;
                                        currentCol--;
                                        moved = true;
                                    }
                                    if (currentCol > 0 && board[row][currentCol - 1] === board[row][currentCol] && !merged[currentCol - 1]) {
                                        board[row][currentCol - 1] *= 2;
                                        board[row][currentCol] = 0;
                                        merged[currentCol - 1] = true;
                                        score += board[row][currentCol - 1];
                                        moved = true;
                                    }
                                }
                            }
                        }
                    },
                    'right': () => {
                        for (let row = 0; row < gridSize; row++) {
                            let merged = Array(gridSize).fill(false);
                            for (let col = gridSize - 2; col >= 0; col--) {
                                if (board[row][col] !== 0) {
                                    let currentCol = col;
                                    while (currentCol < gridSize - 1 && board[row][currentCol + 1] === 0) {
                                        board[row][currentCol + 1] = board[row][currentCol];
                                        board[row][currentCol] = 0;
                                        currentCol++;
                                        moved = true;
                                    }
                                    if (currentCol < gridSize - 1 && board[row][currentCol + 1] === board[row][currentCol] && !merged[currentCol + 1]) {
                                        board[row][currentCol + 1] *= 2;
                                        board[row][currentCol] = 0;
                                        merged[currentCol + 1] = true;
                                        score += board[row][currentCol + 1];
                                        moved = true;
                                    }
                                }
                            }
                        }
                    }
                };
                
                moves[direction]();
                
                if (moved) {
                    setTimeout(() => {
                        generateTile();
                        updateBoard();
                        updateScore(score);
                        
                        if (checkGameOver()) {
                            setTimeout(() => {
                                showGameOverMessage();
                                gameInProgress = false;
                                updateGameScore(score);
                            }, 300);
                        }
                    }, 100);
                }
            }

            function checkGameOver() {
                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        if (board[i][j] === 0) return false;
                    }
                }

                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        if (i < gridSize - 1 && board[i][j] === board[i + 1][j]) return false;
                        if (j < gridSize - 1 && board[i][j] === board[i][j + 1]) return false;
                    }
                }

                return true;
            }

            function showGameOverMessage() {
                gameOverMessage.style.display = 'block';
            }

            function updateScore(points) {
                scoreDisplay.textContent = points;
                updateHighestScore(points);
            }

            restartButton.addEventListener('click', () => {
                console.log("Yes,you clicked it");
                updateGameScore();
                score = 0;
                scoreDisplay.textContent = score;
                gameOverMessage.style.display = 'none';
                initializeGrid();
                gameInProgress = true;
                
            
            });

            // Reset High Score Button Event Listener
            resetHighScoreBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to reset the high score?')) {
                    resetHighestScore();
                }
            });

            function updateGameScore(gameScore) {
                updateHighestScore(gameScore);
                displayHighestScore();
            }

            // Initialize the game
            initializeGrid();

            // Event listeners
            grid.addEventListener('mousedown', handleMouseDown);
            grid.addEventListener('mousemove', handleMouseMove);
            grid.addEventListener('mouseup', handleMouseUp);

            // Keyboard controls
            document.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowUp') moveTiles('up');
                else if (event.key === 'ArrowDown') moveTiles('down');
                else if (event.key === 'ArrowLeft') moveTiles('left');
                else if (event.key === 'ArrowRight') moveTiles('right');
            });
        });
