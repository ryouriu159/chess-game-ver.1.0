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
        this.isReady = false;
        this.isThinking = false;
        this.onBestMove = null;
        this.onReady = null;
        this.onError = null;
        
        // AI Settings
        this.settings = {
            enabled: false,
            playerColor: 'w',  // Human plays as white
            skillLevel: 10,    // 0-20 (Stockfish skill level)
            depth: 15,         // Search depth
            moveTime: 1000     // Time to think in ms
        };
        
        // Difficulty presets
        this.difficultyPresets = {
            beginner: { skillLevel: 1, depth: 5, moveTime: 500 },
            easy: { skillLevel: 5, depth: 8, moveTime: 800 },
            medium: { skillLevel: 10, depth: 12, moveTime: 1000 },
            hard: { skillLevel: 15, depth: 15, moveTime: 1500 },
            expert: { skillLevel: 20, depth: 20, moveTime: 2000 }
        };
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
            this.isThinking = false;
            const parts = message.split(' ');
            const bestMove = parts[1];
            
            if (bestMove && bestMove !== '(none)' && this.onBestMove) {
                const move = this._parseUCIMove(bestMove);
                this.onBestMove(move);
            }
        }
        // Can also handle 'info' messages for search progress if needed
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
     * @param {string} difficulty - 'beginner', 'easy', 'medium', 'hard', 'expert'
     */
    setDifficulty(difficulty) {
        const preset = this.difficultyPresets[difficulty];
        if (preset) {
            this.settings.skillLevel = preset.skillLevel;
            this.settings.depth = preset.depth;
            this.settings.moveTime = preset.moveTime;
            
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
        if (!this.isReady || this.isThinking) return;
        
        this.isThinking = true;
        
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
