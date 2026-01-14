/**
 * =========================================================
 * STOCKFISH AI ENGINE - Chess AI Integration
 * =========================================================
 * Manages communication with Stockfish WASM engine
 * for AI opponent functionality.
 * =========================================================
 */

class StockfishAI {
    constructor() {
        this.engine = null;
        this.worker = null; // Alias for evaluation requests
        this.isReady = false;
        this.isThinking = false;
        this.isEvaluating = false; // Flag for evaluation-only requests
        this.onBestMove = null;
        this.onReady = null;
        this.onError = null;
        this.onEvaluation = null; // Callback for position evaluation
        
        // AI Settings
        this.settings = {
            enabled: false,
            playerColor: 'w',  // Human plays as white
            skillLevel: 10,    // 0-20 (Stockfish skill level)
            depth: 15,         // Search depth
            moveTime: 1000     // Time to think in ms
        };
        
        // Difficulty presets - More beginner-friendly options added
        this.difficultyPresets = {
            // New ultra-easy difficulties for absolute beginners
            random: { skillLevel: 0, depth: 1, moveTime: 200, randomFactor: 1.0 },      // Completely random moves
            newcomer: { skillLevel: 0, depth: 2, moveTime: 300, randomFactor: 0.7 },   // Almost random, slight logic
            starter: { skillLevel: 1, depth: 3, moveTime: 400, randomFactor: 0.4 },    // Very weak AI
            casual: { skillLevel: 2, depth: 4, moveTime: 500, randomFactor: 0.2 },     // Casual player level
            // Original difficulties
            beginner: { skillLevel: 3, depth: 5, moveTime: 500, randomFactor: 0 },
            easy: { skillLevel: 5, depth: 8, moveTime: 800, randomFactor: 0 },
            medium: { skillLevel: 10, depth: 12, moveTime: 1000, randomFactor: 0 },
            hard: { skillLevel: 15, depth: 15, moveTime: 1500, randomFactor: 0 },
            expert: { skillLevel: 20, depth: 20, moveTime: 2000, randomFactor: 0 },
            master: { skillLevel: 20, depth: 25, moveTime: 3000, randomFactor: 0 }     // New hardest difficulty
        };
        
        // Random factor for very easy difficulties
        this.randomFactor = 0;
    }
    
    /**
     * Initialize Stockfish engine
     * @returns {Promise} Resolves when engine is ready
     */
    async init() {
        return new Promise((resolve, reject) => {
            try {
                // Create Web Worker for Stockfish
                this.engine = new Worker('stockfish.js');
                this.worker = this.engine; // Alias for external access
                
                this.engine.onmessage = (event) => {
                    this._handleMessage(event.data);
                };
                
                this.engine.onerror = (error) => {
                    console.error('Stockfish error:', error);
                    if (this.onError) this.onError(error);
                    reject(error);
                };
                
                // Set up ready callback
                this._readyResolve = resolve;
                
                // Initialize UCI
                this._send('uci');
                
            } catch (error) {
                console.error('Failed to initialize Stockfish:', error);
                reject(error);
            }
        });
    }
    
    /**
     * Handle messages from Stockfish engine
     */
    _handleMessage(message) {
        // console.log('Stockfish:', message); // Debug
        
        if (message === 'uciok') {
            // Engine initialized, configure it
            this._send('isready');
        }
        else if (message === 'readyok') {
            this.isReady = true;
            this._applySettings();
            
            if (this._readyResolve) {
                this._readyResolve();
                this._readyResolve = null;
            }
            
            if (this.onReady) this.onReady();
        }
        else if (message.startsWith('bestmove')) {
            console.log('Received bestmove:', message, {
                isEvaluating: this.isEvaluating,
                isThinking: this.isThinking
            });
            
            // If this was an evaluation-only request, ignore the bestmove
            if (this.isEvaluating) {
                console.log('Ignoring bestmove - was evaluation request');
                this.isEvaluating = false;
                return;
            }
            
            // Only process bestmove if AI was actively thinking for a move
            if (this.isThinking) {
                this.isThinking = false;
                const parts = message.split(' ');
                const bestMove = parts[1];
                
                console.log('Processing AI move:', bestMove);
                
                if (bestMove && bestMove !== '(none)' && this.onBestMove) {
                    const move = this._parseUCIMove(bestMove);
                    this.onBestMove(move);
                }
            } else {
                console.log('Ignoring bestmove - isThinking was false');
            }
        }
        else if (message.startsWith('info') && message.includes('score')) {
            // Parse evaluation from info string
            this._parseEvaluation(message);
        }
    }
    
    /**
     * Parse evaluation from Stockfish info message
     */
    _parseEvaluation(message) {
        try {
            let evaluation;
            
            // Check for mate score
            const mateMatch = message.match(/score mate (-?\d+)/);
            if (mateMatch) {
                const mateIn = parseInt(mateMatch[1]);
                evaluation = mateIn > 0 ? `M${mateIn}` : `M${mateIn}`;
            } else {
                // Centipawn score
                const cpMatch = message.match(/score cp (-?\d+)/);
                if (cpMatch) {
                    const cp = parseInt(cpMatch[1]) / 100; // Convert to pawns
                    evaluation = cp;
                }
            }
            
            if (evaluation !== undefined && this.onEvaluation) {
                this.onEvaluation(evaluation);
            }
        } catch (e) {
            // Ignore parse errors
        }
    }
    
    /**
     * Send command to Stockfish
     */
    _send(command) {
        if (this.engine) {
            this.engine.postMessage(command);
        }
    }
    
    /**
     * Apply current settings to engine
     */
    _applySettings() {
        this._send(`setoption name Skill Level value ${this.settings.skillLevel}`);
        // Add more options as needed
    }
    
    /**
     * Set difficulty level
     * @param {string} difficulty - 'random', 'newcomer', 'starter', 'casual', 'beginner', 'easy', 'medium', 'hard', 'expert', 'master'
     */
    setDifficulty(difficulty) {
        const preset = this.difficultyPresets[difficulty];
        if (preset) {
            this.settings.skillLevel = preset.skillLevel;
            this.settings.depth = preset.depth;
            this.settings.moveTime = preset.moveTime;
            this.randomFactor = preset.randomFactor || 0;
            
            if (this.isReady) {
                this._applySettings();
            }
        }
    }
    
    /**
     * Enable/disable AI
     * @param {boolean} enabled 
     * @param {string} playerColor - 'w' or 'b' for human player
     */
    setEnabled(enabled, playerColor = 'w') {
        this.settings.enabled = enabled;
        this.settings.playerColor = playerColor;
    }
    
    /**
     * Check if it's AI's turn
     * @param {string} currentPlayer - Current player color
     * @returns {boolean}
     */
    isAITurn(currentPlayer) {
        return this.settings.enabled && currentPlayer !== this.settings.playerColor;
    }
    
    /**
     * Request AI move for current position
     * @param {string} fen - FEN string of current position
     */
    requestMove(fen) {
        if (!this.isReady || this.isThinking) return;
        
        this.isThinking = true;
        
        // Set position
        this._send(`position fen ${fen}`);
        
        // Start search with depth and time limits
        this._send(`go depth ${this.settings.depth} movetime ${this.settings.moveTime}`);
    }
    
    /**
     * Request AI move using move history instead of FEN
     * @param {Array} moves - Array of UCI move strings
     */
    requestMoveFromHistory(moves = []) {
        console.log('requestMoveFromHistory called:', {
            isReady: this.isReady,
            isThinking: this.isThinking,
            movesCount: moves.length
        });
        
        if (!this.isReady) return;
        if (this.isThinking) return;
        
        // Cancel any pending evaluation
        this.isEvaluating = false;
        this.isThinking = true;
        console.log('isThinking set to true for AI move');
        
        // Set position from start with moves
        if (moves.length > 0) {
            this._send(`position startpos moves ${moves.join(' ')}`);
        } else {
            this._send('position startpos');
        }
        
        // Start search
        this._send(`go depth ${this.settings.depth} movetime ${this.settings.moveTime}`);
    }
    
    /**
     * Request position evaluation only (not for making a move)
     * The bestmove from this request will be ignored
     * @param {string} fen - FEN string of current position
     */
    requestEvaluation(fen) {
        // Don't request if not ready, already thinking, or already evaluating
        if (!this.isReady) return;
        if (this.isThinking) return;
        if (this.isEvaluating) return;
        
        this.isEvaluating = true;
        
        // Set position and request shallow search for evaluation
        this._send(`position fen ${fen}`);
        this._send('go depth 12');
    }
    
    /**
     * Parse UCI move string to move object
     * @param {string} uciMove - Move in UCI format (e.g., 'e2e4', 'e7e8q')
     * @returns {object} Move object with from, to, promotion
     */
    _parseUCIMove(uciMove) {
        const files = 'abcdefgh';
        
        const fromCol = files.indexOf(uciMove[0]);
        const fromRow = parseInt(uciMove[1]) - 1;
        const toCol = files.indexOf(uciMove[2]);
        const toRow = parseInt(uciMove[3]) - 1;
        
        const move = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            uci: uciMove
        };
        
        // Check for promotion
        if (uciMove.length > 4) {
            move.promotion = uciMove[4];
        }
        
        return move;
    }
    
    /**
     * Convert internal move to UCI format
     * @param {object} from - {row, col}
     * @param {object} to - {row, col}
     * @param {string} promotion - Optional promotion piece
     * @returns {string} UCI move string
     */
    static toUCI(from, to, promotion = null) {
        const files = 'abcdefgh';
        let uci = files[from.col] + (from.row + 1) + files[to.col] + (to.row + 1);
        if (promotion) {
            uci += promotion;
        }
        return uci;
    }
    
    /**
     * Stop current search
     */
    stop() {
        if (this.isThinking) {
            this._send('stop');
        }
    }
    
    /**
     * Reset engine for new game
     */
    newGame() {
        // Reset flags
        this.isThinking = false;
        this.isEvaluating = false;
        
        this._send('ucinewgame');
        this._send('isready');
    }
    
    /**
     * Cleanup and terminate engine
     */
    destroy() {
        if (this.engine) {
            this._send('quit');
            this.engine.terminate();
            this.engine = null;
        }
        this.isReady = false;
    }
}

// Make available globally
window.StockfishAI = StockfishAI;
