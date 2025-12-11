/**
 * =========================================================
 * GRANDMASTER'S ARENA - AAA Quality 3D Chess Game
 * =========================================================
 * A visually stunning chess game built with Three.js
 * Featuring procedural graphics, post-processing effects,
 * particle systems, and synthesized audio.
 * 
 * Author: Claude (Anthropic)
 * =========================================================
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// =========================================================
// CONSTANTS & CONFIGURATION
// =========================================================

const CONFIG = {
    // Board dimensions
    BOARD_SIZE: 8,
    SQUARE_SIZE: 1,
    BOARD_THICKNESS: 0.3,
    
    // Camera settings
    CAMERA_FOV: 45,
    CAMERA_NEAR: 0.1,
    CAMERA_FAR: 100,
    CAMERA_POSITION: { x: 0, y: 10, z: 10 },
    
    // Animation settings
    MOVE_DURATION: 0.6,
    HOVER_HEIGHT: 0.8,
    
    // Bloom settings
    BLOOM_STRENGTH: 0.5,
    BLOOM_RADIUS: 0.4,
    BLOOM_THRESHOLD: 0.85,
    
    // Particle settings
    CAPTURE_PARTICLES: 80,
    BACKGROUND_PARTICLES: 500,
    
    // Colors
    COLORS: {
        WHITE_PIECE: 0xf5f5f5,
        BLACK_PIECE: 0x1a1a2e,
        WHITE_SQUARE: 0xe8e0d5,
        BLACK_SQUARE: 0x2d2d3a,
        BOARD_EDGE: 0x1a1a1a,
        HIGHLIGHT_SELECT: 0xffd700,
        HIGHLIGHT_MOVE: 0x00ff88,
        HIGHLIGHT_CAPTURE: 0xff4444,
        HIGHLIGHT_LAST_MOVE: 0x6688ff,
        BACKGROUND: 0x0a0a0f
    }
};

// Piece type constants
const PIECE_TYPES = {
    KING: 'k',
    QUEEN: 'q',
    ROOK: 'r',
    BISHOP: 'b',
    KNIGHT: 'n',
    PAWN: 'p'
};

// =========================================================
// SOUND ENGINE - Web Audio API Synthesizer
// =========================================================

class SoundEngine {
    constructor() {
        this.enabled = true;
        this.context = null;
        this.masterGain = null;
        this.initialized = false;
    }
    
    /**
     * Initialize the audio context (must be called after user interaction)
     */
    init() {
        if (this.initialized) return;
        
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.context.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
            this.enabled = false;
        }
    }
    
    /**
     * Toggle sound on/off
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
    
    /**
     * Play a synthesized sound effect
     * @param {string} type - Sound type: 'select', 'move', 'capture', 'check', 'castle'
     */
    play(type) {
        if (!this.enabled || !this.initialized) return;
        
        // Resume context if suspended
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
        
        const now = this.context.currentTime;
        
        switch (type) {
            case 'select':
                this._playSelect(now);
                break;
            case 'move':
                this._playMove(now);
                break;
            case 'capture':
                this._playCapture(now);
                break;
            case 'check':
                this._playCheck(now);
                break;
            case 'castle':
                this._playCastle(now);
                break;
            case 'promotion':
                this._playPromotion(now);
                break;
            case 'gameOver':
                this._playGameOver(now);
                break;
        }
    }
    
    /**
     * High-pitched click for piece selection
     */
    _playSelect(time) {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, time);
        osc.frequency.exponentialRampToValueAtTime(1760, time + 0.05);
        
        gain.gain.setValueAtTime(0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start(time);
        osc.stop(time + 0.1);
    }
    
    /**
     * Wooden thud for piece movement
     */
    _playMove(time) {
        // Low thud
        const osc1 = this.context.createOscillator();
        const gain1 = this.context.createGain();
        
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(150, time);
        osc1.frequency.exponentialRampToValueAtTime(80, time + 0.15);
        
        gain1.gain.setValueAtTime(0.4, time);
        gain1.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
        
        osc1.connect(gain1);
        gain1.connect(this.masterGain);
        
        osc1.start(time);
        osc1.stop(time + 0.15);
        
        // Click component
        const osc2 = this.context.createOscillator();
        const gain2 = this.context.createGain();
        
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(400, time);
        
        gain2.gain.setValueAtTime(0.1, time);
        gain2.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        
        osc2.connect(gain2);
        gain2.connect(this.masterGain);
        
        osc2.start(time);
        osc2.stop(time + 0.03);
    }
    
    /**
     * Impact sound for capturing a piece
     */
    _playCapture(time) {
        // Noise burst for impact
        const bufferSize = this.context.sampleRate * 0.2;
        const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
        }
        
        const noise = this.context.createBufferSource();
        noise.buffer = buffer;
        
        const noiseGain = this.context.createGain();
        noiseGain.gain.setValueAtTime(0.3, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
        
        // Filter for character
        const filter = this.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, time);
        filter.frequency.exponentialRampToValueAtTime(200, time + 0.2);
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.masterGain);
        
        noise.start(time);
        
        // Low boom
        const osc = this.context.createOscillator();
        const oscGain = this.context.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, time);
        osc.frequency.exponentialRampToValueAtTime(50, time + 0.3);
        
        oscGain.gain.setValueAtTime(0.4, time);
        oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
        
        osc.connect(oscGain);
        oscGain.connect(this.masterGain);
        
        osc.start(time);
        osc.stop(time + 0.3);
    }
    
    /**
     * Warning tone for check
     */
    _playCheck(time) {
        const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
        
        frequencies.forEach((freq, i) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time + i * 0.1);
            
            gain.gain.setValueAtTime(0, time + i * 0.1);
            gain.gain.linearRampToValueAtTime(0.2, time + i * 0.1 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, time + i * 0.1 + 0.3);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(time + i * 0.1);
            osc.stop(time + i * 0.1 + 0.3);
        });
    }
    
    /**
     * Castling sound (two moves)
     */
    _playCastle(time) {
        this._playMove(time);
        this._playMove(time + 0.15);
    }
    
    /**
     * Promotion fanfare
     */
    _playPromotion(time) {
        const frequencies = [392, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
        
        frequencies.forEach((freq, i) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time + i * 0.08);
            
            gain.gain.setValueAtTime(0.15, time + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, time + i * 0.08 + 0.4);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(time + i * 0.08);
            osc.stop(time + i * 0.08 + 0.4);
        });
    }
    
    /**
     * Game over sound
     */
    _playGameOver(time) {
        const frequencies = [523.25, 392, 329.63, 261.63]; // Descending
        
        frequencies.forEach((freq, i) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, time + i * 0.2);
            
            gain.gain.setValueAtTime(0.1, time + i * 0.2);
            gain.gain.exponentialRampToValueAtTime(0.001, time + i * 0.2 + 0.5);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start(time + i * 0.2);
            osc.stop(time + i * 0.2 + 0.5);
        });
    }
}

// =========================================================
// CHESS LOGIC ENGINE
// =========================================================

class ChessEngine {
    constructor() {
        this.reset();
    }
    
    /**
     * Reset the game to initial state
     */
    reset() {
        // Board representation: 8x8 array, null = empty
        // Piece format: { type: 'k', color: 'w' }
        this.board = this._createInitialBoard();
        this.currentPlayer = 'w';
        this.moveHistory = [];
        this.capturedPieces = { w: [], b: [] };
        
        // Castling rights
        this.castlingRights = {
            w: { kingSide: true, queenSide: true },
            b: { kingSide: true, queenSide: true }
        };
        
        // En passant target square
        this.enPassantTarget = null;
        
        // Game state
        this.isCheck = false;
        this.isCheckmate = false;
        this.isStalemate = false;
        this.isDraw = false;
        
        // Half-move clock for 50-move rule
        this.halfMoveClock = 0;
        
        // Full move number
        this.fullMoveNumber = 1;
    }
    
    /**
     * Create the initial chess board setup
     */
    _createInitialBoard() {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Set up pawns
        for (let i = 0; i < 8; i++) {
            board[1][i] = { type: 'p', color: 'w' };
            board[6][i] = { type: 'p', color: 'b' };
        }
        
        // Set up back rank pieces
        const backRank = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
        for (let i = 0; i < 8; i++) {
            board[0][i] = { type: backRank[i], color: 'w' };
            board[7][i] = { type: backRank[i], color: 'b' };
        }
        
        return board;
    }
    
    /**
     * Get piece at position
     */
    getPiece(row, col) {
        if (row < 0 || row > 7 || col < 0 || col > 7) return null;
        return this.board[row][col];
    }
    
    /**
     * Set piece at position
     */
    setPiece(row, col, piece) {
        this.board[row][col] = piece;
    }
    
    /**
     * Find king position for a color
     */
    findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'k' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }
    
    /**
     * Check if a square is attacked by enemy pieces
     */
    isSquareAttacked(row, col, byColor) {
        // Check pawn attacks
        const pawnDir = byColor === 'w' ? -1 : 1;
        const pawnRow = row + pawnDir;
        if (pawnRow >= 0 && pawnRow <= 7) {
            for (const dc of [-1, 1]) {
                const c = col + dc;
                if (c >= 0 && c <= 7) {
                    const piece = this.board[pawnRow][c];
                    if (piece && piece.type === 'p' && piece.color === byColor) {
                        return true;
                    }
                }
            }
        }
        
        // Check knight attacks
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        for (const [dr, dc] of knightMoves) {
            const r = row + dr, c = col + dc;
            if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                const piece = this.board[r][c];
                if (piece && piece.type === 'n' && piece.color === byColor) {
                    return true;
                }
            }
        }
        
        // Check king attacks
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const r = row + dr, c = col + dc;
                if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                    const piece = this.board[r][c];
                    if (piece && piece.type === 'k' && piece.color === byColor) {
                        return true;
                    }
                }
            }
        }
        
        // Check sliding pieces (rook, bishop, queen)
        const directions = [
            // Rook/Queen directions
            [-1, 0], [1, 0], [0, -1], [0, 1],
            // Bishop/Queen directions
            [-1, -1], [-1, 1], [1, -1], [1, 1]
        ];
        
        for (let i = 0; i < directions.length; i++) {
            const [dr, dc] = directions[i];
            const isRookDir = i < 4;
            
            let r = row + dr, c = col + dc;
            while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                const piece = this.board[r][c];
                if (piece) {
                    if (piece.color === byColor) {
                        if (piece.type === 'q') return true;
                        if (isRookDir && piece.type === 'r') return true;
                        if (!isRookDir && piece.type === 'b') return true;
                    }
                    break;
                }
                r += dr;
                c += dc;
            }
        }
        
        return false;
    }
    
    /**
     * Check if current player is in check
     */
    isInCheck(color = this.currentPlayer) {
        const king = this.findKing(color);
        if (!king) return false;
        const enemyColor = color === 'w' ? 'b' : 'w';
        return this.isSquareAttacked(king.row, king.col, enemyColor);
    }
    
    /**
     * Get all legal moves for a piece
     */
    getLegalMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece || piece.color !== this.currentPlayer) return [];
        
        const pseudoMoves = this._getPseudoLegalMoves(row, col);
        const legalMoves = [];
        
        // Filter moves that don't leave king in check
        for (const move of pseudoMoves) {
            if (this._isMoveLegal(row, col, move.row, move.col, move.special)) {
                legalMoves.push(move);
            }
        }
        
        return legalMoves;
    }
    
    /**
     * Get pseudo-legal moves (before checking for check)
     */
    _getPseudoLegalMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        const moves = [];
        const color = piece.color;
        const enemyColor = color === 'w' ? 'b' : 'w';
        
        switch (piece.type) {
            case 'p': {
                const dir = color === 'w' ? 1 : -1;
                const startRow = color === 'w' ? 1 : 6;
                const promotionRow = color === 'w' ? 7 : 0;
                
                // Forward move
                const r1 = row + dir;
                if (r1 >= 0 && r1 <= 7 && !this.board[r1][col]) {
                    if (r1 === promotionRow) {
                        moves.push({ row: r1, col, special: 'promotion' });
                    } else {
                        moves.push({ row: r1, col });
                    }
                    
                    // Double move from start
                    if (row === startRow) {
                        const r2 = row + 2 * dir;
                        if (!this.board[r2][col]) {
                            moves.push({ row: r2, col, special: 'doublePush' });
                        }
                    }
                }
                
                // Captures
                for (const dc of [-1, 1]) {
                    const c = col + dc;
                    if (c >= 0 && c <= 7 && r1 >= 0 && r1 <= 7) {
                        const target = this.board[r1][c];
                        if (target && target.color === enemyColor) {
                            if (r1 === promotionRow) {
                                moves.push({ row: r1, col: c, special: 'promotion' });
                            } else {
                                moves.push({ row: r1, col: c });
                            }
                        }
                        // En passant
                        if (this.enPassantTarget && 
                            this.enPassantTarget.row === r1 && 
                            this.enPassantTarget.col === c) {
                            moves.push({ row: r1, col: c, special: 'enPassant' });
                        }
                    }
                }
                break;
            }
            
            case 'n': {
                const knightMoves = [
                    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
                    [1, -2], [1, 2], [2, -1], [2, 1]
                ];
                for (const [dr, dc] of knightMoves) {
                    const r = row + dr, c = col + dc;
                    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                        const target = this.board[r][c];
                        if (!target || target.color === enemyColor) {
                            moves.push({ row: r, col: c });
                        }
                    }
                }
                break;
            }
            
            case 'b': {
                const bishopDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
                this._addSlidingMoves(moves, row, col, bishopDirs, enemyColor);
                break;
            }
            
            case 'r': {
                const rookDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                this._addSlidingMoves(moves, row, col, rookDirs, enemyColor);
                break;
            }
            
            case 'q': {
                const queenDirs = [
                    [-1, 0], [1, 0], [0, -1], [0, 1],
                    [-1, -1], [-1, 1], [1, -1], [1, 1]
                ];
                this._addSlidingMoves(moves, row, col, queenDirs, enemyColor);
                break;
            }
            
            case 'k': {
                // Normal king moves
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const r = row + dr, c = col + dc;
                        if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                            const target = this.board[r][c];
                            if (!target || target.color === enemyColor) {
                                moves.push({ row: r, col: c });
                            }
                        }
                    }
                }
                
                // Castling
                if (!this.isInCheck(color)) {
                    const baseRow = color === 'w' ? 0 : 7;
                    
                    // King side
                    if (this.castlingRights[color].kingSide) {
                        if (!this.board[baseRow][5] && !this.board[baseRow][6]) {
                            if (!this.isSquareAttacked(baseRow, 5, enemyColor) &&
                                !this.isSquareAttacked(baseRow, 6, enemyColor)) {
                                moves.push({ row: baseRow, col: 6, special: 'castleKing' });
                            }
                        }
                    }
                    
                    // Queen side
                    if (this.castlingRights[color].queenSide) {
                        if (!this.board[baseRow][1] && !this.board[baseRow][2] && !this.board[baseRow][3]) {
                            if (!this.isSquareAttacked(baseRow, 2, enemyColor) &&
                                !this.isSquareAttacked(baseRow, 3, enemyColor)) {
                                moves.push({ row: baseRow, col: 2, special: 'castleQueen' });
                            }
                        }
                    }
                }
                break;
            }
        }
        
        return moves;
    }
    
    /**
     * Add sliding piece moves (bishop, rook, queen)
     */
    _addSlidingMoves(moves, row, col, directions, enemyColor) {
        for (const [dr, dc] of directions) {
            let r = row + dr, c = col + dc;
            while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
                const target = this.board[r][c];
                if (!target) {
                    moves.push({ row: r, col: c });
                } else {
                    if (target.color === enemyColor) {
                        moves.push({ row: r, col: c });
                    }
                    break;
                }
                r += dr;
                c += dc;
            }
        }
    }
    
    /**
     * Check if a move is legal (doesn't leave king in check)
     */
    _isMoveLegal(fromRow, fromCol, toRow, toCol, special) {
        // Make temporary move
        const piece = this.board[fromRow][fromCol];
        const captured = this.board[toRow][toCol];
        let enPassantCapture = null;
        
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Handle en passant capture
        if (special === 'enPassant') {
            const captureRow = piece.color === 'w' ? toRow - 1 : toRow + 1;
            enPassantCapture = this.board[captureRow][toCol];
            this.board[captureRow][toCol] = null;
        }
        
        // Handle castling
        if (special === 'castleKing') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][5] = this.board[row][7];
            this.board[row][7] = null;
        } else if (special === 'castleQueen') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][3] = this.board[row][0];
            this.board[row][0] = null;
        }
        
        // Check if king is in check
        const isLegal = !this.isInCheck(piece.color);
        
        // Undo move
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = captured;
        
        if (special === 'enPassant') {
            const captureRow = piece.color === 'w' ? toRow - 1 : toRow + 1;
            this.board[captureRow][toCol] = enPassantCapture;
        }
        
        if (special === 'castleKing') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][7] = this.board[row][5];
            this.board[row][5] = null;
        } else if (special === 'castleQueen') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][0] = this.board[row][3];
            this.board[row][3] = null;
        }
        
        return isLegal;
    }
    
    /**
     * Make a move on the board
     * @returns {object} Move result with captured piece info
     */
    makeMove(fromRow, fromCol, toRow, toCol, promotionPiece = 'q') {
        const piece = this.board[fromRow][fromCol];
        if (!piece) return null;
        
        const legalMoves = this.getLegalMoves(fromRow, fromCol);
        const move = legalMoves.find(m => m.row === toRow && m.col === toCol);
        if (!move) return null;
        
        const result = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: piece,
            captured: null,
            special: move.special,
            notation: '',
            isCheck: false,
            isCheckmate: false
        };
        
        // Handle captures
        let captured = this.board[toRow][toCol];
        
        // En passant capture
        if (move.special === 'enPassant') {
            const captureRow = piece.color === 'w' ? toRow - 1 : toRow + 1;
            captured = this.board[captureRow][toCol];
            this.board[captureRow][toCol] = null;
        }
        
        if (captured) {
            result.captured = captured;
            this.capturedPieces[piece.color].push(captured);
        }
        
        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Handle promotion
        if (move.special === 'promotion') {
            this.board[toRow][toCol] = { type: promotionPiece, color: piece.color };
            result.promotedTo = promotionPiece;
        }
        
        // Handle castling
        if (move.special === 'castleKing') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][5] = this.board[row][7];
            this.board[row][7] = null;
        } else if (move.special === 'castleQueen') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][3] = this.board[row][0];
            this.board[row][0] = null;
        }
        
        // Update castling rights
        if (piece.type === 'k') {
            this.castlingRights[piece.color].kingSide = false;
            this.castlingRights[piece.color].queenSide = false;
        } else if (piece.type === 'r') {
            const baseRow = piece.color === 'w' ? 0 : 7;
            if (fromRow === baseRow) {
                if (fromCol === 0) this.castlingRights[piece.color].queenSide = false;
                if (fromCol === 7) this.castlingRights[piece.color].kingSide = false;
            }
        }
        
        // Update en passant target
        if (move.special === 'doublePush') {
            this.enPassantTarget = { row: piece.color === 'w' ? fromRow + 1 : fromRow - 1, col: fromCol };
        } else {
            this.enPassantTarget = null;
        }
        
        // Generate notation
        result.notation = this._generateNotation(fromRow, fromCol, toRow, toCol, piece, captured, move.special, promotionPiece);
        
        // Update half-move clock
        if (piece.type === 'p' || captured) {
            this.halfMoveClock = 0;
        } else {
            this.halfMoveClock++;
        }
        
        // Switch player
        if (this.currentPlayer === 'b') {
            this.fullMoveNumber++;
        }
        this.currentPlayer = this.currentPlayer === 'w' ? 'b' : 'w';
        
        // Check for check/checkmate/stalemate
        this.isCheck = this.isInCheck();
        result.isCheck = this.isCheck;
        
        if (this._hasNoLegalMoves()) {
            if (this.isCheck) {
                this.isCheckmate = true;
                result.isCheckmate = true;
                result.notation += '#';
            } else {
                this.isStalemate = true;
                result.isStalemate = true;
            }
        } else if (this.isCheck) {
            result.notation += '+';
        }
        
        // Check for draw by 50-move rule
        if (this.halfMoveClock >= 100) {
            this.isDraw = true;
            result.isDraw = true;
        }
        
        // Add to history
        this.moveHistory.push(result);
        
        return result;
    }
    
    /**
     * Check if current player has no legal moves
     */
    _hasNoLegalMoves() {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === this.currentPlayer) {
                    if (this.getLegalMoves(row, col).length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    
    /**
     * Generate algebraic notation for a move
     */
    _generateNotation(fromRow, fromCol, toRow, toCol, piece, captured, special, promotionPiece) {
        const files = 'abcdefgh';
        const toSquare = files[toCol] + (toRow + 1);
        
        if (special === 'castleKing') return 'O-O';
        if (special === 'castleQueen') return 'O-O-O';
        
        let notation = '';
        
        if (piece.type === 'p') {
            if (captured) {
                notation = files[fromCol] + 'x' + toSquare;
            } else {
                notation = toSquare;
            }
            if (special === 'promotion') {
                notation += '=' + promotionPiece.toUpperCase();
            }
        } else {
            notation = piece.type.toUpperCase();
            
            // Check for ambiguity (multiple pieces of same type can move to same square)
            const samePieces = [];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (r === fromRow && c === fromCol) continue;
                    const p = this.board[r][c];
                    if (p && p.type === piece.type && p.color === piece.color) {
                        const moves = this._getPseudoLegalMoves(r, c);
                        if (moves.some(m => m.row === toRow && m.col === toCol)) {
                            samePieces.push({ row: r, col: c });
                        }
                    }
                }
            }
            
            if (samePieces.length > 0) {
                const sameFile = samePieces.some(p => p.col === fromCol);
                const sameRank = samePieces.some(p => p.row === fromRow);
                
                if (!sameFile) {
                    notation += files[fromCol];
                } else if (!sameRank) {
                    notation += (fromRow + 1);
                } else {
                    notation += files[fromCol] + (fromRow + 1);
                }
            }
            
            if (captured) {
                notation += 'x';
            }
            notation += toSquare;
        }
        
        return notation;
    }
    
    /**
     * Undo the last move
     */
    undoMove() {
        if (this.moveHistory.length === 0) return null;
        
        const lastMove = this.moveHistory.pop();
        
        // Restore piece
        let piece = lastMove.piece;
        if (lastMove.promotedTo) {
            piece = { type: 'p', color: piece.color };
        }
        
        this.board[lastMove.from.row][lastMove.from.col] = piece;
        
        // Handle captures
        if (lastMove.captured) {
            if (lastMove.special === 'enPassant') {
                this.board[lastMove.to.row][lastMove.to.col] = null;
                const captureRow = piece.color === 'w' ? lastMove.to.row - 1 : lastMove.to.row + 1;
                this.board[captureRow][lastMove.to.col] = lastMove.captured;
            } else {
                this.board[lastMove.to.row][lastMove.to.col] = lastMove.captured;
            }
            this.capturedPieces[piece.color].pop();
        } else {
            this.board[lastMove.to.row][lastMove.to.col] = null;
        }
        
        // Handle castling
        if (lastMove.special === 'castleKing') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][7] = this.board[row][5];
            this.board[row][5] = null;
            this.castlingRights[piece.color].kingSide = true;
        } else if (lastMove.special === 'castleQueen') {
            const row = piece.color === 'w' ? 0 : 7;
            this.board[row][0] = this.board[row][3];
            this.board[row][3] = null;
            this.castlingRights[piece.color].queenSide = true;
        }
        
        // Restore en passant target
        if (this.moveHistory.length > 0) {
            const prevMove = this.moveHistory[this.moveHistory.length - 1];
            if (prevMove.special === 'doublePush') {
                const epRow = prevMove.piece.color === 'w' ? prevMove.from.row + 1 : prevMove.from.row - 1;
                this.enPassantTarget = { row: epRow, col: prevMove.from.col };
            } else {
                this.enPassantTarget = null;
            }
        } else {
            this.enPassantTarget = null;
        }
        
        // Switch player back
        this.currentPlayer = piece.color;
        if (this.currentPlayer === 'b') {
            this.fullMoveNumber--;
        }
        
        // Reset game state
        this.isCheck = this.isInCheck();
        this.isCheckmate = false;
        this.isStalemate = false;
        
        return lastMove;
    }
}

// =========================================================
// MATERIAL FACTORY - Procedural PBR Materials
// =========================================================

class MaterialFactory {
    constructor() {
        this.materials = {};
        this._createMaterials();
    }
    
    _createMaterials() {
        // White piece material - Marble/Ceramic look
        this.materials.whitePiece = new THREE.MeshPhysicalMaterial({
            color: CONFIG.COLORS.WHITE_PIECE,
            metalness: 0.0,
            roughness: 0.15,
            clearcoat: 0.8,
            clearcoatRoughness: 0.1,
            reflectivity: 0.9,
            envMapIntensity: 1.0
        });
        
        // Black piece material - Obsidian/Dark Metal look
        this.materials.blackPiece = new THREE.MeshPhysicalMaterial({
            color: CONFIG.COLORS.BLACK_PIECE,
            metalness: 0.4,
            roughness: 0.2,
            clearcoat: 0.6,
            clearcoatRoughness: 0.15,
            reflectivity: 0.8,
            envMapIntensity: 1.2
        });
        
        // White square material
        this.materials.whiteSquare = new THREE.MeshStandardMaterial({
            color: CONFIG.COLORS.WHITE_SQUARE,
            metalness: 0.1,
            roughness: 0.4
        });
        
        // Black square material
        this.materials.blackSquare = new THREE.MeshStandardMaterial({
            color: CONFIG.COLORS.BLACK_SQUARE,
            metalness: 0.2,
            roughness: 0.35
        });
        
        // Board edge material
        this.materials.boardEdge = new THREE.MeshStandardMaterial({
            color: CONFIG.COLORS.BOARD_EDGE,
            metalness: 0.6,
            roughness: 0.3
        });
        
        // Highlight materials with emissive glow
        this.materials.highlightSelect = new THREE.MeshBasicMaterial({
            color: CONFIG.COLORS.HIGHLIGHT_SELECT,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        
        this.materials.highlightMove = new THREE.MeshBasicMaterial({
            color: CONFIG.COLORS.HIGHLIGHT_MOVE,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        
        this.materials.highlightCapture = new THREE.MeshBasicMaterial({
            color: CONFIG.COLORS.HIGHLIGHT_CAPTURE,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        
        this.materials.highlightLastMove = new THREE.MeshBasicMaterial({
            color: CONFIG.COLORS.HIGHLIGHT_LAST_MOVE,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        // Particle material
        this.materials.particle = new THREE.PointsMaterial({
            size: 0.05,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
    }
    
    get(name) {
        return this.materials[name];
    }
    
    getPieceMaterial(color) {
        return color === 'w' ? this.materials.whitePiece : this.materials.blackPiece;
    }
}

// =========================================================
// PIECE FACTORY - Procedural Chess Piece Geometry
// =========================================================

class PieceFactory {
    constructor(materialFactory) {
        this.materialFactory = materialFactory;
        this.geometries = {};
        this._createGeometries();
    }
    
    /**
     * Create all piece geometries procedurally
     */
    _createGeometries() {
        this.geometries.pawn = this._createPawnGeometry();
        this.geometries.rook = this._createRookGeometry();
        this.geometries.knight = this._createKnightGeometry();
        this.geometries.bishop = this._createBishopGeometry();
        this.geometries.queen = this._createQueenGeometry();
        this.geometries.king = this._createKingGeometry();
    }
    
    /**
     * Create a pawn geometry using lathe
     */
    _createPawnGeometry() {
        const points = [];
        
        // Base
        points.push(new THREE.Vector2(0.3, 0));
        points.push(new THREE.Vector2(0.32, 0.02));
        points.push(new THREE.Vector2(0.32, 0.05));
        points.push(new THREE.Vector2(0.25, 0.1));
        
        // Stem
        points.push(new THREE.Vector2(0.12, 0.2));
        points.push(new THREE.Vector2(0.1, 0.35));
        
        // Collar
        points.push(new THREE.Vector2(0.15, 0.38));
        points.push(new THREE.Vector2(0.15, 0.42));
        points.push(new THREE.Vector2(0.1, 0.45));
        
        // Head
        points.push(new THREE.Vector2(0.18, 0.52));
        points.push(new THREE.Vector2(0.2, 0.6));
        points.push(new THREE.Vector2(0.18, 0.68));
        points.push(new THREE.Vector2(0.12, 0.73));
        points.push(new THREE.Vector2(0, 0.75));
        
        const geometry = new THREE.LatheGeometry(points, 24);
        geometry.computeVertexNormals();
        return geometry;
    }
    
    /**
     * Create a rook geometry
     */
    _createRookGeometry() {
        const points = [];
        
        // Base
        points.push(new THREE.Vector2(0.35, 0));
        points.push(new THREE.Vector2(0.37, 0.02));
        points.push(new THREE.Vector2(0.37, 0.06));
        points.push(new THREE.Vector2(0.28, 0.1));
        
        // Tower body
        points.push(new THREE.Vector2(0.22, 0.15));
        points.push(new THREE.Vector2(0.2, 0.5));
        
        // Top rim
        points.push(new THREE.Vector2(0.25, 0.52));
        points.push(new THREE.Vector2(0.28, 0.55));
        points.push(new THREE.Vector2(0.28, 0.7));
        points.push(new THREE.Vector2(0.25, 0.72));
        points.push(new THREE.Vector2(0, 0.72));
        
        const bodyGeometry = new THREE.LatheGeometry(points, 24);
        
        // Add battlements
        const group = new THREE.Group();
        const body = new THREE.Mesh(bodyGeometry);
        group.add(body);
        
        // Create battlement notches
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const notch = new THREE.BoxGeometry(0.15, 0.15, 0.12);
            const notchMesh = new THREE.Mesh(notch);
            notchMesh.position.set(
                Math.cos(angle) * 0.21,
                0.65,
                Math.sin(angle) * 0.21
            );
            notchMesh.rotation.y = -angle;
            
            // Subtract notch using CSG would be ideal, but we'll add raised parts instead
        }
        
        bodyGeometry.computeVertexNormals();
        return bodyGeometry;
    }
    
    /**
     * Create a knight geometry (horse head)
     */
    _createKnightGeometry() {
        const group = new THREE.Group();
        
        // Base
        const basePoints = [];
        basePoints.push(new THREE.Vector2(0.35, 0));
        basePoints.push(new THREE.Vector2(0.37, 0.02));
        basePoints.push(new THREE.Vector2(0.37, 0.06));
        basePoints.push(new THREE.Vector2(0.28, 0.1));
        basePoints.push(new THREE.Vector2(0.2, 0.15));
        basePoints.push(new THREE.Vector2(0.18, 0.25));
        basePoints.push(new THREE.Vector2(0, 0.25));
        
        const baseGeometry = new THREE.LatheGeometry(basePoints, 24);
        
        // Horse head using extruded shape
        const headShape = new THREE.Shape();
        
        // Create horse head profile
        headShape.moveTo(0, 0.25);
        headShape.lineTo(0.1, 0.3);
        headShape.lineTo(0.15, 0.45);
        headShape.lineTo(0.2, 0.55);
        headShape.lineTo(0.25, 0.75);
        headShape.lineTo(0.15, 0.85);
        headShape.lineTo(0.08, 0.9);
        headShape.lineTo(-0.05, 0.88);
        
        // Muzzle
        headShape.lineTo(-0.15, 0.82);
        headShape.lineTo(-0.2, 0.75);
        headShape.lineTo(-0.15, 0.7);
        
        // Neck back
        headShape.lineTo(-0.1, 0.55);
        headShape.lineTo(-0.08, 0.4);
        headShape.lineTo(-0.05, 0.3);
        headShape.lineTo(0, 0.25);
        
        const extrudeSettings = {
            depth: 0.2,
            bevelEnabled: true,
            bevelThickness: 0.05,
            bevelSize: 0.05,
            bevelSegments: 3
        };
        
        const headGeometry = new THREE.ExtrudeGeometry(headShape, extrudeSettings);
        headGeometry.translate(0, 0, -0.1);
        
        // Merge geometries
        const mergedGeometry = new THREE.BufferGeometry();
        
        // Combine base and head (simplified approach)
        baseGeometry.computeVertexNormals();
        headGeometry.computeVertexNormals();
        
        return headGeometry; // Simplified - using just head for now
    }
    
    /**
     * Create a bishop geometry
     */
    _createBishopGeometry() {
        const points = [];
        
        // Base
        points.push(new THREE.Vector2(0.32, 0));
        points.push(new THREE.Vector2(0.34, 0.02));
        points.push(new THREE.Vector2(0.34, 0.05));
        points.push(new THREE.Vector2(0.26, 0.1));
        
        // Stem
        points.push(new THREE.Vector2(0.14, 0.18));
        points.push(new THREE.Vector2(0.12, 0.35));
        
        // Collar
        points.push(new THREE.Vector2(0.17, 0.38));
        points.push(new THREE.Vector2(0.17, 0.42));
        points.push(new THREE.Vector2(0.12, 0.45));
        
        // Mitre body
        points.push(new THREE.Vector2(0.18, 0.5));
        points.push(new THREE.Vector2(0.22, 0.6));
        points.push(new THREE.Vector2(0.2, 0.75));
        points.push(new THREE.Vector2(0.12, 0.88));
        points.push(new THREE.Vector2(0.05, 0.95));
        points.push(new THREE.Vector2(0, 0.98));
        
        const geometry = new THREE.LatheGeometry(points, 24);
        geometry.computeVertexNormals();
        return geometry;
    }
    
    /**
     * Create a queen geometry
     */
    _createQueenGeometry() {
        const points = [];
        
        // Base
        points.push(new THREE.Vector2(0.35, 0));
        points.push(new THREE.Vector2(0.38, 0.02));
        points.push(new THREE.Vector2(0.38, 0.06));
        points.push(new THREE.Vector2(0.28, 0.12));
        
        // Lower body
        points.push(new THREE.Vector2(0.18, 0.2));
        points.push(new THREE.Vector2(0.14, 0.35));
        
        // Collar
        points.push(new THREE.Vector2(0.2, 0.38));
        points.push(new THREE.Vector2(0.2, 0.42));
        points.push(new THREE.Vector2(0.14, 0.45));
        
        // Upper body
        points.push(new THREE.Vector2(0.2, 0.5));
        points.push(new THREE.Vector2(0.24, 0.65));
        points.push(new THREE.Vector2(0.22, 0.8));
        
        // Crown
        points.push(new THREE.Vector2(0.18, 0.85));
        points.push(new THREE.Vector2(0.22, 0.88));
        points.push(new THREE.Vector2(0.2, 0.95));
        points.push(new THREE.Vector2(0.08, 1.02));
        points.push(new THREE.Vector2(0, 1.05));
        
        const geometry = new THREE.LatheGeometry(points, 24);
        geometry.computeVertexNormals();
        return geometry;
    }
    
    /**
     * Create a king geometry
     */
    _createKingGeometry() {
        const points = [];
        
        // Base
        points.push(new THREE.Vector2(0.38, 0));
        points.push(new THREE.Vector2(0.4, 0.02));
        points.push(new THREE.Vector2(0.4, 0.06));
        points.push(new THREE.Vector2(0.3, 0.12));
        
        // Lower body
        points.push(new THREE.Vector2(0.2, 0.2));
        points.push(new THREE.Vector2(0.16, 0.38));
        
        // Collar
        points.push(new THREE.Vector2(0.22, 0.42));
        points.push(new THREE.Vector2(0.22, 0.46));
        points.push(new THREE.Vector2(0.16, 0.5));
        
        // Upper body
        points.push(new THREE.Vector2(0.22, 0.55));
        points.push(new THREE.Vector2(0.25, 0.7));
        points.push(new THREE.Vector2(0.22, 0.85));
        
        // Crown base
        points.push(new THREE.Vector2(0.18, 0.9));
        points.push(new THREE.Vector2(0.1, 0.92));
        
        // Cross stem starts here
        points.push(new THREE.Vector2(0.05, 0.95));
        points.push(new THREE.Vector2(0.05, 1.0));
        points.push(new THREE.Vector2(0, 1.0));
        
        const bodyGeometry = new THREE.LatheGeometry(points, 24);
        
        // Create cross on top
        const crossVertical = new THREE.BoxGeometry(0.06, 0.25, 0.06);
        const crossHorizontal = new THREE.BoxGeometry(0.18, 0.06, 0.06);
        
        const crossVertMesh = new THREE.Mesh(crossVertical);
        crossVertMesh.position.y = 1.1;
        
        const crossHorzMesh = new THREE.Mesh(crossHorizontal);
        crossHorzMesh.position.y = 1.15;
        
        // For simplicity, we'll return just the body
        bodyGeometry.computeVertexNormals();
        return bodyGeometry;
    }
    
    /**
     * Create a chess piece mesh
     */
    createPiece(type, color) {
        let geometry;
        
        switch (type) {
            case 'p': geometry = this.geometries.pawn; break;
            case 'r': geometry = this.geometries.rook; break;
            case 'n': geometry = this.geometries.knight; break;
            case 'b': geometry = this.geometries.bishop; break;
            case 'q': geometry = this.geometries.queen; break;
            case 'k': geometry = this.geometries.king; break;
            default: return null;
        }
        
        const material = this.materialFactory.getPieceMaterial(color);
        const mesh = new THREE.Mesh(geometry.clone(), material.clone());
        
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Store piece data
        mesh.userData = { type, color, isChessPiece: true };
        
        // Add cross for king
        if (type === 'k') {
            const crossGroup = new THREE.Group();
            const crossMaterial = material.clone();
            
            const crossVertical = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.25, 0.06),
                crossMaterial
            );
            crossVertical.position.y = 1.1;
            crossVertical.castShadow = true;
            
            const crossHorizontal = new THREE.Mesh(
                new THREE.BoxGeometry(0.18, 0.06, 0.06),
                crossMaterial
            );
            crossHorizontal.position.y = 1.15;
            crossHorizontal.castShadow = true;
            
            crossGroup.add(crossVertical);
            crossGroup.add(crossHorizontal);
            mesh.add(crossGroup);
        }
        
        // Add base for knight
        if (type === 'n') {
            const basePoints = [];
            basePoints.push(new THREE.Vector2(0.35, 0));
            basePoints.push(new THREE.Vector2(0.37, 0.02));
            basePoints.push(new THREE.Vector2(0.37, 0.06));
            basePoints.push(new THREE.Vector2(0.28, 0.1));
            basePoints.push(new THREE.Vector2(0.2, 0.15));
            basePoints.push(new THREE.Vector2(0.18, 0.25));
            basePoints.push(new THREE.Vector2(0, 0.25));
            
            const baseGeometry = new THREE.LatheGeometry(basePoints, 24);
            const baseMesh = new THREE.Mesh(baseGeometry, material.clone());
            baseMesh.castShadow = true;
            mesh.add(baseMesh);
        }
        
        return mesh;
    }
}

// =========================================================
// PARTICLE SYSTEM - Visual Effects
// =========================================================

class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particleSystems = [];
    }
    
    /**
     * Create capture explosion effect
     */
    createCaptureEffect(position, color) {
        const particleCount = CONFIG.CAPTURE_PARTICLES;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        const colors = new Float32Array(particleCount * 3);
        
        const baseColor = new THREE.Color(color === 'w' ? 0xffffff : 0x4444ff);
        const accentColor = new THREE.Color(0xffd700);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = position.x;
            positions[i * 3 + 1] = position.y + 0.5;
            positions[i * 3 + 2] = position.z;
            
            // Random velocity in sphere
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 2 + Math.random() * 3;
            
            velocities.push({
                x: Math.sin(phi) * Math.cos(theta) * speed,
                y: Math.cos(phi) * speed * 0.5 + 2,
                z: Math.sin(phi) * Math.sin(theta) * speed
            });
            
            // Mix colors
            const mixedColor = baseColor.clone().lerp(accentColor, Math.random() * 0.5);
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.08,
            vertexColors: true,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
        
        const system = {
            particles,
            velocities,
            age: 0,
            maxAge: 1.5,
            gravity: -9.8
        };
        
        this.particleSystems.push(system);
    }
    
    /**
     * Create background ambient particles
     */
    createBackgroundParticles() {
        const particleCount = CONFIG.BACKGROUND_PARTICLES;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 40;
            positions[i * 3 + 1] = Math.random() * 20 - 5;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
            
            // Subtle colors
            const brightness = 0.3 + Math.random() * 0.4;
            colors[i * 3] = brightness * 0.8;
            colors[i * 3 + 1] = brightness * 0.9;
            colors[i * 3 + 2] = brightness;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.03,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.backgroundParticles = new THREE.Points(geometry, material);
        this.scene.add(this.backgroundParticles);
    }
    
    /**
     * Update all particle systems
     */
    update(deltaTime) {
        // Update capture effects
        for (let i = this.particleSystems.length - 1; i >= 0; i--) {
            const system = this.particleSystems[i];
            system.age += deltaTime;
            
            if (system.age >= system.maxAge) {
                this.scene.remove(system.particles);
                system.particles.geometry.dispose();
                system.particles.material.dispose();
                this.particleSystems.splice(i, 1);
                continue;
            }
            
            const positions = system.particles.geometry.attributes.position.array;
            
            for (let j = 0; j < system.velocities.length; j++) {
                const vel = system.velocities[j];
                
                // Apply gravity
                vel.y += system.gravity * deltaTime;
                
                // Update position
                positions[j * 3] += vel.x * deltaTime;
                positions[j * 3 + 1] += vel.y * deltaTime;
                positions[j * 3 + 2] += vel.z * deltaTime;
                
                // Damping
                vel.x *= 0.98;
                vel.z *= 0.98;
            }
            
            system.particles.geometry.attributes.position.needsUpdate = true;
            
            // Fade out
            const progress = system.age / system.maxAge;
            system.particles.material.opacity = 1 - progress;
        }
        
        // Animate background particles
        if (this.backgroundParticles) {
            const positions = this.backgroundParticles.geometry.attributes.position.array;
            const time = Date.now() * 0.0001;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(time + positions[i] * 0.1) * 0.002;
            }
            
            this.backgroundParticles.geometry.attributes.position.needsUpdate = true;
            this.backgroundParticles.rotation.y += deltaTime * 0.02;
        }
    }
}

// =========================================================
// ANIMATION SYSTEM - Smooth Piece Movement
// =========================================================

class AnimationSystem {
    constructor() {
        this.animations = [];
    }
    
    /**
     * Easing function - ease in out cubic
     */
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    /**
     * Easing function - ease out bounce
     */
    easeOutBounce(t) {
        const n1 = 7.5625;
        const d1 = 2.75;
        
        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    }
    
    /**
     * Animate piece movement
     */
    animateMove(piece, fromPos, toPos, duration, onComplete) {
        const animation = {
            piece,
            startPos: fromPos.clone(),
            endPos: toPos.clone(),
            duration,
            elapsed: 0,
            onComplete,
            phase: 'lift' // lift, move, drop
        };
        
        this.animations.push(animation);
    }
    
    /**
     * Update all animations
     */
    update(deltaTime) {
        for (let i = this.animations.length - 1; i >= 0; i--) {
            const anim = this.animations[i];
            anim.elapsed += deltaTime;
            
            const progress = Math.min(anim.elapsed / anim.duration, 1);
            
            // Lift phase (0-0.2)
            // Move phase (0.2-0.8)
            // Drop phase (0.8-1.0)
            
            let x, y, z;
            
            if (progress < 0.2) {
                // Lift
                const liftProgress = progress / 0.2;
                const eased = this.easeInOutCubic(liftProgress);
                x = anim.startPos.x;
                y = anim.startPos.y + CONFIG.HOVER_HEIGHT * eased;
                z = anim.startPos.z;
            } else if (progress < 0.8) {
                // Move horizontally while hovering
                const moveProgress = (progress - 0.2) / 0.6;
                const eased = this.easeInOutCubic(moveProgress);
                x = anim.startPos.x + (anim.endPos.x - anim.startPos.x) * eased;
                y = anim.startPos.y + CONFIG.HOVER_HEIGHT;
                z = anim.startPos.z + (anim.endPos.z - anim.startPos.z) * eased;
            } else {
                // Drop with bounce
                const dropProgress = (progress - 0.8) / 0.2;
                const eased = this.easeOutBounce(dropProgress);
                x = anim.endPos.x;
                y = anim.startPos.y + CONFIG.HOVER_HEIGHT * (1 - eased);
                z = anim.endPos.z;
            }
            
            anim.piece.position.set(x, y, z);
            
            if (progress >= 1) {
                anim.piece.position.copy(anim.endPos);
                if (anim.onComplete) anim.onComplete();
                this.animations.splice(i, 1);
            }
        }
    }
    
    /**
     * Check if animations are running
     */
    isAnimating() {
        return this.animations.length > 0;
    }
}

// =========================================================
// BOARD MANAGER - 3D Chess Board
// =========================================================

class BoardManager {
    constructor(scene, materialFactory) {
        this.scene = scene;
        this.materialFactory = materialFactory;
        this.boardGroup = new THREE.Group();
        this.highlightGroup = new THREE.Group();
        this.squares = [];
        this.highlights = [];
        
        this._createBoard();
        this.scene.add(this.boardGroup);
        this.scene.add(this.highlightGroup);
    }
    
    /**
     * Create the chess board
     */
    _createBoard() {
        const size = CONFIG.SQUARE_SIZE;
        const boardSize = CONFIG.BOARD_SIZE;
        const thickness = CONFIG.BOARD_THICKNESS;
        
        // Create board base
        const baseGeometry = new THREE.BoxGeometry(
            boardSize * size + 0.6,
            thickness,
            boardSize * size + 0.6
        );
        const baseMesh = new THREE.Mesh(baseGeometry, this.materialFactory.get('boardEdge'));
        baseMesh.position.y = -thickness / 2;
        baseMesh.receiveShadow = true;
        this.boardGroup.add(baseMesh);
        
        // Create rim
        const rimGeometry = new THREE.BoxGeometry(
            boardSize * size + 0.8,
            thickness + 0.1,
            boardSize * size + 0.8
        );
        const rimMesh = new THREE.Mesh(rimGeometry, this.materialFactory.get('boardEdge'));
        rimMesh.position.y = -thickness / 2 - 0.05;
        rimMesh.receiveShadow = true;
        this.boardGroup.add(rimMesh);
        
        // Create squares
        const squareGeometry = new THREE.BoxGeometry(size * 0.98, 0.05, size * 0.98);
        
        for (let row = 0; row < boardSize; row++) {
            this.squares[row] = [];
            for (let col = 0; col < boardSize; col++) {
                const isWhite = (row + col) % 2 === 1;
                const material = isWhite 
                    ? this.materialFactory.get('whiteSquare').clone()
                    : this.materialFactory.get('blackSquare').clone();
                
                const square = new THREE.Mesh(squareGeometry, material);
                square.position.set(
                    (col - 3.5) * size,
                    0.025,
                    (row - 3.5) * size
                );
                square.receiveShadow = true;
                square.userData = { row, col, isSquare: true };
                
                this.squares[row][col] = square;
                this.boardGroup.add(square);
            }
        }
        
        // Create highlight planes
        const highlightGeometry = new THREE.PlaneGeometry(size * 0.95, size * 0.95);
        highlightGeometry.rotateX(-Math.PI / 2);
        
        for (let row = 0; row < boardSize; row++) {
            this.highlights[row] = [];
            for (let col = 0; col < boardSize; col++) {
                const highlight = new THREE.Mesh(
                    highlightGeometry,
                    this.materialFactory.get('highlightSelect').clone()
                );
                highlight.position.set(
                    (col - 3.5) * size,
                    0.06,
                    (row - 3.5) * size
                );
                highlight.visible = false;
                this.highlights[row][col] = highlight;
                this.highlightGroup.add(highlight);
            }
        }
    }
    
    /**
     * Clear all highlights
     */
    clearHighlights() {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                this.highlights[row][col].visible = false;
            }
        }
    }
    
    /**
     * Highlight selected piece square
     */
    highlightSelected(row, col) {
        const highlight = this.highlights[row][col];
        highlight.material = this.materialFactory.get('highlightSelect').clone();
        highlight.visible = true;
    }
    
    /**
     * Highlight valid move squares
     */
    highlightMoves(moves, board) {
        for (const move of moves) {
            const highlight = this.highlights[move.row][move.col];
            const isCapture = board[move.row][move.col] || move.special === 'enPassant';
            highlight.material = isCapture 
                ? this.materialFactory.get('highlightCapture').clone()
                : this.materialFactory.get('highlightMove').clone();
            highlight.visible = true;
        }
    }
    
    /**
     * Highlight last move
     */
    highlightLastMove(from, to) {
        const fromHighlight = this.highlights[from.row][from.col];
        const toHighlight = this.highlights[to.row][to.col];
        
        fromHighlight.material = this.materialFactory.get('highlightLastMove').clone();
        fromHighlight.visible = true;
        
        toHighlight.material = this.materialFactory.get('highlightLastMove').clone();
        toHighlight.visible = true;
    }
    
    /**
     * Convert board position to world coordinates
     */
    boardToWorld(row, col) {
        return new THREE.Vector3(
            (col - 3.5) * CONFIG.SQUARE_SIZE,
            0,
            (row - 3.5) * CONFIG.SQUARE_SIZE
        );
    }
    
    /**
     * Get square from raycaster intersection
     */
    getSquareFromIntersection(intersects) {
        for (const intersect of intersects) {
            if (intersect.object.userData.isSquare) {
                return {
                    row: intersect.object.userData.row,
                    col: intersect.object.userData.col
                };
            }
            if (intersect.object.userData.isChessPiece) {
                // Find which square this piece is on
                const pos = intersect.object.position;
                const col = Math.round(pos.x / CONFIG.SQUARE_SIZE + 3.5);
                const row = Math.round(pos.z / CONFIG.SQUARE_SIZE + 3.5);
                return { row, col };
            }
        }
        return null;
    }
}

// =========================================================
// GAME MANAGER - Main Game Controller
// =========================================================

class GameManager {
    constructor() {
        this.initThree();
        this.initComponents();
        this.initEventListeners();
        this.setupScene();
        this.createInitialPieces();
        this.startGameLoop();
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 1500);
    }
    
    /**
     * Initialize Three.js renderer, scene, camera
     */
    initThree() {
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
        
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(CONFIG.COLORS.BACKGROUND);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            CONFIG.CAMERA_FOV,
            window.innerWidth / window.innerHeight,
            CONFIG.CAMERA_NEAR,
            CONFIG.CAMERA_FAR
        );
        this.camera.position.set(
            CONFIG.CAMERA_POSITION.x,
            CONFIG.CAMERA_POSITION.y,
            CONFIG.CAMERA_POSITION.z
        );
        
        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 20;
        this.controls.maxPolarAngle = Math.PI / 2.2;
        this.controls.target.set(0, 0, 0);
        
        // Post-processing
        this.composer = new EffectComposer(this.renderer);
        
        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);
        
        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            CONFIG.BLOOM_STRENGTH,
            CONFIG.BLOOM_RADIUS,
            CONFIG.BLOOM_THRESHOLD
        );
        this.composer.addPass(bloomPass);
        
        const outputPass = new OutputPass();
        this.composer.addPass(outputPass);
        
        // Raycaster
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
    }
    
    /**
     * Initialize game components
     */
    initComponents() {
        this.materialFactory = new MaterialFactory();
        this.pieceFactory = new PieceFactory(this.materialFactory);
        this.boardManager = new BoardManager(this.scene, this.materialFactory);
        this.chessEngine = new ChessEngine();
        this.soundEngine = new SoundEngine();
        this.particleSystem = new ParticleSystem(this.scene);
        this.animationSystem = new AnimationSystem();
        
        // Language system
        this.lang = new Lang();
        this.lang.loadPreference();
        this.updateLanguageButton();
        this.lang.updateDOM();
        
        // AI system
        this.ai = new StockfishAI();
        this.aiInitialized = false;
        this.aiSelectedColor = 'w';
        this.aiSelectedDifficulty = 'medium';
        this.moveHistoryUCI = []; // Store moves in UCI format for AI
        
        // Game state
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.pieces = {}; // Map of "row,col" -> mesh
        this.isFlipped = false;
        this.pendingPromotion = null;
        
        // Clock
        this.clock = new THREE.Clock();
    }
    
    /**
     * Setup scene lighting and environment
     */
    setupScene() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        
        // Main directional light (sun)
        const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
        mainLight.position.set(5, 15, 5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 1;
        mainLight.shadow.camera.far = 30;
        mainLight.shadow.camera.left = -10;
        mainLight.shadow.camera.right = 10;
        mainLight.shadow.camera.top = 10;
        mainLight.shadow.camera.bottom = -10;
        mainLight.shadow.bias = -0.001;
        this.scene.add(mainLight);
        
        // Fill light
        const fillLight = new THREE.DirectionalLight(0x8888ff, 0.3);
        fillLight.position.set(-5, 10, -5);
        this.scene.add(fillLight);
        
        // Rim light
        const rimLight = new THREE.PointLight(0xffd700, 0.5, 20);
        rimLight.position.set(0, 8, -8);
        this.scene.add(rimLight);
        
        // Ground plane for reflections
        const groundGeometry = new THREE.PlaneGeometry(50, 50);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x111115,
            metalness: 0.3,
            roughness: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -CONFIG.BOARD_THICKNESS - 0.1;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Create background particles
        this.particleSystem.createBackgroundParticles();
        
        // Create gradient background sphere
        const bgGeometry = new THREE.SphereGeometry(30, 32, 32);
        const bgMaterial = new THREE.ShaderMaterial({
            uniforms: {
                color1: { value: new THREE.Color(0x0a0a1a) },
                color2: { value: new THREE.Color(0x1a0a2a) }
            },
            vertexShader: `
                varying vec3 vPosition;
                void main() {
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 color1;
                uniform vec3 color2;
                varying vec3 vPosition;
                void main() {
                    float mixFactor = (vPosition.y + 30.0) / 60.0;
                    gl_FragColor = vec4(mix(color1, color2, mixFactor), 1.0);
                }
            `,
            side: THREE.BackSide
        });
        const bgSphere = new THREE.Mesh(bgGeometry, bgMaterial);
        this.scene.add(bgSphere);
    }
    
    /**
     * Create initial chess pieces
     */
    createInitialPieces() {
        const board = this.chessEngine.board;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece) {
                    this.createPieceMesh(row, col, piece);
                }
            }
        }
    }
    
    /**
     * Create a piece mesh at position
     */
    createPieceMesh(row, col, piece) {
        const mesh = this.pieceFactory.createPiece(piece.type, piece.color);
        if (!mesh) return;
        
        const worldPos = this.boardManager.boardToWorld(row, col);
        mesh.position.copy(worldPos);
        
        // Rotate black pieces to face opponent
        if (piece.color === 'b') {
            mesh.rotation.y = Math.PI;
        }
        
        // Store reference
        this.pieces[`${row},${col}`] = mesh;
        this.scene.add(mesh);
    }
    
    /**
     * Remove piece mesh
     */
    removePieceMesh(row, col) {
        const key = `${row},${col}`;
        const mesh = this.pieces[key];
        if (mesh) {
            this.scene.remove(mesh);
            delete this.pieces[key];
        }
    }
    
    /**
     * Get piece mesh at position
     */
    getPieceMesh(row, col) {
        return this.pieces[`${row},${col}`];
    }
    
    /**
     * Initialize event listeners
     */
    initEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.onResize());
        
        // Mouse/Touch input
        this.renderer.domElement.addEventListener('click', (e) => this.onClick(e));
        this.renderer.domElement.addEventListener('touchend', (e) => {
            if (e.touches.length === 0) {
                const touch = e.changedTouches[0];
                this.onClick({
                    clientX: touch.clientX,
                    clientY: touch.clientY
                });
            }
        });
        
        // Initialize sound on first interaction
        document.addEventListener('click', () => this.soundEngine.init(), { once: true });
        document.addEventListener('touchstart', () => this.soundEngine.init(), { once: true });
        
        // UI Buttons
        document.getElementById('btn-new-game').addEventListener('click', () => this.newGame());
        document.getElementById('btn-undo').addEventListener('click', () => this.undoMove());
        document.getElementById('btn-flip').addEventListener('click', () => this.flipBoard());
        document.getElementById('btn-sound').addEventListener('click', () => this.toggleSound());
        document.getElementById('btn-play-again').addEventListener('click', () => this.newGame());
        document.getElementById('btn-lang').addEventListener('click', () => this.toggleLanguage());
        document.getElementById('btn-ai').addEventListener('click', () => this.showAIDialog());
        
        // AI Dialog
        document.getElementById('ai-cancel').addEventListener('click', () => this.hideAIDialog());
        document.getElementById('ai-start').addEventListener('click', () => this.startAIGame());
        
        // AI Color selection
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.aiSelectedColor = btn.dataset.color;
            });
        });
        
        // AI Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.aiSelectedDifficulty = btn.dataset.difficulty;
            });
        });
        
        // Language change listener
        this.lang.onLanguageChange(() => {
            this.lang.updateDOM();
            this.updateLanguageButton();
            this.refreshUIText();
        });
        
        // Promotion dialog
        document.querySelectorAll('.promotion-piece').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pieceType = e.target.dataset.piece;
                this.completePromotion(pieceType);
            });
        });
    }
    
    /**
     * Handle window resize
     */
    onResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
        this.composer.setSize(width, height);
    }
    
    /**
     * Handle click/tap events
     */
    onClick(event) {
        if (this.animationSystem.isAnimating()) return;
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) return;
        if (this.pendingPromotion) return;
        if (this.ai.isThinking) return; // Don't allow moves while AI is thinking
        
        // Don't allow moves when it's AI's turn
        if (this.ai.settings.enabled && this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            return;
        }
        
        // Calculate mouse position
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Raycast
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        
        const square = this.boardManager.getSquareFromIntersection(intersects);
        if (!square) return;
        
        this.handleSquareClick(square.row, square.col);
    }
    
    /**
     * Handle square selection
     */
    handleSquareClick(row, col) {
        const piece = this.chessEngine.getPiece(row, col);
        
        // If no piece selected, try to select one
        if (!this.selectedSquare) {
            if (piece && piece.color === this.chessEngine.currentPlayer) {
                this.selectPiece(row, col);
            }
            return;
        }
        
        // If clicking the same square, deselect
        if (this.selectedSquare.row === row && this.selectedSquare.col === col) {
            this.deselectPiece();
            return;
        }
        
        // If clicking another piece of same color, select it instead
        if (piece && piece.color === this.chessEngine.currentPlayer) {
            this.deselectPiece();
            this.selectPiece(row, col);
            return;
        }
        
        // Try to make move
        this.tryMove(row, col);
    }
    
    /**
     * Select a piece
     */
    selectPiece(row, col) {
        this.selectedSquare = { row, col };
        this.selectedPiece = this.getPieceMesh(row, col);
        
        // Get legal moves
        const legalMoves = this.chessEngine.getLegalMoves(row, col);
        
        // Update highlights
        this.boardManager.clearHighlights();
        this.boardManager.highlightSelected(row, col);
        this.boardManager.highlightMoves(legalMoves, this.chessEngine.board);
        
        // Show last move if exists
        if (this.chessEngine.moveHistory.length > 0) {
            const lastMove = this.chessEngine.moveHistory[this.chessEngine.moveHistory.length - 1];
            this.boardManager.highlightLastMove(lastMove.from, lastMove.to);
        }
        
        this.soundEngine.play('select');
    }
    
    /**
     * Deselect current piece
     */
    deselectPiece() {
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.boardManager.clearHighlights();
        
        // Show last move
        if (this.chessEngine.moveHistory.length > 0) {
            const lastMove = this.chessEngine.moveHistory[this.chessEngine.moveHistory.length - 1];
            this.boardManager.highlightLastMove(lastMove.from, lastMove.to);
        }
    }
    
    /**
     * Try to make a move
     */
    tryMove(toRow, toCol) {
        const fromRow = this.selectedSquare.row;
        const fromCol = this.selectedSquare.col;
        
        // Check if valid move
        const legalMoves = this.chessEngine.getLegalMoves(fromRow, fromCol);
        const move = legalMoves.find(m => m.row === toRow && m.col === toCol);
        
        if (!move) {
            this.deselectPiece();
            return;
        }
        
        // Check for promotion
        if (move.special === 'promotion') {
            this.pendingPromotion = { fromRow, fromCol, toRow, toCol };
            this.showPromotionDialog();
            return;
        }
        
        this.executeMove(fromRow, fromCol, toRow, toCol);
    }
    
    /**
     * Execute a move
     */
    executeMove(fromRow, fromCol, toRow, toCol, promotionPiece = 'q') {
        const piece = this.getPieceMesh(fromRow, fromCol);
        const move = this.chessEngine.makeMove(fromRow, fromCol, toRow, toCol, promotionPiece);
        
        if (!move) return;
        
        // Store move in UCI format for AI
        const uciMove = StockfishAI.toUCI(
            { row: fromRow, col: fromCol },
            { row: toRow, col: toCol },
            move.promotedTo
        );
        this.moveHistoryUCI.push(uciMove);
        
        // Handle capture
        if (move.captured) {
            const capturedPos = move.special === 'enPassant'
                ? { row: move.captured.color === 'w' ? toRow + 1 : toRow - 1, col: toCol }
                : { row: toRow, col: toCol };
            
            const capturedMesh = this.getPieceMesh(capturedPos.row, capturedPos.col);
            if (capturedMesh) {
                const worldPos = this.boardManager.boardToWorld(capturedPos.row, capturedPos.col);
                this.particleSystem.createCaptureEffect(worldPos, move.captured.color);
                this.removePieceMesh(capturedPos.row, capturedPos.col);
            }
            this.soundEngine.play('capture');
        } else {
            this.soundEngine.play('move');
        }
        
        // Update piece position in storage
        delete this.pieces[`${fromRow},${fromCol}`];
        this.pieces[`${toRow},${toCol}`] = piece;
        
        // Animate piece movement
        const fromPos = this.boardManager.boardToWorld(fromRow, fromCol);
        const toPos = this.boardManager.boardToWorld(toRow, toCol);
        
        this.animationSystem.animateMove(piece, fromPos, toPos, CONFIG.MOVE_DURATION, () => {
            // Handle promotion mesh swap
            if (move.promotedTo) {
                this.removePieceMesh(toRow, toCol);
                this.createPieceMesh(toRow, toCol, { type: move.promotedTo, color: move.piece.color });
                this.soundEngine.play('promotion');
            }
            
            // Handle castling rook
            if (move.special === 'castleKing' || move.special === 'castleQueen') {
                this.soundEngine.play('castle');
                const row = move.piece.color === 'w' ? 0 : 7;
                if (move.special === 'castleKing') {
                    this.animateCastlingRook(row, 7, 5);
                } else {
                    this.animateCastlingRook(row, 0, 3);
                }
            }
            
            // Check for check sound
            if (move.isCheck && !move.isCheckmate) {
                this.soundEngine.play('check');
            }
        });
        
        // Update UI
        this.deselectPiece();
        this.updateUI(move);
        
        // Check for game over
        if (move.isCheckmate || move.isStalemate || move.isDraw) {
            setTimeout(() => this.showGameOver(move), 500);
        } else {
            // Check if AI should move
            this.checkAITurn();
        }
    }
    
    /**
     * Animate castling rook
     */
    animateCastlingRook(row, fromCol, toCol) {
        const rook = this.getPieceMesh(row, fromCol);
        if (!rook) return;
        
        delete this.pieces[`${row},${fromCol}`];
        this.pieces[`${row},${toCol}`] = rook;
        
        const fromPos = this.boardManager.boardToWorld(row, fromCol);
        const toPos = this.boardManager.boardToWorld(row, toCol);
        
        this.animationSystem.animateMove(rook, fromPos, toPos, CONFIG.MOVE_DURATION * 0.8, null);
    }
    
    /**
     * Show promotion dialog
     */
    showPromotionDialog() {
        const dialog = document.getElementById('promotion-dialog');
        const color = this.chessEngine.currentPlayer;
        
        // Update piece symbols based on color
        const symbols = color === 'w' 
            ? ['♕', '♖', '♗', '♘']
            : ['♛', '♜', '♝', '♞'];
        
        document.querySelectorAll('.promotion-piece').forEach((btn, i) => {
            btn.textContent = symbols[i];
        });
        
        dialog.classList.add('active');
    }
    
    /**
     * Complete promotion
     */
    completePromotion(pieceType) {
        document.getElementById('promotion-dialog').classList.remove('active');
        
        if (this.pendingPromotion) {
            const { fromRow, fromCol, toRow, toCol } = this.pendingPromotion;
            this.pendingPromotion = null;
            this.executeMove(fromRow, fromCol, toRow, toCol, pieceType);
        }
    }
    
    /**
     * Update UI elements
     */
    updateUI(move) {
        const currentPlayer = this.chessEngine.currentPlayer;
        
        // Update player panels
        document.querySelector('.player-white').classList.toggle('active', currentPlayer === 'w');
        document.querySelector('.player-black').classList.toggle('active', currentPlayer === 'b');
        
        document.getElementById('white-status').textContent = currentPlayer === 'w' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        document.getElementById('black-status').textContent = currentPlayer === 'b' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        
        // Update status
        const statusDisplay = document.getElementById('game-status');
        const statusText = statusDisplay.querySelector('.status-text');
        
        if (this.chessEngine.isCheck) {
            statusDisplay.classList.add('check');
            statusText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteInCheck') : this.lang.t('blackInCheck');
        } else {
            statusDisplay.classList.remove('check');
            statusText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteToMove') : this.lang.t('blackToMove');
        }
        
        // Update move history
        this.updateMoveHistory();
        
        // Update captured pieces
        this.updateCapturedPieces();
    }
    
    /**
     * Update move history display
     */
    updateMoveHistory() {
        const moveList = document.getElementById('move-list');
        moveList.innerHTML = '';
        
        const history = this.chessEngine.moveHistory;
        
        for (let i = 0; i < history.length; i += 2) {
            const moveNum = Math.floor(i / 2) + 1;
            const whiteMove = history[i];
            const blackMove = history[i + 1];
            
            const entry = document.createElement('div');
            entry.className = 'move-entry';
            entry.innerHTML = `
                <span class="move-number">${moveNum}.</span>
                <span class="move-white">${whiteMove.notation}</span>
                <span class="move-black">${blackMove ? blackMove.notation : ''}</span>
            `;
            moveList.appendChild(entry);
        }
        
        // Scroll to bottom
        moveList.scrollTop = moveList.scrollHeight;
    }
    
    /**
     * Update captured pieces display
     */
    updateCapturedPieces() {
        const pieceSymbols = {
            p: ['♙', '♟'],
            n: ['♘', '♞'],
            b: ['♗', '♝'],
            r: ['♖', '♜'],
            q: ['♕', '♛']
        };
        
        const whiteCaptured = this.chessEngine.capturedPieces.w;
        const blackCaptured = this.chessEngine.capturedPieces.b;
        
        document.getElementById('white-captured').textContent = blackCaptured
            .map(p => pieceSymbols[p.type][1])
            .join('');
        
        document.getElementById('black-captured').textContent = whiteCaptured
            .map(p => pieceSymbols[p.type][0])
            .join('');
    }
    
    /**
     * Show game over dialog
     */
    showGameOver(move) {
        const dialog = document.getElementById('game-over-dialog');
        const title = document.getElementById('game-over-title');
        const message = document.getElementById('game-over-message');
        
        if (move.isCheckmate) {
            const winner = this.chessEngine.currentPlayer === 'w' ? 'blackWins' : 'whiteWins';
            title.textContent = this.lang.t('checkmate');
            message.textContent = this.lang.t(winner);
        } else if (move.isStalemate) {
            title.textContent = this.lang.t('stalemate');
            message.textContent = this.lang.t('drawByStalemate');
        } else if (move.isDraw) {
            title.textContent = this.lang.t('draw');
            message.textContent = this.lang.t('fiftyMoveRule');
        }
        
        this.soundEngine.play('gameOver');
        dialog.classList.add('active');
    }
    
    /**
     * Start a new game
     */
    newGame() {
        // Hide dialogs
        document.getElementById('game-over-dialog').classList.remove('active');
        document.getElementById('promotion-dialog').classList.remove('active');
        
        // Clear pieces
        for (const key in this.pieces) {
            this.scene.remove(this.pieces[key]);
        }
        this.pieces = {};
        
        // Reset engine
        this.chessEngine.reset();
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.pendingPromotion = null;
        this.moveHistoryUCI = []; // Reset UCI history for AI
        
        // Recreate pieces
        this.createInitialPieces();
        
        // Reset UI
        this.boardManager.clearHighlights();
        document.getElementById('move-list').innerHTML = '';
        document.getElementById('white-captured').textContent = '';
        document.getElementById('black-captured').textContent = '';
        
        document.querySelector('.player-white').classList.add('active');
        document.querySelector('.player-black').classList.remove('active');
        document.getElementById('white-status').textContent = this.lang.t('yourTurn');
        document.getElementById('black-status').textContent = this.lang.t('waiting');
        
        const statusDisplay = document.getElementById('game-status');
        statusDisplay.classList.remove('check');
        statusDisplay.querySelector('.status-text').textContent = this.lang.t('whiteToMove');
        
        // Reset camera if flipped
        if (this.isFlipped) {
            this.isFlipped = false;
            this.camera.position.set(
                CONFIG.CAMERA_POSITION.x,
                CONFIG.CAMERA_POSITION.y,
                CONFIG.CAMERA_POSITION.z
            );
        }
    }
    
    /**
     * Undo last move
     */
    undoMove() {
        if (this.animationSystem.isAnimating()) return;
        if (this.ai.isThinking) return; // Don't undo while AI is thinking
        
        const move = this.chessEngine.undoMove();
        if (!move) return;
        
        // Remove from UCI history
        this.moveHistoryUCI.pop();
        
        // Remove current piece at destination
        this.removePieceMesh(move.to.row, move.to.col);
        
        // Restore moved piece
        this.createPieceMesh(move.from.row, move.from.col, move.piece);
        
        // Restore captured piece
        if (move.captured) {
            const capturePos = move.special === 'enPassant'
                ? { row: move.piece.color === 'w' ? move.to.row - 1 : move.to.row + 1, col: move.to.col }
                : move.to;
            this.createPieceMesh(capturePos.row, capturePos.col, move.captured);
        }
        
        // Handle castling undo
        if (move.special === 'castleKing') {
            const row = move.piece.color === 'w' ? 0 : 7;
            this.removePieceMesh(row, 5);
            this.createPieceMesh(row, 7, { type: 'r', color: move.piece.color });
        } else if (move.special === 'castleQueen') {
            const row = move.piece.color === 'w' ? 0 : 7;
            this.removePieceMesh(row, 3);
            this.createPieceMesh(row, 0, { type: 'r', color: move.piece.color });
        }
        
        // Update UI
        this.deselectPiece();
        this.updateMoveHistory();
        this.updateCapturedPieces();
        
        const currentPlayer = this.chessEngine.currentPlayer;
        document.querySelector('.player-white').classList.toggle('active', currentPlayer === 'w');
        document.querySelector('.player-black').classList.toggle('active', currentPlayer === 'b');
        document.getElementById('white-status').textContent = currentPlayer === 'w' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        document.getElementById('black-status').textContent = currentPlayer === 'b' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        
        const statusDisplay = document.getElementById('game-status');
        if (this.chessEngine.isCheck) {
            statusDisplay.classList.add('check');
            statusDisplay.querySelector('.status-text').textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteInCheck') : this.lang.t('blackInCheck');
        } else {
            statusDisplay.classList.remove('check');
            statusDisplay.querySelector('.status-text').textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteToMove') : this.lang.t('blackToMove');
        }
        
        // Show last move highlight
        if (this.chessEngine.moveHistory.length > 0) {
            const lastMove = this.chessEngine.moveHistory[this.chessEngine.moveHistory.length - 1];
            this.boardManager.highlightLastMove(lastMove.from, lastMove.to);
        }
    }
    
    /**
     * Flip board view
     */
    flipBoard() {
        this.isFlipped = !this.isFlipped;
        
        const targetZ = this.isFlipped ? -CONFIG.CAMERA_POSITION.z : CONFIG.CAMERA_POSITION.z;
        
        // Animate camera
        const startZ = this.camera.position.z;
        const duration = 1000;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 0.5 - Math.cos(progress * Math.PI) / 2;
            
            this.camera.position.z = startZ + (targetZ - startZ) * eased;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    /**
     * Toggle sound
     */
    toggleSound() {
        const enabled = this.soundEngine.toggle();
        const icon = document.getElementById('sound-icon');
        icon.textContent = enabled ? '🔊' : '🔇';
    }
    
    /**
     * Toggle language
     */
    toggleLanguage() {
        this.lang.toggleLanguage();
    }
    
    /**
     * Update language button display
     */
    updateLanguageButton() {
        const langIcon = document.getElementById('lang-icon');
        const langText = document.getElementById('lang-text');
        const langs = this.lang.getAvailableLanguages();
        const current = langs.find(l => l.code === this.lang.getLanguage());
        
        if (current) {
            langIcon.textContent = current.flag;
            langText.textContent = current.code.toUpperCase();
        }
    }
    
    /**
     * Refresh dynamic UI text after language change
     */
    refreshUIText() {
        const currentPlayer = this.chessEngine.currentPlayer;
        
        // Update player status
        document.getElementById('white-status').textContent = currentPlayer === 'w' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        document.getElementById('black-status').textContent = currentPlayer === 'b' 
            ? this.lang.t('yourTurn') : this.lang.t('waiting');
        
        // Update game status
        const statusDisplay = document.getElementById('game-status');
        const statusText = statusDisplay.querySelector('.status-text');
        
        if (this.chessEngine.isCheck) {
            statusText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteInCheck') : this.lang.t('blackInCheck');
        } else {
            statusText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteToMove') : this.lang.t('blackToMove');
        }
    }
    
    // =========================================================
    // AI METHODS
    // =========================================================
    
    /**
     * Show AI settings dialog
     */
    showAIDialog() {
        document.getElementById('ai-dialog').classList.add('active');
        this.lang.updateDOM(); // Refresh translations in dialog
    }
    
    /**
     * Hide AI settings dialog
     */
    hideAIDialog() {
        document.getElementById('ai-dialog').classList.remove('active');
    }
    
    /**
     * Initialize and start AI game
     */
    async startAIGame() {
        this.hideAIDialog();
        
        // Initialize AI if not already done
        if (!this.aiInitialized) {
            this.showAIThinking(true);
            try {
                await this.ai.init();
                this.aiInitialized = true;
                
                // Set up AI move callback
                this.ai.onBestMove = (move) => this.onAIMove(move);
                
            } catch (error) {
                console.error('Failed to initialize AI:', error);
                alert('Failed to load AI engine. Make sure stockfish.js and stockfish.wasm are in the same folder.');
                this.showAIThinking(false);
                return;
            }
        }
        
        // Configure AI
        this.ai.setDifficulty(this.aiSelectedDifficulty);
        this.ai.setEnabled(true, this.aiSelectedColor);
        this.ai.newGame();
        
        // Update UI
        document.getElementById('btn-ai').classList.add('ai-active');
        
        // Start new game
        this.newGame();
        
        // Flip board if playing as black
        if (this.aiSelectedColor === 'b' && !this.isFlipped) {
            this.flipBoard();
        }
        
        // If AI plays white, make first move
        this.showAIThinking(false);
        this.checkAITurn();
    }
    
    /**
     * Disable AI and return to 2-player mode
     */
    disableAI() {
        this.ai.setEnabled(false);
        document.getElementById('btn-ai').classList.remove('ai-active');
        this.showAIThinking(false);
    }
    
    /**
     * Check if it's AI's turn and request move
     */
    checkAITurn() {
        if (!this.ai.settings.enabled) return;
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) return;
        
        if (this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            this.showAIThinking(true);
            
            // Small delay for visual feedback
            setTimeout(() => {
                this.ai.requestMoveFromHistory(this.moveHistoryUCI);
            }, 300);
        }
    }
    
    /**
     * Handle AI move response
     */
    onAIMove(move) {
        this.showAIThinking(false);
        
        if (!move) return;
        
        const { from, to, promotion } = move;
        
        // Execute the move
        this.executeMove(from.row, from.col, to.row, to.col, promotion || 'q');
    }
    
    /**
     * Show/hide AI thinking indicator
     */
    showAIThinking(show) {
        const indicator = document.getElementById('ai-thinking');
        if (show) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    }
    
    /**
     * Start the game loop
     */
    startGameLoop() {
        const animate = () => {
            requestAnimationFrame(animate);
            
            const deltaTime = this.clock.getDelta();
            
            // Update systems
            this.controls.update();
            this.animationSystem.update(deltaTime);
            this.particleSystem.update(deltaTime);
            
            // Render
            this.composer.render();
        };
        
        // Update loading progress
        let progress = 0;
        const loadingInterval = setInterval(() => {
            progress += 10;
            document.getElementById('loading-progress').style.width = `${Math.min(progress, 100)}%`;
            if (progress >= 100) clearInterval(loadingInterval);
        }, 100);
        
        animate();
    }
}

// =========================================================
// INITIALIZE GAME
// =========================================================

window.addEventListener('DOMContentLoaded', () => {
    new GameManager();
});
