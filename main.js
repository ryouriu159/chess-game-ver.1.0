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
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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
    
    // Model settings
    MODELS_PATH: './models/',
    MODEL_SCALE: 0.4,  // Adjust based on your model size
    USE_GLTF_MODELS: false,  // Set to true if you have .glb model files
    
    // Model files mapping
    MODEL_FILES: {
        k: 'king.glb',
        q: 'queen.glb',
        r: 'rook.glb',
        b: 'bishop.glb',
        n: 'knight.glb',
        p: 'pawn.glb'
    },
    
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
    },
    
    // Board Themes
    THEMES: {
        default: {
            name: 'Classic Wood',
            whiteSquare: { color: 0xe8e0d5, metalness: 0.1, roughness: 0.4 },
            blackSquare: { color: 0x8b7355, metalness: 0.1, roughness: 0.35 },
            boardEdge: { color: 0x4a3728, metalness: 0.2, roughness: 0.4 },
            minimapLight: '#e8e0d5',
            minimapDark: '#8b7355'
        },
        marble: {
            name: 'Marble',
            whiteSquare: { color: 0xf0f0f0, metalness: 0.3, roughness: 0.15 },
            blackSquare: { color: 0x606060, metalness: 0.3, roughness: 0.2 },
            boardEdge: { color: 0x303030, metalness: 0.4, roughness: 0.2 },
            minimapLight: '#f0f0f0',
            minimapDark: '#606060'
        },
        neon: {
            name: 'Neon',
            whiteSquare: { color: 0x1a1a2e, metalness: 0.5, roughness: 0.3, emissive: 0x001111 },
            blackSquare: { color: 0x0a0a15, metalness: 0.6, roughness: 0.2, emissive: 0x110011 },
            boardEdge: { color: 0x000000, metalness: 0.8, roughness: 0.1, emissive: 0x000505 },
            minimapLight: '#2a2a4e',
            minimapDark: '#0f0f1a'
        },
        ocean: {
            name: 'Ocean',
            whiteSquare: { color: 0xa8d8ea, metalness: 0.2, roughness: 0.3 },
            blackSquare: { color: 0x2b5876, metalness: 0.3, roughness: 0.25 },
            boardEdge: { color: 0x1a3a4a, metalness: 0.4, roughness: 0.3 },
            minimapLight: '#a8d8ea',
            minimapDark: '#2b5876'
        },
        forest: {
            name: 'Forest',
            whiteSquare: { color: 0xc9e4c5, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0x2d5a27, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x1a3518, metalness: 0.2, roughness: 0.5 },
            minimapLight: '#c9e4c5',
            minimapDark: '#2d5a27'
        },
        royal: {
            name: 'Royal Gold',
            whiteSquare: { color: 0xf5e6d3, metalness: 0.4, roughness: 0.2 },
            blackSquare: { color: 0x4a0080, metalness: 0.5, roughness: 0.25 },
            boardEdge: { color: 0xb8860b, metalness: 0.7, roughness: 0.15 },
            minimapLight: '#f5e6d3',
            minimapDark: '#4a0080'
        },
        minimal: {
            name: 'Minimal',
            whiteSquare: { color: 0xffffff, metalness: 0.0, roughness: 0.9 },
            blackSquare: { color: 0xcccccc, metalness: 0.0, roughness: 0.85 },
            boardEdge: { color: 0x999999, metalness: 0.0, roughness: 0.8 },
            minimapLight: '#ffffff',
            minimapDark: '#cccccc'
        },
        dark: {
            name: 'Dark Mode',
            whiteSquare: { color: 0x2a2a2a, metalness: 0.3, roughness: 0.4 },
            blackSquare: { color: 0x0a0a0a, metalness: 0.4, roughness: 0.35 },
            boardEdge: { color: 0x050505, metalness: 0.5, roughness: 0.3 },
            minimapLight: '#2a2a2a',
            minimapDark: '#0a0a0a'
        },
        glass: {
            name: 'Glass',
            whiteSquare: { color: 0xffffff, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.4 },
            blackSquare: { color: 0x8080a0, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.5 },
            boardEdge: { color: 0x404060, metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.6 },
            minimapLight: 'rgba(255,255,255,0.5)',
            minimapDark: 'rgba(100,100,150,0.5)'
        },
        // New themes
        cherry: {
            name: 'Cherry Blossom',
            whiteSquare: { color: 0xfff0f5, metalness: 0.15, roughness: 0.35 },
            blackSquare: { color: 0xd87093, metalness: 0.2, roughness: 0.3 },
            boardEdge: { color: 0x8b4557, metalness: 0.25, roughness: 0.35 },
            minimapLight: '#fff0f5',
            minimapDark: '#d87093'
        },
        autumn: {
            name: 'Autumn',
            whiteSquare: { color: 0xf5deb3, metalness: 0.1, roughness: 0.45 },
            blackSquare: { color: 0xb5651d, metalness: 0.15, roughness: 0.4 },
            boardEdge: { color: 0x8b4513, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#f5deb3',
            minimapDark: '#b5651d'
        },
        sunset: {
            name: 'Sunset',
            whiteSquare: { color: 0xffd194, metalness: 0.2, roughness: 0.3, emissive: 0x110500 },
            blackSquare: { color: 0x70365a, metalness: 0.25, roughness: 0.35, emissive: 0x0a0005 },
            boardEdge: { color: 0x4a1942, metalness: 0.3, roughness: 0.3 },
            minimapLight: '#ffd194',
            minimapDark: '#70365a'
        },
        arctic: {
            name: 'Arctic',
            whiteSquare: { color: 0xf0f8ff, metalness: 0.4, roughness: 0.15 },
            blackSquare: { color: 0x4169e1, metalness: 0.45, roughness: 0.2 },
            boardEdge: { color: 0x191970, metalness: 0.5, roughness: 0.15 },
            minimapLight: '#f0f8ff',
            minimapDark: '#4169e1'
        },
        volcano: {
            name: 'Volcano',
            whiteSquare: { color: 0x2a1a1a, metalness: 0.3, roughness: 0.4, emissive: 0x1a0500 },
            blackSquare: { color: 0x0a0505, metalness: 0.4, roughness: 0.35, emissive: 0x0a0000 },
            boardEdge: { color: 0xcc3300, metalness: 0.6, roughness: 0.25, emissive: 0x331100 },
            minimapLight: '#4a2a2a',
            minimapDark: '#1a0a0a'
        },
        copper: {
            name: 'Copper',
            whiteSquare: { color: 0xedd9c4, metalness: 0.5, roughness: 0.25 },
            blackSquare: { color: 0xb87333, metalness: 0.7, roughness: 0.2 },
            boardEdge: { color: 0x8b4513, metalness: 0.8, roughness: 0.15 },
            minimapLight: '#edd9c4',
            minimapDark: '#b87333'
        },
        rosegold: {
            name: 'Rose Gold',
            whiteSquare: { color: 0xfff5ee, metalness: 0.45, roughness: 0.2 },
            blackSquare: { color: 0xb76e79, metalness: 0.6, roughness: 0.15 },
            boardEdge: { color: 0x8e4957, metalness: 0.7, roughness: 0.12 },
            minimapLight: '#fff5ee',
            minimapDark: '#b76e79'
        },
        emerald: {
            name: 'Emerald',
            whiteSquare: { color: 0xe0f0e0, metalness: 0.35, roughness: 0.2 },
            blackSquare: { color: 0x046307, metalness: 0.5, roughness: 0.15 },
            boardEdge: { color: 0x023020, metalness: 0.6, roughness: 0.12 },
            minimapLight: '#e0f0e0',
            minimapDark: '#046307'
        },
        ruby: {
            name: 'Ruby',
            whiteSquare: { color: 0xffe4e1, metalness: 0.35, roughness: 0.2 },
            blackSquare: { color: 0x9b111e, metalness: 0.5, roughness: 0.15 },
            boardEdge: { color: 0x5a0a0a, metalness: 0.6, roughness: 0.12 },
            minimapLight: '#ffe4e1',
            minimapDark: '#9b111e'
        },
        sapphire: {
            name: 'Sapphire',
            whiteSquare: { color: 0xe6e6fa, metalness: 0.35, roughness: 0.2 },
            blackSquare: { color: 0x0f52ba, metalness: 0.5, roughness: 0.15 },
            boardEdge: { color: 0x082567, metalness: 0.6, roughness: 0.12 },
            minimapLight: '#e6e6fa',
            minimapDark: '#0f52ba'
        },
        amethyst: {
            name: 'Amethyst',
            whiteSquare: { color: 0xf0e6f6, metalness: 0.35, roughness: 0.2 },
            blackSquare: { color: 0x9966cc, metalness: 0.45, roughness: 0.18 },
            boardEdge: { color: 0x5a3d7a, metalness: 0.55, roughness: 0.15 },
            minimapLight: '#f0e6f6',
            minimapDark: '#9966cc'
        },
        pearl: {
            name: 'Pearl',
            whiteSquare: { color: 0xfdfdf5, metalness: 0.5, roughness: 0.08 },
            blackSquare: { color: 0xeae0c8, metalness: 0.55, roughness: 0.1 },
            boardEdge: { color: 0xc4b8a8, metalness: 0.6, roughness: 0.08 },
            minimapLight: '#fdfdf5',
            minimapDark: '#eae0c8'
        },
        bronze: {
            name: 'Bronze',
            whiteSquare: { color: 0xfaebd7, metalness: 0.5, roughness: 0.3 },
            blackSquare: { color: 0xcd7f32, metalness: 0.7, roughness: 0.25 },
            boardEdge: { color: 0x8b5a2b, metalness: 0.75, roughness: 0.2 },
            minimapLight: '#faebd7',
            minimapDark: '#cd7f32'
        },
        silver: {
            name: 'Silver',
            whiteSquare: { color: 0xf5f5f5, metalness: 0.7, roughness: 0.15 },
            blackSquare: { color: 0xa8a8a8, metalness: 0.75, roughness: 0.12 },
            boardEdge: { color: 0x808080, metalness: 0.8, roughness: 0.1 },
            minimapLight: '#f5f5f5',
            minimapDark: '#a8a8a8'
        },
        platinum: {
            name: 'Platinum',
            whiteSquare: { color: 0xfafafa, metalness: 0.8, roughness: 0.08 },
            blackSquare: { color: 0xe5e4e2, metalness: 0.85, roughness: 0.06 },
            boardEdge: { color: 0xc0c0c0, metalness: 0.9, roughness: 0.05 },
            minimapLight: '#fafafa',
            minimapDark: '#e5e4e2'
        },
        steampunk: {
            name: 'Steampunk',
            whiteSquare: { color: 0xd4a574, metalness: 0.4, roughness: 0.35 },
            blackSquare: { color: 0x3d2914, metalness: 0.5, roughness: 0.4 },
            boardEdge: { color: 0xb87333, metalness: 0.7, roughness: 0.3 },
            minimapLight: '#d4a574',
            minimapDark: '#3d2914'
        },
        candy: {
            name: 'Candy',
            whiteSquare: { color: 0xfff0f5, metalness: 0.2, roughness: 0.25 },
            blackSquare: { color: 0xff69b4, metalness: 0.25, roughness: 0.2 },
            boardEdge: { color: 0xff1493, metalness: 0.3, roughness: 0.2 },
            minimapLight: '#fff0f5',
            minimapDark: '#ff69b4'
        },
        midnight: {
            name: 'Midnight',
            whiteSquare: { color: 0x2c3e50, metalness: 0.4, roughness: 0.3, emissive: 0x050810 },
            blackSquare: { color: 0x0c1929, metalness: 0.5, roughness: 0.25, emissive: 0x020508 },
            boardEdge: { color: 0x050a14, metalness: 0.6, roughness: 0.2 },
            minimapLight: '#2c3e50',
            minimapDark: '#0c1929'
        },
        sunrise: {
            name: 'Sunrise',
            whiteSquare: { color: 0xfff8dc, metalness: 0.15, roughness: 0.35, emissive: 0x0a0800 },
            blackSquare: { color: 0xff8c00, metalness: 0.2, roughness: 0.3, emissive: 0x0a0500 },
            boardEdge: { color: 0xcd5c00, metalness: 0.25, roughness: 0.3 },
            minimapLight: '#fff8dc',
            minimapDark: '#ff8c00'
        },
        lavender: {
            name: 'Lavender',
            whiteSquare: { color: 0xfaf0f5, metalness: 0.2, roughness: 0.35 },
            blackSquare: { color: 0x967bb6, metalness: 0.25, roughness: 0.3 },
            boardEdge: { color: 0x7a5d9c, metalness: 0.3, roughness: 0.3 },
            minimapLight: '#faf0f5',
            minimapDark: '#967bb6'
        },
        tropical: {
            name: 'Tropical',
            whiteSquare: { color: 0xfffacd, metalness: 0.15, roughness: 0.4 },
            blackSquare: { color: 0x00a86b, metalness: 0.2, roughness: 0.35 },
            boardEdge: { color: 0xff6347, metalness: 0.25, roughness: 0.35 },
            minimapLight: '#fffacd',
            minimapDark: '#00a86b'
        },
        desert: {
            name: 'Desert',
            whiteSquare: { color: 0xf5deb3, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0xc19a6b, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x8b7355, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#f5deb3',
            minimapDark: '#c19a6b'
        },
        cyber: {
            name: 'Cyber',
            whiteSquare: { color: 0x0a0a1a, metalness: 0.6, roughness: 0.2, emissive: 0x001a0a },
            blackSquare: { color: 0x050510, metalness: 0.7, roughness: 0.15, emissive: 0x0a001a },
            boardEdge: { color: 0x00ffff, metalness: 0.8, roughness: 0.1, emissive: 0x003333 },
            minimapLight: '#1a1a3a',
            minimapDark: '#0a0a1a'
        },
        retro: {
            name: 'Retro',
            whiteSquare: { color: 0xfff8e7, metalness: 0.05, roughness: 0.6 },
            blackSquare: { color: 0x8b4513, metalness: 0.1, roughness: 0.55 },
            boardEdge: { color: 0x654321, metalness: 0.15, roughness: 0.55 },
            minimapLight: '#fff8e7',
            minimapDark: '#8b4513'
        },
        pastel: {
            name: 'Pastel',
            whiteSquare: { color: 0xfff5ee, metalness: 0.1, roughness: 0.4 },
            blackSquare: { color: 0xb0c4de, metalness: 0.15, roughness: 0.35 },
            boardEdge: { color: 0x98b4d4, metalness: 0.2, roughness: 0.35 },
            minimapLight: '#fff5ee',
            minimapDark: '#b0c4de'
        },
        vintage: {
            name: 'Vintage',
            whiteSquare: { color: 0xf5f5dc, metalness: 0.05, roughness: 0.55 },
            blackSquare: { color: 0x556b2f, metalness: 0.1, roughness: 0.5 },
            boardEdge: { color: 0x3d4f27, metalness: 0.15, roughness: 0.5 },
            minimapLight: '#f5f5dc',
            minimapDark: '#556b2f'
        },
        winter: {
            name: 'Winter',
            whiteSquare: { color: 0xf0ffff, metalness: 0.5, roughness: 0.12 },
            blackSquare: { color: 0x6495ed, metalness: 0.55, roughness: 0.15 },
            boardEdge: { color: 0x4682b4, metalness: 0.6, roughness: 0.12 },
            minimapLight: '#f0ffff',
            minimapDark: '#6495ed'
        },
        hacker: {
            name: 'Hacker',
            whiteSquare: { color: 0x001a00, metalness: 0.3, roughness: 0.4, emissive: 0x001a00 },
            blackSquare: { color: 0x000a00, metalness: 0.4, roughness: 0.35, emissive: 0x000a00 },
            boardEdge: { color: 0x00ff00, metalness: 0.5, roughness: 0.3, emissive: 0x003300 },
            minimapLight: '#003300',
            minimapDark: '#001100'
        },
        galaxy: {
            name: 'Galaxy',
            whiteSquare: { color: 0x2a1a4a, metalness: 0.5, roughness: 0.25, emissive: 0x0a0520 },
            blackSquare: { color: 0x0a0520, metalness: 0.6, roughness: 0.2, emissive: 0x050210 },
            boardEdge: { color: 0x4a0080, metalness: 0.7, roughness: 0.15, emissive: 0x1a0040 },
            minimapLight: '#3a2a5a',
            minimapDark: '#150830'
        },
        ice: {
            name: 'Ice',
            whiteSquare: { color: 0xe8f4f8, metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.85 },
            blackSquare: { color: 0xa0d0e0, metalness: 0.65, roughness: 0.1, transparent: true, opacity: 0.8 },
            boardEdge: { color: 0x70b0c0, metalness: 0.7, roughness: 0.08 },
            minimapLight: '#e8f4f8',
            minimapDark: '#a0d0e0'
        },
        wine: {
            name: 'Wine',
            whiteSquare: { color: 0xfff0f0, metalness: 0.25, roughness: 0.3 },
            blackSquare: { color: 0x722f37, metalness: 0.35, roughness: 0.25 },
            boardEdge: { color: 0x4a1c23, metalness: 0.4, roughness: 0.25 },
            minimapLight: '#fff0f0',
            minimapDark: '#722f37'
        },
        coffee: {
            name: 'Coffee',
            whiteSquare: { color: 0xf5e6d3, metalness: 0.1, roughness: 0.45 },
            blackSquare: { color: 0x6f4e37, metalness: 0.15, roughness: 0.4 },
            boardEdge: { color: 0x3c2415, metalness: 0.2, roughness: 0.4 },
            minimapLight: '#f5e6d3',
            minimapDark: '#6f4e37'
        },
        mint: {
            name: 'Mint',
            whiteSquare: { color: 0xf5fffa, metalness: 0.2, roughness: 0.35 },
            blackSquare: { color: 0x98ff98, metalness: 0.25, roughness: 0.3 },
            boardEdge: { color: 0x66cdaa, metalness: 0.3, roughness: 0.3 },
            minimapLight: '#f5fffa',
            minimapDark: '#98ff98'
        },
        coral: {
            name: 'Coral',
            whiteSquare: { color: 0xfff5ee, metalness: 0.15, roughness: 0.35 },
            blackSquare: { color: 0xff7f50, metalness: 0.2, roughness: 0.3 },
            boardEdge: { color: 0xe64a19, metalness: 0.25, roughness: 0.3 },
            minimapLight: '#fff5ee',
            minimapDark: '#ff7f50'
        },
        navy: {
            name: 'Navy',
            whiteSquare: { color: 0xe8f0f8, metalness: 0.25, roughness: 0.3 },
            blackSquare: { color: 0x000080, metalness: 0.35, roughness: 0.25 },
            boardEdge: { color: 0x00004a, metalness: 0.4, roughness: 0.25 },
            minimapLight: '#e8f0f8',
            minimapDark: '#000080'
        },
        moss: {
            name: 'Moss',
            whiteSquare: { color: 0xe8f0e8, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0x4a5d23, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x2d3a14, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#e8f0e8',
            minimapDark: '#4a5d23'
        },
        granite: {
            name: 'Granite',
            whiteSquare: { color: 0xd0d0d0, metalness: 0.25, roughness: 0.45 },
            blackSquare: { color: 0x4a4a4a, metalness: 0.3, roughness: 0.4 },
            boardEdge: { color: 0x2a2a2a, metalness: 0.35, roughness: 0.4 },
            minimapLight: '#d0d0d0',
            minimapDark: '#4a4a4a'
        },
        bamboo: {
            name: 'Bamboo',
            whiteSquare: { color: 0xf5e8c8, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0x8fbc8f, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x6b8e23, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#f5e8c8',
            minimapDark: '#8fbc8f'
        },
        teal: {
            name: 'Teal',
            whiteSquare: { color: 0xe0f0f0, metalness: 0.25, roughness: 0.3 },
            blackSquare: { color: 0x008080, metalness: 0.35, roughness: 0.25 },
            boardEdge: { color: 0x004d4d, metalness: 0.4, roughness: 0.25 },
            minimapLight: '#e0f0f0',
            minimapDark: '#008080'
        },
        bubblegum: {
            name: 'Bubblegum',
            whiteSquare: { color: 0xffe4ec, metalness: 0.15, roughness: 0.3 },
            blackSquare: { color: 0xff77a9, metalness: 0.2, roughness: 0.25 },
            boardEdge: { color: 0xff4d8d, metalness: 0.25, roughness: 0.25 },
            minimapLight: '#ffe4ec',
            minimapDark: '#ff77a9'
        },
        obsidian: {
            name: 'Obsidian',
            whiteSquare: { color: 0x1a1a1a, metalness: 0.7, roughness: 0.1 },
            blackSquare: { color: 0x050505, metalness: 0.8, roughness: 0.08 },
            boardEdge: { color: 0x000000, metalness: 0.9, roughness: 0.05 },
            minimapLight: '#1a1a1a',
            minimapDark: '#050505'
        },
        cream: {
            name: 'Cream',
            whiteSquare: { color: 0xfffdd0, metalness: 0.1, roughness: 0.4 },
            blackSquare: { color: 0xe8d4a8, metalness: 0.15, roughness: 0.35 },
            boardEdge: { color: 0xc4a875, metalness: 0.2, roughness: 0.35 },
            minimapLight: '#fffdd0',
            minimapDark: '#e8d4a8'
        },
        electric: {
            name: 'Electric',
            whiteSquare: { color: 0x0a1a2a, metalness: 0.5, roughness: 0.25, emissive: 0x001020 },
            blackSquare: { color: 0x050a15, metalness: 0.6, roughness: 0.2, emissive: 0x000510 },
            boardEdge: { color: 0x00bfff, metalness: 0.7, roughness: 0.15, emissive: 0x002030 },
            minimapLight: '#1a2a3a',
            minimapDark: '#0a1520'
        },
        
        // ============================================
        // GAMING / RGB / NEON THEMES
        // ============================================
        
        rgbWave: {
            name: 'RGB Wave',
            whiteSquare: { color: 0x1a0a2a, metalness: 0.6, roughness: 0.2, emissive: 0x200030 },
            blackSquare: { color: 0x0a0515, metalness: 0.7, roughness: 0.15, emissive: 0x100020 },
            boardEdge: { color: 0xff00ff, metalness: 0.8, roughness: 0.1, emissive: 0x400040 },
            minimapLight: '#3a1a4a',
            minimapDark: '#1a0a2a'
        },
        neonPink: {
            name: 'Neon Pink',
            whiteSquare: { color: 0x1a0a1a, metalness: 0.5, roughness: 0.25, emissive: 0x200010 },
            blackSquare: { color: 0x0a0510, metalness: 0.6, roughness: 0.2, emissive: 0x100008 },
            boardEdge: { color: 0xff1493, metalness: 0.8, roughness: 0.1, emissive: 0x500030 },
            minimapLight: '#3a1a3a',
            minimapDark: '#1a0a1a'
        },
        neonGreen: {
            name: 'Neon Green',
            whiteSquare: { color: 0x0a1a0a, metalness: 0.5, roughness: 0.25, emissive: 0x002000 },
            blackSquare: { color: 0x050a05, metalness: 0.6, roughness: 0.2, emissive: 0x001000 },
            boardEdge: { color: 0x39ff14, metalness: 0.8, roughness: 0.1, emissive: 0x105010 },
            minimapLight: '#1a3a1a',
            minimapDark: '#0a1a0a'
        },
        neonBlue: {
            name: 'Neon Blue',
            whiteSquare: { color: 0x0a0a2a, metalness: 0.5, roughness: 0.25, emissive: 0x000030 },
            blackSquare: { color: 0x050515, metalness: 0.6, roughness: 0.2, emissive: 0x000018 },
            boardEdge: { color: 0x00f0ff, metalness: 0.8, roughness: 0.1, emissive: 0x003050 },
            minimapLight: '#1a1a4a',
            minimapDark: '#0a0a2a'
        },
        neonOrange: {
            name: 'Neon Orange',
            whiteSquare: { color: 0x1a1008, metalness: 0.5, roughness: 0.25, emissive: 0x201000 },
            blackSquare: { color: 0x100a05, metalness: 0.6, roughness: 0.2, emissive: 0x100800 },
            boardEdge: { color: 0xff6600, metalness: 0.8, roughness: 0.1, emissive: 0x402000 },
            minimapLight: '#3a2a1a',
            minimapDark: '#1a1508'
        },
        neonYellow: {
            name: 'Neon Yellow',
            whiteSquare: { color: 0x1a1a08, metalness: 0.5, roughness: 0.25, emissive: 0x202000 },
            blackSquare: { color: 0x0f0f05, metalness: 0.6, roughness: 0.2, emissive: 0x101000 },
            boardEdge: { color: 0xffff00, metalness: 0.8, roughness: 0.1, emissive: 0x404000 },
            minimapLight: '#3a3a1a',
            minimapDark: '#1a1a08'
        },
        neonPurple: {
            name: 'Neon Purple',
            whiteSquare: { color: 0x150a20, metalness: 0.5, roughness: 0.25, emissive: 0x180020 },
            blackSquare: { color: 0x0a0510, metalness: 0.6, roughness: 0.2, emissive: 0x0c0010 },
            boardEdge: { color: 0xbf00ff, metalness: 0.8, roughness: 0.1, emissive: 0x400050 },
            minimapLight: '#2a1a40',
            minimapDark: '#150a20'
        },
        neonRed: {
            name: 'Neon Red',
            whiteSquare: { color: 0x1a0a0a, metalness: 0.5, roughness: 0.25, emissive: 0x200000 },
            blackSquare: { color: 0x100505, metalness: 0.6, roughness: 0.2, emissive: 0x100000 },
            boardEdge: { color: 0xff0040, metalness: 0.8, roughness: 0.1, emissive: 0x500010 },
            minimapLight: '#3a1a1a',
            minimapDark: '#1a0a0a'
        },
        rgbRazer: {
            name: 'RGB Razer',
            whiteSquare: { color: 0x0a1a0a, metalness: 0.6, roughness: 0.2, emissive: 0x002800 },
            blackSquare: { color: 0x050a05, metalness: 0.7, roughness: 0.15, emissive: 0x001400 },
            boardEdge: { color: 0x44ff00, metalness: 0.85, roughness: 0.08, emissive: 0x20ff00 },
            minimapLight: '#1a3a1a',
            minimapDark: '#0a1a0a'
        },
        rgbCorsair: {
            name: 'RGB Corsair',
            whiteSquare: { color: 0x0a0a1a, metalness: 0.6, roughness: 0.2, emissive: 0x000028 },
            blackSquare: { color: 0x05050a, metalness: 0.7, roughness: 0.15, emissive: 0x000014 },
            boardEdge: { color: 0xffcc00, metalness: 0.85, roughness: 0.08, emissive: 0x403000 },
            minimapLight: '#1a1a3a',
            minimapDark: '#0a0a1a'
        },
        rgbLogitech: {
            name: 'RGB Logitech',
            whiteSquare: { color: 0x0a1520, metalness: 0.6, roughness: 0.2, emissive: 0x001830 },
            blackSquare: { color: 0x050a10, metalness: 0.7, roughness: 0.15, emissive: 0x000c18 },
            boardEdge: { color: 0x00b4ff, metalness: 0.85, roughness: 0.08, emissive: 0x003050 },
            minimapLight: '#1a2a40',
            minimapDark: '#0a1520'
        },
        rgbMsi: {
            name: 'RGB MSI Dragon',
            whiteSquare: { color: 0x1a0808, metalness: 0.6, roughness: 0.2, emissive: 0x280000 },
            blackSquare: { color: 0x0a0404, metalness: 0.7, roughness: 0.15, emissive: 0x140000 },
            boardEdge: { color: 0xff0000, metalness: 0.85, roughness: 0.08, emissive: 0x500000 },
            minimapLight: '#3a1818',
            minimapDark: '#1a0808'
        },
        rgbAsus: {
            name: 'RGB ASUS ROG',
            whiteSquare: { color: 0x180a10, metalness: 0.6, roughness: 0.2, emissive: 0x200010 },
            blackSquare: { color: 0x0c0508, metalness: 0.7, roughness: 0.15, emissive: 0x100008 },
            boardEdge: { color: 0xff0050, metalness: 0.85, roughness: 0.08, emissive: 0x400020 },
            minimapLight: '#301a28',
            minimapDark: '#180a10'
        },
        ledMatrix: {
            name: 'LED Matrix',
            whiteSquare: { color: 0x001a00, metalness: 0.4, roughness: 0.3, emissive: 0x003000 },
            blackSquare: { color: 0x000800, metalness: 0.5, roughness: 0.25, emissive: 0x001000 },
            boardEdge: { color: 0x00ff00, metalness: 0.7, roughness: 0.15, emissive: 0x00aa00 },
            minimapLight: '#003a00',
            minimapDark: '#001800'
        },
        hologram: {
            name: 'Hologram',
            whiteSquare: { color: 0x0a2030, metalness: 0.7, roughness: 0.1, emissive: 0x002040, transparent: true, opacity: 0.7 },
            blackSquare: { color: 0x051018, metalness: 0.8, roughness: 0.08, emissive: 0x001020, transparent: true, opacity: 0.8 },
            boardEdge: { color: 0x00ffff, metalness: 0.9, roughness: 0.05, emissive: 0x008080, transparent: true, opacity: 0.6 },
            minimapLight: 'rgba(20,60,80,0.7)',
            minimapDark: 'rgba(10,30,40,0.8)'
        },
        laserGrid: {
            name: 'Laser Grid',
            whiteSquare: { color: 0x0f0020, metalness: 0.6, roughness: 0.2, emissive: 0x150030 },
            blackSquare: { color: 0x080010, metalness: 0.7, roughness: 0.15, emissive: 0x0a0018 },
            boardEdge: { color: 0xff00ff, metalness: 0.85, roughness: 0.08, emissive: 0x800080 },
            minimapLight: '#200040',
            minimapDark: '#100020'
        },
        
        // ============================================
        // SCI-FI / FUTURISTIC THEMES
        // ============================================
        
        tron: {
            name: 'TRON Legacy',
            whiteSquare: { color: 0x0a1520, metalness: 0.7, roughness: 0.15, emissive: 0x001830 },
            blackSquare: { color: 0x050a10, metalness: 0.8, roughness: 0.1, emissive: 0x000c18 },
            boardEdge: { color: 0x00d4ff, metalness: 0.9, roughness: 0.05, emissive: 0x006080 },
            minimapLight: '#1a3040',
            minimapDark: '#0a1520'
        },
        bladeRunner: {
            name: 'Blade Runner',
            whiteSquare: { color: 0x1a1520, metalness: 0.5, roughness: 0.3, emissive: 0x100810 },
            blackSquare: { color: 0x0a0a10, metalness: 0.6, roughness: 0.25, emissive: 0x080408 },
            boardEdge: { color: 0xff4000, metalness: 0.7, roughness: 0.2, emissive: 0x401000 },
            minimapLight: '#2a2030',
            minimapDark: '#1a1520'
        },
        matrix: {
            name: 'The Matrix',
            whiteSquare: { color: 0x001a08, metalness: 0.5, roughness: 0.3, emissive: 0x002810 },
            blackSquare: { color: 0x000a04, metalness: 0.6, roughness: 0.25, emissive: 0x001408 },
            boardEdge: { color: 0x00ff41, metalness: 0.8, roughness: 0.15, emissive: 0x00aa2a },
            minimapLight: '#003a18',
            minimapDark: '#001a08'
        },
        starWarsEmpire: {
            name: 'Imperial',
            whiteSquare: { color: 0x2a2a2a, metalness: 0.6, roughness: 0.2 },
            blackSquare: { color: 0x0a0a0a, metalness: 0.7, roughness: 0.15 },
            boardEdge: { color: 0xff0000, metalness: 0.8, roughness: 0.1, emissive: 0x300000 },
            minimapLight: '#4a4a4a',
            minimapDark: '#1a1a1a'
        },
        starWarsRebel: {
            name: 'Rebel Alliance',
            whiteSquare: { color: 0xf5e6d3, metalness: 0.3, roughness: 0.35 },
            blackSquare: { color: 0x8b4513, metalness: 0.4, roughness: 0.3 },
            boardEdge: { color: 0xff6b00, metalness: 0.5, roughness: 0.25, emissive: 0x201000 },
            minimapLight: '#f5e6d3',
            minimapDark: '#8b4513'
        },
        starTrek: {
            name: 'Star Trek LCARS',
            whiteSquare: { color: 0x1a1a30, metalness: 0.5, roughness: 0.25, emissive: 0x0a0a20 },
            blackSquare: { color: 0x0a0a18, metalness: 0.6, roughness: 0.2, emissive: 0x050510 },
            boardEdge: { color: 0xff9900, metalness: 0.7, roughness: 0.15, emissive: 0x402800 },
            minimapLight: '#2a2a50',
            minimapDark: '#1a1a30'
        },
        alien: {
            name: 'Xenomorph',
            whiteSquare: { color: 0x1a2018, metalness: 0.6, roughness: 0.35, emissive: 0x081008 },
            blackSquare: { color: 0x0a100c, metalness: 0.7, roughness: 0.3, emissive: 0x040804 },
            boardEdge: { color: 0x88ff00, metalness: 0.8, roughness: 0.2, emissive: 0x204000 },
            minimapLight: '#2a3828',
            minimapDark: '#1a2018'
        },
        terminator: {
            name: 'Terminator',
            whiteSquare: { color: 0x1a1a1a, metalness: 0.8, roughness: 0.15, emissive: 0x100505 },
            blackSquare: { color: 0x0a0a0a, metalness: 0.85, roughness: 0.1, emissive: 0x080202 },
            boardEdge: { color: 0xff0000, metalness: 0.9, roughness: 0.05, emissive: 0x400000 },
            minimapLight: '#3a3a3a',
            minimapDark: '#1a1a1a'
        },
        cyberpunk: {
            name: 'Cyberpunk 2077',
            whiteSquare: { color: 0x1a1520, metalness: 0.55, roughness: 0.25, emissive: 0x100a18 },
            blackSquare: { color: 0x0a0810, metalness: 0.65, roughness: 0.2, emissive: 0x08040c },
            boardEdge: { color: 0xfcee0a, metalness: 0.8, roughness: 0.12, emissive: 0x504000 },
            minimapLight: '#2a2030',
            minimapDark: '#1a1520'
        },
        ghostInShell: {
            name: 'Ghost in Shell',
            whiteSquare: { color: 0x152025, metalness: 0.6, roughness: 0.2, emissive: 0x082030 },
            blackSquare: { color: 0x0a1015, metalness: 0.7, roughness: 0.15, emissive: 0x041018 },
            boardEdge: { color: 0x00ffcc, metalness: 0.85, roughness: 0.1, emissive: 0x008060 },
            minimapLight: '#253540',
            minimapDark: '#152025'
        },
        akira: {
            name: 'AKIRA',
            whiteSquare: { color: 0x1a0a10, metalness: 0.5, roughness: 0.3, emissive: 0x200818 },
            blackSquare: { color: 0x100508, metalness: 0.6, roughness: 0.25, emissive: 0x10040c },
            boardEdge: { color: 0xff0044, metalness: 0.75, roughness: 0.15, emissive: 0x600020 },
            minimapLight: '#2a1520',
            minimapDark: '#1a0a10'
        },
        evangelion: {
            name: 'EVA Unit-01',
            whiteSquare: { color: 0x1a0820, metalness: 0.5, roughness: 0.25, emissive: 0x200830 },
            blackSquare: { color: 0x100410, metalness: 0.6, roughness: 0.2, emissive: 0x100418 },
            boardEdge: { color: 0x00ff00, metalness: 0.8, roughness: 0.12, emissive: 0x008000 },
            minimapLight: '#2a1040',
            minimapDark: '#1a0820'
        },
        massEffect: {
            name: 'Mass Effect',
            whiteSquare: { color: 0x101820, metalness: 0.6, roughness: 0.2, emissive: 0x082030 },
            blackSquare: { color: 0x080c10, metalness: 0.7, roughness: 0.15, emissive: 0x041018 },
            boardEdge: { color: 0xff6600, metalness: 0.8, roughness: 0.12, emissive: 0x401800 },
            minimapLight: '#202830',
            minimapDark: '#101820'
        },
        halo: {
            name: 'Halo Cortana',
            whiteSquare: { color: 0x0a1525, metalness: 0.6, roughness: 0.2, emissive: 0x041830 },
            blackSquare: { color: 0x050a15, metalness: 0.7, roughness: 0.15, emissive: 0x020c18 },
            boardEdge: { color: 0x00aaff, metalness: 0.85, roughness: 0.1, emissive: 0x004080 },
            minimapLight: '#1a2a40',
            minimapDark: '#0a1525'
        },
        metroid: {
            name: 'Metroid Samus',
            whiteSquare: { color: 0x1a1505, metalness: 0.55, roughness: 0.25, emissive: 0x201a08 },
            blackSquare: { color: 0x100a02, metalness: 0.65, roughness: 0.2, emissive: 0x100c04 },
            boardEdge: { color: 0xff8800, metalness: 0.8, roughness: 0.15, emissive: 0x402200 },
            minimapLight: '#2a2810',
            minimapDark: '#1a1505'
        },
        deus: {
            name: 'Deus Ex',
            whiteSquare: { color: 0x1a1810, metalness: 0.6, roughness: 0.2, emissive: 0x202010 },
            blackSquare: { color: 0x0a0c08, metalness: 0.7, roughness: 0.15, emissive: 0x101008 },
            boardEdge: { color: 0xffc800, metalness: 0.85, roughness: 0.1, emissive: 0x504000 },
            minimapLight: '#2a2818',
            minimapDark: '#1a1810'
        },
        
        // ============================================
        // FANTASY / MAGICAL THEMES
        // ============================================
        
        dragonFire: {
            name: 'Dragon Fire',
            whiteSquare: { color: 0x2a1a10, metalness: 0.4, roughness: 0.35, emissive: 0x301008 },
            blackSquare: { color: 0x150a08, metalness: 0.5, roughness: 0.3, emissive: 0x180504 },
            boardEdge: { color: 0xff4400, metalness: 0.6, roughness: 0.25, emissive: 0x501500 },
            minimapLight: '#4a2a18',
            minimapDark: '#2a1a10'
        },
        dragonIce: {
            name: 'Dragon Ice',
            whiteSquare: { color: 0xe8f4f8, metalness: 0.5, roughness: 0.15 },
            blackSquare: { color: 0x4080a0, metalness: 0.6, roughness: 0.12 },
            boardEdge: { color: 0x00ccff, metalness: 0.7, roughness: 0.1, emissive: 0x004060 },
            minimapLight: '#e8f4f8',
            minimapDark: '#4080a0'
        },
        elven: {
            name: 'Elven Forest',
            whiteSquare: { color: 0xd4e8d4, metalness: 0.2, roughness: 0.4, emissive: 0x081008 },
            blackSquare: { color: 0x2a5030, metalness: 0.25, roughness: 0.35, emissive: 0x041004 },
            boardEdge: { color: 0xc0a060, metalness: 0.5, roughness: 0.3 },
            minimapLight: '#d4e8d4',
            minimapDark: '#2a5030'
        },
        dwarven: {
            name: 'Dwarven Forge',
            whiteSquare: { color: 0xc0a070, metalness: 0.6, roughness: 0.3, emissive: 0x100800 },
            blackSquare: { color: 0x3a2818, metalness: 0.7, roughness: 0.25, emissive: 0x080400 },
            boardEdge: { color: 0xff6600, metalness: 0.8, roughness: 0.2, emissive: 0x301000 },
            minimapLight: '#c0a070',
            minimapDark: '#3a2818'
        },
        necromancer: {
            name: 'Necromancer',
            whiteSquare: { color: 0x201820, metalness: 0.4, roughness: 0.35, emissive: 0x100810 },
            blackSquare: { color: 0x0a080a, metalness: 0.5, roughness: 0.3, emissive: 0x080408 },
            boardEdge: { color: 0x00ff80, metalness: 0.6, roughness: 0.25, emissive: 0x004020 },
            minimapLight: '#302830',
            minimapDark: '#201820'
        },
        paladin: {
            name: 'Paladin Light',
            whiteSquare: { color: 0xfff8e0, metalness: 0.4, roughness: 0.2, emissive: 0x101008 },
            blackSquare: { color: 0x4060a0, metalness: 0.5, roughness: 0.15 },
            boardEdge: { color: 0xffd700, metalness: 0.7, roughness: 0.1, emissive: 0x403000 },
            minimapLight: '#fff8e0',
            minimapDark: '#4060a0'
        },
        warlock: {
            name: 'Warlock Shadow',
            whiteSquare: { color: 0x201028, metalness: 0.5, roughness: 0.3, emissive: 0x180830 },
            blackSquare: { color: 0x100818, metalness: 0.6, roughness: 0.25, emissive: 0x0c0418 },
            boardEdge: { color: 0x8800ff, metalness: 0.7, roughness: 0.2, emissive: 0x300050 },
            minimapLight: '#302040',
            minimapDark: '#201028'
        },
        wizard: {
            name: 'Arcane Wizard',
            whiteSquare: { color: 0x1a1830, metalness: 0.45, roughness: 0.25, emissive: 0x101040 },
            blackSquare: { color: 0x0a0c18, metalness: 0.55, roughness: 0.2, emissive: 0x080820 },
            boardEdge: { color: 0x4488ff, metalness: 0.7, roughness: 0.15, emissive: 0x102050 },
            minimapLight: '#2a2850',
            minimapDark: '#1a1830'
        },
        enchanted: {
            name: 'Enchanted',
            whiteSquare: { color: 0xf0e8ff, metalness: 0.35, roughness: 0.25, emissive: 0x100820 },
            blackSquare: { color: 0x6050a0, metalness: 0.45, roughness: 0.2, emissive: 0x080410 },
            boardEdge: { color: 0xaa88ff, metalness: 0.6, roughness: 0.15, emissive: 0x302050 },
            minimapLight: '#f0e8ff',
            minimapDark: '#6050a0'
        },
        celestial: {
            name: 'Celestial',
            whiteSquare: { color: 0xf8f0ff, metalness: 0.5, roughness: 0.15, emissive: 0x100818 },
            blackSquare: { color: 0x3030a0, metalness: 0.6, roughness: 0.1, emissive: 0x080830 },
            boardEdge: { color: 0xffcc00, metalness: 0.8, roughness: 0.08, emissive: 0x403000 },
            minimapLight: '#f8f0ff',
            minimapDark: '#3030a0'
        },
        infernal: {
            name: 'Infernal',
            whiteSquare: { color: 0x2a1008, metalness: 0.45, roughness: 0.35, emissive: 0x300800 },
            blackSquare: { color: 0x100504, metalness: 0.55, roughness: 0.3, emissive: 0x180400 },
            boardEdge: { color: 0xff2200, metalness: 0.7, roughness: 0.2, emissive: 0x600800 },
            minimapLight: '#4a2010',
            minimapDark: '#2a1008'
        },
        frostMage: {
            name: 'Frost Mage',
            whiteSquare: { color: 0xe0f0ff, metalness: 0.55, roughness: 0.12, emissive: 0x081020 },
            blackSquare: { color: 0x3050a0, metalness: 0.65, roughness: 0.1, emissive: 0x040830 },
            boardEdge: { color: 0x00ccff, metalness: 0.8, roughness: 0.08, emissive: 0x004080 },
            minimapLight: '#e0f0ff',
            minimapDark: '#3050a0'
        },
        fireMage: {
            name: 'Fire Mage',
            whiteSquare: { color: 0xffe0c0, metalness: 0.4, roughness: 0.25, emissive: 0x201000 },
            blackSquare: { color: 0x802000, metalness: 0.5, roughness: 0.2, emissive: 0x180400 },
            boardEdge: { color: 0xff4400, metalness: 0.7, roughness: 0.15, emissive: 0x501000 },
            minimapLight: '#ffe0c0',
            minimapDark: '#802000'
        },
        natureMage: {
            name: 'Nature Mage',
            whiteSquare: { color: 0xe0ffe0, metalness: 0.3, roughness: 0.35, emissive: 0x082008 },
            blackSquare: { color: 0x207040, metalness: 0.4, roughness: 0.3, emissive: 0x041004 },
            boardEdge: { color: 0x00cc44, metalness: 0.55, roughness: 0.25, emissive: 0x004010 },
            minimapLight: '#e0ffe0',
            minimapDark: '#207040'
        },
        darkMage: {
            name: 'Dark Mage',
            whiteSquare: { color: 0x201020, metalness: 0.5, roughness: 0.3, emissive: 0x180818 },
            blackSquare: { color: 0x080408, metalness: 0.6, roughness: 0.25, emissive: 0x0c040c },
            boardEdge: { color: 0x660066, metalness: 0.7, roughness: 0.2, emissive: 0x300030 },
            minimapLight: '#302030',
            minimapDark: '#201020'
        },
        
        // ============================================
        // NATURE / ELEMENTS THEMES
        // ============================================
        
        thunderstorm: {
            name: 'Thunderstorm',
            whiteSquare: { color: 0x1a2030, metalness: 0.5, roughness: 0.25, emissive: 0x081020 },
            blackSquare: { color: 0x0a1018, metalness: 0.6, roughness: 0.2, emissive: 0x040810 },
            boardEdge: { color: 0x8888ff, metalness: 0.7, roughness: 0.15, emissive: 0x202040 },
            minimapLight: '#2a3040',
            minimapDark: '#1a2030'
        },
        aurora: {
            name: 'Aurora Borealis',
            whiteSquare: { color: 0x102030, metalness: 0.5, roughness: 0.2, emissive: 0x082040 },
            blackSquare: { color: 0x081018, metalness: 0.6, roughness: 0.15, emissive: 0x041020 },
            boardEdge: { color: 0x00ff88, metalness: 0.75, roughness: 0.1, emissive: 0x008040 },
            minimapLight: '#203040',
            minimapDark: '#102030'
        },
        nebula: {
            name: 'Nebula',
            whiteSquare: { color: 0x1a1028, metalness: 0.55, roughness: 0.2, emissive: 0x200838 },
            blackSquare: { color: 0x0a0814, metalness: 0.65, roughness: 0.15, emissive: 0x10041c },
            boardEdge: { color: 0xff44aa, metalness: 0.8, roughness: 0.1, emissive: 0x601040 },
            minimapLight: '#2a1840',
            minimapDark: '#1a1028'
        },
        cosmos: {
            name: 'Deep Cosmos',
            whiteSquare: { color: 0x101020, metalness: 0.6, roughness: 0.15, emissive: 0x080818 },
            blackSquare: { color: 0x050508, metalness: 0.7, roughness: 0.1, emissive: 0x04040c },
            boardEdge: { color: 0x6644ff, metalness: 0.85, roughness: 0.08, emissive: 0x201050 },
            minimapLight: '#201840',
            minimapDark: '#101020'
        },
        coral: {
            name: 'Coral Reef',
            whiteSquare: { color: 0xffe4d0, metalness: 0.25, roughness: 0.35 },
            blackSquare: { color: 0xff6b6b, metalness: 0.35, roughness: 0.3 },
            boardEdge: { color: 0x00b4d8, metalness: 0.45, roughness: 0.25 },
            minimapLight: '#ffe4d0',
            minimapDark: '#ff6b6b'
        },
        deepSea: {
            name: 'Deep Sea',
            whiteSquare: { color: 0x1a3040, metalness: 0.5, roughness: 0.25, emissive: 0x082030 },
            blackSquare: { color: 0x0a1820, metalness: 0.6, roughness: 0.2, emissive: 0x040c18 },
            boardEdge: { color: 0x0088aa, metalness: 0.7, roughness: 0.15, emissive: 0x002840 },
            minimapLight: '#2a4050',
            minimapDark: '#1a3040'
        },
        jungle: {
            name: 'Jungle',
            whiteSquare: { color: 0xa8c870, metalness: 0.2, roughness: 0.45 },
            blackSquare: { color: 0x2d4a20, metalness: 0.25, roughness: 0.4 },
            boardEdge: { color: 0x4a3228, metalness: 0.35, roughness: 0.45 },
            minimapLight: '#a8c870',
            minimapDark: '#2d4a20'
        },
        bamboo: {
            name: 'Bamboo',
            whiteSquare: { color: 0xf5f0e0, metalness: 0.15, roughness: 0.5 },
            blackSquare: { color: 0x6b8e4e, metalness: 0.2, roughness: 0.45 },
            boardEdge: { color: 0x4a5a38, metalness: 0.25, roughness: 0.45 },
            minimapLight: '#f5f0e0',
            minimapDark: '#6b8e4e'
        },
        volcanic: {
            name: 'Volcanic',
            whiteSquare: { color: 0x3a2a2a, metalness: 0.45, roughness: 0.35, emissive: 0x180808 },
            blackSquare: { color: 0x1a1010, metalness: 0.55, roughness: 0.3, emissive: 0x0c0404 },
            boardEdge: { color: 0xff3300, metalness: 0.7, roughness: 0.2, emissive: 0x500c00 },
            minimapLight: '#5a4a4a',
            minimapDark: '#3a2a2a'
        },
        glacier: {
            name: 'Glacier',
            whiteSquare: { color: 0xf0f8ff, metalness: 0.6, roughness: 0.1 },
            blackSquare: { color: 0x87ceeb, metalness: 0.65, roughness: 0.08 },
            boardEdge: { color: 0x4682b4, metalness: 0.7, roughness: 0.06 },
            minimapLight: '#f0f8ff',
            minimapDark: '#87ceeb'
        },
        sandstorm: {
            name: 'Sandstorm',
            whiteSquare: { color: 0xf4e4c0, metalness: 0.15, roughness: 0.55 },
            blackSquare: { color: 0xb8956a, metalness: 0.2, roughness: 0.5 },
            boardEdge: { color: 0x8b6914, metalness: 0.3, roughness: 0.45 },
            minimapLight: '#f4e4c0',
            minimapDark: '#b8956a'
        },
        
        // ============================================
        // LUXURY / PREMIUM THEMES
        // ============================================
        
        blackGold: {
            name: 'Black & Gold',
            whiteSquare: { color: 0xffd700, metalness: 0.8, roughness: 0.1 },
            blackSquare: { color: 0x0a0a0a, metalness: 0.9, roughness: 0.08 },
            boardEdge: { color: 0xb8860b, metalness: 0.85, roughness: 0.1, emissive: 0x302000 },
            minimapLight: '#ffd700',
            minimapDark: '#1a1a1a'
        },
        diamond: {
            name: 'Diamond',
            whiteSquare: { color: 0xffffff, metalness: 0.9, roughness: 0.02, transparent: true, opacity: 0.6 },
            blackSquare: { color: 0xe0e0e8, metalness: 0.95, roughness: 0.01, transparent: true, opacity: 0.7 },
            boardEdge: { color: 0xb9f2ff, metalness: 0.98, roughness: 0.01 },
            minimapLight: 'rgba(255,255,255,0.8)',
            minimapDark: 'rgba(200,200,220,0.7)'
        },
        obsidianGold: {
            name: 'Obsidian Gold',
            whiteSquare: { color: 0xd4af37, metalness: 0.75, roughness: 0.12 },
            blackSquare: { color: 0x1a1a1a, metalness: 0.85, roughness: 0.08 },
            boardEdge: { color: 0xffd700, metalness: 0.9, roughness: 0.05, emissive: 0x302800 },
            minimapLight: '#d4af37',
            minimapDark: '#1a1a1a'
        },
        ivoryEbony: {
            name: 'Ivory & Ebony',
            whiteSquare: { color: 0xfffff0, metalness: 0.2, roughness: 0.3 },
            blackSquare: { color: 0x101010, metalness: 0.3, roughness: 0.25 },
            boardEdge: { color: 0x8b4513, metalness: 0.4, roughness: 0.3 },
            minimapLight: '#fffff0',
            minimapDark: '#101010'
        },
        champagne: {
            name: 'Champagne',
            whiteSquare: { color: 0xf7e7ce, metalness: 0.45, roughness: 0.2 },
            blackSquare: { color: 0xd4a574, metalness: 0.5, roughness: 0.18 },
            boardEdge: { color: 0xb8860b, metalness: 0.65, roughness: 0.15 },
            minimapLight: '#f7e7ce',
            minimapDark: '#d4a574'
        },
        titanium: {
            name: 'Titanium',
            whiteSquare: { color: 0xd0d0d8, metalness: 0.85, roughness: 0.12 },
            blackSquare: { color: 0x505058, metalness: 0.9, roughness: 0.1 },
            boardEdge: { color: 0x808088, metalness: 0.92, roughness: 0.08 },
            minimapLight: '#d0d0d8',
            minimapDark: '#505058'
        },
        carbonFiber: {
            name: 'Carbon Fiber',
            whiteSquare: { color: 0x4a4a4a, metalness: 0.7, roughness: 0.2 },
            blackSquare: { color: 0x1a1a1a, metalness: 0.8, roughness: 0.15 },
            boardEdge: { color: 0x2a2a2a, metalness: 0.85, roughness: 0.1 },
            minimapLight: '#4a4a4a',
            minimapDark: '#1a1a1a'
        },
        
        // ============================================
        // RETRO / VINTAGE GAME THEMES
        // ============================================
        
        gameboy: {
            name: 'GameBoy',
            whiteSquare: { color: 0x9bbc0f, metalness: 0.1, roughness: 0.6 },
            blackSquare: { color: 0x0f380f, metalness: 0.15, roughness: 0.55 },
            boardEdge: { color: 0x306230, metalness: 0.2, roughness: 0.5 },
            minimapLight: '#9bbc0f',
            minimapDark: '#0f380f'
        },
        commodore: {
            name: 'Commodore 64',
            whiteSquare: { color: 0x7869c4, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0x352879, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x40318d, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#7869c4',
            minimapDark: '#352879'
        },
        atari: {
            name: 'Atari',
            whiteSquare: { color: 0xf0e0c0, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0xb04000, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x804000, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#f0e0c0',
            minimapDark: '#b04000'
        },
        arcade: {
            name: 'Arcade',
            whiteSquare: { color: 0x1a1a40, metalness: 0.4, roughness: 0.3, emissive: 0x101030 },
            blackSquare: { color: 0x0a0a20, metalness: 0.5, roughness: 0.25, emissive: 0x080818 },
            boardEdge: { color: 0xff00ff, metalness: 0.6, roughness: 0.2, emissive: 0x400040 },
            minimapLight: '#2a2a60',
            minimapDark: '#1a1a40'
        },
        synthwave: {
            name: 'Synthwave',
            whiteSquare: { color: 0x1a0a30, metalness: 0.5, roughness: 0.25, emissive: 0x200840 },
            blackSquare: { color: 0x0a0518, metalness: 0.6, roughness: 0.2, emissive: 0x100420 },
            boardEdge: { color: 0xff0080, metalness: 0.75, roughness: 0.15, emissive: 0x600030 },
            minimapLight: '#301050',
            minimapDark: '#1a0a30'
        },
        vaporwave: {
            name: 'Vaporwave',
            whiteSquare: { color: 0xff71ce, metalness: 0.4, roughness: 0.25, emissive: 0x301020 },
            blackSquare: { color: 0x01cdfe, metalness: 0.45, roughness: 0.2, emissive: 0x103040 },
            boardEdge: { color: 0xb967ff, metalness: 0.55, roughness: 0.18, emissive: 0x301050 },
            minimapLight: '#ff71ce',
            minimapDark: '#01cdfe'
        },
        pixel: {
            name: 'Pixel Art',
            whiteSquare: { color: 0xf0f0f0, metalness: 0.05, roughness: 0.7 },
            blackSquare: { color: 0x505050, metalness: 0.1, roughness: 0.65 },
            boardEdge: { color: 0x303030, metalness: 0.15, roughness: 0.6 },
            minimapLight: '#f0f0f0',
            minimapDark: '#505050'
        },
        
        // ============================================
        // SPECIAL EFFECT THEMES
        // ============================================
        
        xray: {
            name: 'X-Ray',
            whiteSquare: { color: 0x80c0ff, metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.5 },
            blackSquare: { color: 0x204080, metalness: 0.7, roughness: 0.1, transparent: true, opacity: 0.6 },
            boardEdge: { color: 0x4080c0, metalness: 0.8, roughness: 0.08, transparent: true, opacity: 0.7 },
            minimapLight: 'rgba(128,192,255,0.6)',
            minimapDark: 'rgba(32,64,128,0.7)'
        },
        infrared: {
            name: 'Infrared',
            whiteSquare: { color: 0xff4040, metalness: 0.5, roughness: 0.25, emissive: 0x300808 },
            blackSquare: { color: 0x800000, metalness: 0.6, roughness: 0.2, emissive: 0x180404 },
            boardEdge: { color: 0xff0000, metalness: 0.7, roughness: 0.15, emissive: 0x400000 },
            minimapLight: '#ff4040',
            minimapDark: '#800000'
        },
        thermal: {
            name: 'Thermal',
            whiteSquare: { color: 0xffff00, metalness: 0.4, roughness: 0.3, emissive: 0x303000 },
            blackSquare: { color: 0xff0000, metalness: 0.5, roughness: 0.25, emissive: 0x300000 },
            boardEdge: { color: 0xff8800, metalness: 0.6, roughness: 0.2, emissive: 0x302000 },
            minimapLight: '#ffff00',
            minimapDark: '#ff0000'
        },
        nightVision: {
            name: 'Night Vision',
            whiteSquare: { color: 0x40ff40, metalness: 0.4, roughness: 0.25, emissive: 0x084008 },
            blackSquare: { color: 0x004000, metalness: 0.5, roughness: 0.2, emissive: 0x041004 },
            boardEdge: { color: 0x00ff00, metalness: 0.6, roughness: 0.15, emissive: 0x008000 },
            minimapLight: '#40ff40',
            minimapDark: '#004000'
        },
        blacklight: {
            name: 'Blacklight',
            whiteSquare: { color: 0x4000ff, metalness: 0.5, roughness: 0.2, emissive: 0x100080 },
            blackSquare: { color: 0x100040, metalness: 0.6, roughness: 0.15, emissive: 0x080040 },
            boardEdge: { color: 0x8000ff, metalness: 0.75, roughness: 0.1, emissive: 0x3000a0 },
            minimapLight: '#6020ff',
            minimapDark: '#200060'
        },
        glitch: {
            name: 'Glitch',
            whiteSquare: { color: 0x00ffff, metalness: 0.5, roughness: 0.2, emissive: 0x004040 },
            blackSquare: { color: 0xff00ff, metalness: 0.55, roughness: 0.18, emissive: 0x400040 },
            boardEdge: { color: 0xffff00, metalness: 0.6, roughness: 0.15, emissive: 0x404000 },
            minimapLight: '#00ffff',
            minimapDark: '#ff00ff'
        },
        negative: {
            name: 'Negative',
            whiteSquare: { color: 0x0a0a0a, metalness: 0.4, roughness: 0.3 },
            blackSquare: { color: 0xf0f0f0, metalness: 0.35, roughness: 0.35 },
            boardEdge: { color: 0x808080, metalness: 0.45, roughness: 0.3 },
            minimapLight: '#0a0a0a',
            minimapDark: '#f0f0f0'
        },
        sepia: {
            name: 'Sepia',
            whiteSquare: { color: 0xf5e8d0, metalness: 0.1, roughness: 0.5 },
            blackSquare: { color: 0x8b6914, metalness: 0.15, roughness: 0.45 },
            boardEdge: { color: 0x704214, metalness: 0.2, roughness: 0.45 },
            minimapLight: '#f5e8d0',
            minimapDark: '#8b6914'
        },
        monochrome: {
            name: 'Monochrome',
            whiteSquare: { color: 0xffffff, metalness: 0.2, roughness: 0.4 },
            blackSquare: { color: 0x000000, metalness: 0.3, roughness: 0.35 },
            boardEdge: { color: 0x404040, metalness: 0.35, roughness: 0.35 },
            minimapLight: '#ffffff',
            minimapDark: '#000000'
        },
        blueprint: {
            name: 'Blueprint',
            whiteSquare: { color: 0x4080c0, metalness: 0.3, roughness: 0.4 },
            blackSquare: { color: 0x1a4070, metalness: 0.35, roughness: 0.35 },
            boardEdge: { color: 0x0a2040, metalness: 0.4, roughness: 0.35 },
            minimapLight: '#4080c0',
            minimapDark: '#1a4070'
        }
    },
    
    // Background Themes
    BACKGROUNDS: {
        gradient: {
            name: 'Gradient',
            color: 0x0a0a0f,
            fogColor: 0x1a0033,
            fogNear: 15,
            fogFar: 50
        },
        stars: {
            name: 'Stars',
            color: 0x000005,
            particles: true,
            particleCount: 800
        },
        scifi: {
            name: 'Sci-Fi',
            color: 0x0a1628,
            fogColor: 0x162d50,
            fogNear: 10,
            fogFar: 40,
            gridLines: true
        },
        forest: {
            name: 'Forest',
            color: 0x0a1a0a,
            fogColor: 0x1a2f1a,
            fogNear: 12,
            fogFar: 35
        },
        black: {
            name: 'Black',
            color: 0x000000,
            fogColor: null,
            fogNear: 0,
            fogFar: 0
        },
        // New backgrounds
        sunset: {
            name: 'Sunset',
            color: 0x1a0a15,
            fogColor: 0x4a1530,
            fogNear: 12,
            fogFar: 40
        },
        ocean: {
            name: 'Ocean',
            color: 0x051525,
            fogColor: 0x0a2a4a,
            fogNear: 15,
            fogFar: 45
        },
        aurora: {
            name: 'Aurora',
            color: 0x050a15,
            fogColor: 0x102030,
            fogNear: 10,
            fogFar: 50,
            particles: true,
            particleCount: 400
        },
        lava: {
            name: 'Lava',
            color: 0x0a0500,
            fogColor: 0x1a0800,
            fogNear: 8,
            fogFar: 35
        },
        snow: {
            name: 'Snow',
            color: 0x0a0a12,
            fogColor: 0x1a1a25,
            fogNear: 15,
            fogFar: 50,
            particles: true,
            particleCount: 600
        },
        void: {
            name: 'Void',
            color: 0x020208,
            fogColor: 0x050510,
            fogNear: 20,
            fogFar: 60
        },
        nebula: {
            name: 'Nebula',
            color: 0x0a0515,
            fogColor: 0x200a30,
            fogNear: 10,
            fogFar: 45,
            particles: true,
            particleCount: 500
        },
        // New vivid backgrounds with distinct colors
        crimson: {
            name: 'Crimson',
            color: 0x1a0505,
            fogColor: 0x4a0a0a,
            fogNear: 10,
            fogFar: 40,
            particles: true,
            particleCount: 400,
            particleColor: 0xff3333
        },
        emerald: {
            name: 'Emerald',
            color: 0x051a0a,
            fogColor: 0x0a4a1a,
            fogNear: 10,
            fogFar: 40,
            particles: true,
            particleCount: 400,
            particleColor: 0x33ff66
        },
        cyberpunk: {
            name: 'Cyberpunk',
            color: 0x0a0515,
            fogColor: 0x3a0a4a,
            fogNear: 8,
            fogFar: 35,
            particles: true,
            particleCount: 600,
            particleColor: 0xff00ff
        },
        matrix: {
            name: 'Matrix',
            color: 0x000500,
            fogColor: 0x001a00,
            fogNear: 12,
            fogFar: 50,
            particles: true,
            particleCount: 800,
            particleColor: 0x00ff00
        },
        golden: {
            name: 'Golden',
            color: 0x1a1505,
            fogColor: 0x4a3a0a,
            fogNear: 12,
            fogFar: 45,
            particles: true,
            particleCount: 300,
            particleColor: 0xffcc00
        },
        arctic_night: {
            name: 'Arctic Night',
            color: 0x050a1a,
            fogColor: 0x0a1a4a,
            fogNear: 15,
            fogFar: 50,
            particles: true,
            particleCount: 500,
            particleColor: 0x88ccff
        },
        hell: {
            name: 'Inferno',
            color: 0x150500,
            fogColor: 0x3a1500,
            fogNear: 8,
            fogFar: 35,
            particles: true,
            particleCount: 600,
            particleColor: 0xff4400
        },
        royal_purple: {
            name: 'Royal Purple',
            color: 0x0a0515,
            fogColor: 0x2a0a4a,
            fogNear: 12,
            fogFar: 45,
            particles: true,
            particleCount: 400,
            particleColor: 0xaa55ff
        }
    },
    
    // Piece Materials
    PIECE_MATERIALS: {
        marble: {
            name: 'Marble',
            white: { color: 0xfcfaf5, metalness: 0.0, roughness: 0.12, clearcoat: 1.0 },
            black: { color: 0x080810, metalness: 0.4, roughness: 0.08, clearcoat: 1.0 }
        },
        obsidian: {
            name: 'Obsidian',
            white: { color: 0xe0e0e8, metalness: 0.3, roughness: 0.1, clearcoat: 0.8 },
            black: { color: 0x0a0a18, metalness: 0.6, roughness: 0.05, clearcoat: 1.0 }
        },
        gold: {
            name: 'Gold',
            white: { color: 0xffd700, metalness: 0.9, roughness: 0.15 },
            black: { color: 0x1a1a1a, metalness: 0.8, roughness: 0.2 }
        },
        wood: {
            name: 'Wood',
            white: { color: 0xdeb887, metalness: 0.0, roughness: 0.6 },
            black: { color: 0x4a3728, metalness: 0.0, roughness: 0.55 }
        },
        glass: {
            name: 'Glass',
            white: { color: 0xffffff, metalness: 0.0, roughness: 0.0, transparent: true, opacity: 0.4, transmission: 0.8 },
            black: { color: 0x1a1a2e, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.6, transmission: 0.5 }
        },
        // New piece materials
        jade: {
            name: 'Jade',
            white: { color: 0xb8e0c8, metalness: 0.2, roughness: 0.15, clearcoat: 0.9 },
            black: { color: 0x0a3020, metalness: 0.3, roughness: 0.12, clearcoat: 0.9 }
        },
        ruby: {
            name: 'Ruby',
            white: { color: 0xffd4d4, metalness: 0.3, roughness: 0.1, clearcoat: 1.0 },
            black: { color: 0x8b0000, metalness: 0.5, roughness: 0.08, clearcoat: 1.0 }
        },
        sapphire: {
            name: 'Sapphire',
            white: { color: 0xd4e4ff, metalness: 0.3, roughness: 0.1, clearcoat: 1.0 },
            black: { color: 0x000080, metalness: 0.5, roughness: 0.08, clearcoat: 1.0 }
        },
        bronze: {
            name: 'Bronze',
            white: { color: 0xf0d0a0, metalness: 0.7, roughness: 0.25 },
            black: { color: 0x8b4513, metalness: 0.8, roughness: 0.2 }
        },
        silver: {
            name: 'Silver',
            white: { color: 0xf8f8f8, metalness: 0.85, roughness: 0.1 },
            black: { color: 0x707080, metalness: 0.9, roughness: 0.08 }
        },
        ivory: {
            name: 'Ivory',
            white: { color: 0xfffff0, metalness: 0.0, roughness: 0.25, clearcoat: 0.6 },
            black: { color: 0x2a2420, metalness: 0.1, roughness: 0.2, clearcoat: 0.6 }
        },
        chrome: {
            name: 'Chrome',
            white: { color: 0xfafafa, metalness: 0.95, roughness: 0.05 },
            black: { color: 0x202020, metalness: 0.95, roughness: 0.05 }
        },
        neon: {
            name: 'Neon',
            white: { color: 0x00ffff, metalness: 0.3, roughness: 0.2, emissive: 0x003333 },
            black: { color: 0xff00ff, metalness: 0.3, roughness: 0.2, emissive: 0x330033 }
        }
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
// CHESS CLOCK - Timer System
// =========================================================

class ChessClock {
    constructor() {
        this.whiteTime = 600; // 10 minutes default (in seconds)
        this.blackTime = 600;
        this.initialTime = 600;
        this.isRunning = false;
        this.currentPlayer = 'w';
        this.intervalId = null;
        this.enabled = true;
        this.onTimeOut = null;
        
        this.whiteElement = document.getElementById('white-clock');
        this.blackElement = document.getElementById('black-clock');
    }
    
    /**
     * Set time control
     */
    setTime(seconds) {
        this.initialTime = seconds;
        this.whiteTime = seconds;
        this.blackTime = seconds;
        this.enabled = seconds > 0;
        this.updateDisplay();
        
        if (!this.enabled) {
            this.whiteElement?.classList.add('hidden');
            this.blackElement?.classList.add('hidden');
        } else {
            this.whiteElement?.classList.remove('hidden');
            this.blackElement?.classList.remove('hidden');
        }
    }
    
    /**
     * Start the clock for current player
     */
    start(player = 'w') {
        if (!this.enabled) return;
        
        this.currentPlayer = player;
        this.isRunning = true;
        this.updateActiveState();
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        
        this.intervalId = setInterval(() => this.tick(), 100);
    }
    
    /**
     * Stop the clock
     */
    stop() {
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.whiteElement?.classList.remove('active');
        this.blackElement?.classList.remove('active');
    }
    
    /**
     * Switch to other player's clock
     */
    switchPlayer() {
        if (!this.enabled || !this.isRunning) return;
        
        this.currentPlayer = this.currentPlayer === 'w' ? 'b' : 'w';
        this.updateActiveState();
    }
    
    /**
     * Update active state visual
     */
    updateActiveState() {
        if (this.currentPlayer === 'w') {
            this.whiteElement?.classList.add('active');
            this.blackElement?.classList.remove('active');
        } else {
            this.blackElement?.classList.add('active');
            this.whiteElement?.classList.remove('active');
        }
    }
    
    /**
     * Clock tick - called every 100ms
     */
    tick() {
        if (!this.isRunning) return;
        
        if (this.currentPlayer === 'w') {
            this.whiteTime -= 0.1;
            if (this.whiteTime <= 0) {
                this.whiteTime = 0;
                this.stop();
                if (this.onTimeOut) this.onTimeOut('w');
            }
        } else {
            this.blackTime -= 0.1;
            if (this.blackTime <= 0) {
                this.blackTime = 0;
                this.stop();
                if (this.onTimeOut) this.onTimeOut('b');
            }
        }
        
        this.updateDisplay();
        this.checkLowTime();
    }
    
    /**
     * Check for low time warning
     */
    checkLowTime() {
        const lowTimeThreshold = 30; // 30 seconds
        
        if (this.whiteTime <= lowTimeThreshold && this.whiteTime > 0) {
            this.whiteElement?.classList.add('low-time');
        } else {
            this.whiteElement?.classList.remove('low-time');
        }
        
        if (this.blackTime <= lowTimeThreshold && this.blackTime > 0) {
            this.blackElement?.classList.add('low-time');
        } else {
            this.blackElement?.classList.remove('low-time');
        }
    }
    
    /**
     * Update clock display
     */
    updateDisplay() {
        const formatTime = (seconds) => {
            const mins = Math.floor(Math.max(0, seconds) / 60);
            const secs = Math.floor(Math.max(0, seconds) % 60);
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        };
        
        const whiteTimeEl = this.whiteElement?.querySelector('.clock-time');
        const blackTimeEl = this.blackElement?.querySelector('.clock-time');
        
        if (whiteTimeEl) whiteTimeEl.textContent = formatTime(this.whiteTime);
        if (blackTimeEl) blackTimeEl.textContent = formatTime(this.blackTime);
    }
    
    /**
     * Reset clocks
     */
    reset() {
        this.stop();
        this.whiteTime = this.initialTime;
        this.blackTime = this.initialTime;
        this.currentPlayer = 'w';
        this.whiteElement?.classList.remove('low-time');
        this.blackElement?.classList.remove('low-time');
        this.updateDisplay();
    }
    
    /**
     * Get current times
     */
    getTimes() {
        return {
            white: this.whiteTime,
            black: this.blackTime
        };
    }
}

// =========================================================
// STATS MANAGER - Game Statistics & History
// =========================================================

class StatsManager {
    constructor() {
        this.storageKey = 'chess3d-stats';
        this.stats = this.load();
    }
    
    /**
     * Load stats from localStorage
     */
    load() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Failed to load stats:', e);
        }
        
        return {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            totalMoves: 0,
            history: []
        };
    }
    
    /**
     * Save stats to localStorage
     */
    save() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.stats));
        } catch (e) {
            console.warn('Failed to save stats:', e);
        }
    }
    
    /**
     * Record game result
     */
    recordGame(result, moves, opponent = 'Human', playerColor = 'w') {
        this.stats.gamesPlayed++;
        this.stats.totalMoves += moves;
        
        // result: 'win', 'loss', 'draw'
        if (result === 'win') {
            this.stats.wins++;
        } else if (result === 'loss') {
            this.stats.losses++;
        } else {
            this.stats.draws++;
        }
        
        // Add to history (keep last 10)
        this.stats.history.unshift({
            date: new Date().toISOString(),
            result,
            moves,
            opponent,
            playerColor
        });
        
        if (this.stats.history.length > 10) {
            this.stats.history = this.stats.history.slice(0, 10);
        }
        
        this.save();
    }
    
    /**
     * Get win rate
     */
    getWinRate() {
        if (this.stats.gamesPlayed === 0) return 0;
        return Math.round((this.stats.wins / this.stats.gamesPlayed) * 100);
    }
    
    /**
     * Get average moves per game
     */
    getAvgMoves() {
        if (this.stats.gamesPlayed === 0) return 0;
        return Math.round(this.stats.totalMoves / this.stats.gamesPlayed);
    }
    
    /**
     * Reset all stats
     */
    reset() {
        this.stats = {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            totalMoves: 0,
            history: []
        };
        this.save();
    }
    
    /**
     * Get stats summary
     */
    getSummary() {
        return {
            ...this.stats,
            winRate: this.getWinRate(),
            avgMoves: this.getAvgMoves()
        };
    }
}

// =========================================================
// PGN MANAGER - Export/Import Game Notation
// =========================================================

class PGNManager {
    constructor() {
        this.pieceSymbols = {
            k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: ''
        };
    }
    
    /**
     * Generate PGN from move history
     */
    generatePGN(moveHistory, result = '*', metadata = {}) {
        let pgn = '';
        
        // Headers
        pgn += `[Event "${metadata.event || 'Casual Game'}"]\n`;
        pgn += `[Site "Grandmaster's Arena"]\n`;
        pgn += `[Date "${new Date().toISOString().split('T')[0]}"]\n`;
        pgn += `[White "${metadata.white || 'Player'}"]\n`;
        pgn += `[Black "${metadata.black || 'Player'}"]\n`;
        pgn += `[Result "${result}"]\n\n`;
        
        // Moves
        let moveText = '';
        for (let i = 0; i < moveHistory.length; i++) {
            const move = moveHistory[i];
            if (i % 2 === 0) {
                moveText += `${Math.floor(i / 2) + 1}. `;
            }
            moveText += move.notation + ' ';
        }
        moveText += result;
        
        // Wrap lines at 80 chars
        const words = moveText.split(' ');
        let line = '';
        for (const word of words) {
            if (line.length + word.length > 80) {
                pgn += line.trim() + '\n';
                line = '';
            }
            line += word + ' ';
        }
        pgn += line.trim();
        
        return pgn;
    }
    
    /**
     * Generate FEN from board state
     */
    generateFEN(board, currentPlayer, castlingRights, enPassantTarget, halfMoveClock, fullMoveNumber) {
        let fen = '';
        
        // Board position
        for (let row = 7; row >= 0; row--) {
            let emptyCount = 0;
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece) {
                    if (emptyCount > 0) {
                        fen += emptyCount;
                        emptyCount = 0;
                    }
                    let symbol = piece.type;
                    if (piece.color === 'w') {
                        symbol = symbol.toUpperCase();
                    }
                    fen += symbol;
                } else {
                    emptyCount++;
                }
            }
            if (emptyCount > 0) {
                fen += emptyCount;
            }
            if (row > 0) fen += '/';
        }
        
        // Active color
        fen += ' ' + currentPlayer;
        
        // Castling rights
        let castling = '';
        if (castlingRights.w.kingSide) castling += 'K';
        if (castlingRights.w.queenSide) castling += 'Q';
        if (castlingRights.b.kingSide) castling += 'k';
        if (castlingRights.b.queenSide) castling += 'q';
        fen += ' ' + (castling || '-');
        
        // En passant
        if (enPassantTarget) {
            const file = String.fromCharCode(97 + enPassantTarget.col);
            const rank = enPassantTarget.row + 1;
            fen += ' ' + file + rank;
        } else {
            fen += ' -';
        }
        
        // Halfmove clock and fullmove number
        fen += ' ' + halfMoveClock;
        fen += ' ' + fullMoveNumber;
        
        return fen;
    }
    
    /**
     * Parse FEN and return board state
     */
    parseFEN(fen) {
        const parts = fen.trim().split(/\s+/);
        if (parts.length < 4) {
            throw new Error('Invalid FEN: not enough parts');
        }
        
        const [position, activeColor, castling, enPassant] = parts;
        const halfMoveClock = parseInt(parts[4]) || 0;
        const fullMoveNumber = parseInt(parts[5]) || 1;
        
        // Parse board
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        const rows = position.split('/');
        
        if (rows.length !== 8) {
            throw new Error('Invalid FEN: wrong number of rows');
        }
        
        for (let row = 0; row < 8; row++) {
            let col = 0;
            for (const char of rows[7 - row]) {
                if (char >= '1' && char <= '8') {
                    col += parseInt(char);
                } else {
                    const color = char === char.toUpperCase() ? 'w' : 'b';
                    const type = char.toLowerCase();
                    if (!'kqrbnp'.includes(type)) {
                        throw new Error(`Invalid FEN: unknown piece ${char}`);
                    }
                    board[row][col] = { type, color };
                    col++;
                }
            }
        }
        
        // Parse castling rights
        const castlingRights = {
            w: { kingSide: castling.includes('K'), queenSide: castling.includes('Q') },
            b: { kingSide: castling.includes('k'), queenSide: castling.includes('q') }
        };
        
        // Parse en passant
        let enPassantTarget = null;
        if (enPassant !== '-') {
            const col = enPassant.charCodeAt(0) - 97;
            const row = parseInt(enPassant[1]) - 1;
            enPassantTarget = { row, col };
        }
        
        return {
            board,
            currentPlayer: activeColor,
            castlingRights,
            enPassantTarget,
            halfMoveClock,
            fullMoveNumber
        };
    }
    
    /**
     * Parse simple PGN move list
     */
    parsePGNMoves(pgn) {
        // Remove headers
        let moves = pgn.replace(/\[.*?\]/g, '').trim();
        
        // Remove comments
        moves = moves.replace(/\{.*?\}/g, '');
        
        // Remove move numbers and result
        moves = moves.replace(/\d+\./g, '').replace(/1-0|0-1|1\/2-1\/2|\*/g, '');
        
        // Split into individual moves
        return moves.split(/\s+/).filter(m => m.length > 0);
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
    
    /**
     * Parse algebraic notation and return from/to coordinates
     * @param {string} notation - Algebraic notation like "e4", "Nf3", "O-O"
     * @returns {Object|null} - { from, to, promotion } or null if invalid
     */
    parseMoveNotation(notation) {
        // Clean up notation
        notation = notation.replace(/[+#!?]/g, '').trim();
        
        // Handle castling
        if (notation === 'O-O' || notation === '0-0') {
            const row = this.currentPlayer === 'w' ? 0 : 7;
            return { from: { row, col: 4 }, to: { row, col: 6 } };
        }
        if (notation === 'O-O-O' || notation === '0-0-0') {
            const row = this.currentPlayer === 'w' ? 0 : 7;
            return { from: { row, col: 4 }, to: { row, col: 2 } };
        }
        
        // Parse piece type
        let pieceType = 'p';
        let startIdx = 0;
        
        if ('KQRBN'.includes(notation[0])) {
            pieceType = notation[0].toLowerCase();
            startIdx = 1;
        }
        
        // Handle promotion
        let promotion = null;
        if (notation.includes('=')) {
            const promoIdx = notation.indexOf('=');
            promotion = notation[promoIdx + 1].toLowerCase();
            notation = notation.substring(0, promoIdx);
        }
        
        // Remove capture symbol
        notation = notation.replace('x', '');
        
        // Extract destination (last 2 characters)
        const destStr = notation.slice(-2);
        const toCol = destStr.charCodeAt(0) - 97;
        const toRow = parseInt(destStr[1]) - 1;
        
        if (toCol < 0 || toCol > 7 || toRow < 0 || toRow > 7) {
            return null;
        }
        
        // Extract disambiguation (characters between piece and destination)
        const disambig = notation.substring(startIdx, notation.length - 2);
        let disambigCol = -1;
        let disambigRow = -1;
        
        for (const char of disambig) {
            if (char >= 'a' && char <= 'h') {
                disambigCol = char.charCodeAt(0) - 97;
            } else if (char >= '1' && char <= '8') {
                disambigRow = parseInt(char) - 1;
            }
        }
        
        // Find the piece that can make this move
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (!piece || piece.color !== this.currentPlayer || piece.type !== pieceType) {
                    continue;
                }
                
                // Check disambiguation
                if (disambigCol >= 0 && col !== disambigCol) continue;
                if (disambigRow >= 0 && row !== disambigRow) continue;
                
                // Check if this piece can move to destination
                const validMoves = this.getValidMoves(row, col);
                for (const move of validMoves) {
                    if (move.row === toRow && move.col === toCol) {
                        return {
                            from: { row, col },
                            to: { row: toRow, col: toCol },
                            promotion
                        };
                    }
                }
            }
        }
        
        return null;
    }
}

// =========================================================
// MATERIAL FACTORY - Procedural PBR Materials
// =========================================================

class MaterialFactory {
    constructor() {
        this.materials = {};
        this.noiseTextures = {};
        this._createNoiseTextures();
        this._createMaterials();
    }
    
    /**
     * Create procedural noise textures for realistic surface variation
     */
    _createNoiseTextures() {
        // Create marble-like noise texture for white pieces
        this.noiseTextures.marble = this._generateMarbleTexture(512);
        
        // Create obsidian-like noise texture for black pieces
        this.noiseTextures.obsidian = this._generateObsidianTexture(512);
    }
    
    /**
     * Generate marble texture with veins
     */
    _generateMarbleTexture(size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base color - warm white
        ctx.fillStyle = '#fefefa';
        ctx.fillRect(0, 0, size, size);
        
        // Add subtle veins
        ctx.globalAlpha = 0.03;
        for (let i = 0; i < 50; i++) {
            ctx.strokeStyle = `hsl(${30 + Math.random() * 20}, ${10 + Math.random() * 10}%, ${85 + Math.random() * 10}%)`;
            ctx.lineWidth = 1 + Math.random() * 3;
            ctx.beginPath();
            
            let x = Math.random() * size;
            let y = Math.random() * size;
            ctx.moveTo(x, y);
            
            for (let j = 0; j < 10; j++) {
                x += (Math.random() - 0.5) * 100;
                y += (Math.random() - 0.5) * 100;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        // Add noise
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * 8;
            data[i] = Math.min(255, Math.max(0, data[i] + noise));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
        }
        ctx.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    }
    
    /**
     * Generate obsidian texture with subtle variations
     */
    _generateObsidianTexture(size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base - deep black with slight blue tint
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, '#0a0a12');
        gradient.addColorStop(1, '#050508');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Add subtle reflective patches
        ctx.globalAlpha = 0.05;
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 20 + Math.random() * 60;
            
            const patchGrad = ctx.createRadialGradient(x, y, 0, x, y, r);
            patchGrad.addColorStop(0, '#2a2a3a');
            patchGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = patchGrad;
            ctx.fillRect(0, 0, size, size);
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    }
    
    /**
     * Generate roughness map for surface micro-detail
     */
    _generateRoughnessMap(size, baseRoughness = 0.5, variation = 0.1) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Fill with base roughness
        const baseValue = Math.floor(baseRoughness * 255);
        ctx.fillStyle = `rgb(${baseValue}, ${baseValue}, ${baseValue})`;
        ctx.fillRect(0, 0, size, size);
        
        // Add noise variation
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * variation * 255;
            const value = Math.min(255, Math.max(0, baseValue + noise));
            data[i] = value;
            data[i + 1] = value;
            data[i + 2] = value;
        }
        ctx.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    }

    _createMaterials() {
        // =========================================================
        // WHITE PIECE MATERIAL - Marble / Ivory / Ceramic
        // =========================================================
        this.materials.whitePiece = new THREE.MeshPhysicalMaterial({
            color: 0xfcfaf5,
            map: this.noiseTextures.marble,
            metalness: 0.0,
            roughness: 0.12,
            roughnessMap: this._generateRoughnessMap(256, 0.12, 0.05),
            
            // Clearcoat for polished surface
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            
            // Subsurface scattering simulation via sheen
            sheen: 0.3,
            sheenRoughness: 0.2,
            sheenColor: new THREE.Color(0xfff8e8),
            
            // Slight transmission for marble translucency
            transmission: 0.02,
            thickness: 0.5,
            
            // Reflections
            reflectivity: 0.95,
            envMapIntensity: 1.2,
            ior: 1.5,
            
            // Subtle self-illumination for visibility
            emissive: 0xffffff,
            emissiveIntensity: 0.02
        });
        
        // =========================================================
        // BLACK PIECE MATERIAL - Obsidian / Polished Onyx
        // =========================================================
        this.materials.blackPiece = new THREE.MeshPhysicalMaterial({
            color: 0x080810,
            map: this.noiseTextures.obsidian,
            metalness: 0.4,
            roughness: 0.08,
            roughnessMap: this._generateRoughnessMap(256, 0.08, 0.03),
            
            // High clearcoat for glass-like polish
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            
            // Sheen for depth
            sheen: 0.5,
            sheenRoughness: 0.15,
            sheenColor: new THREE.Color(0x1a1a2e),
            
            // Strong reflections
            reflectivity: 1.0,
            envMapIntensity: 2.5,
            ior: 2.4, // Obsidian-like IOR
            
            // Blue-ish emissive for edge visibility
            emissive: 0x0a0a18,
            emissiveIntensity: 0.08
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
    
    /**
     * Update piece materials based on material preset
     */
    updatePieceMaterials(materialConfig) {
        // Update white piece material
        const whiteMat = this.materials.whitePiece;
        whiteMat.color.setHex(materialConfig.white.color);
        whiteMat.metalness = materialConfig.white.metalness;
        whiteMat.roughness = materialConfig.white.roughness;
        if (materialConfig.white.clearcoat !== undefined) {
            whiteMat.clearcoat = materialConfig.white.clearcoat;
        }
        if (materialConfig.white.transparent) {
            whiteMat.transparent = true;
            whiteMat.opacity = materialConfig.white.opacity || 0.8;
        } else {
            whiteMat.transparent = false;
            whiteMat.opacity = 1;
        }
        if (materialConfig.white.transmission !== undefined) {
            whiteMat.transmission = materialConfig.white.transmission;
        }
        whiteMat.needsUpdate = true;
        
        // Update black piece material
        const blackMat = this.materials.blackPiece;
        blackMat.color.setHex(materialConfig.black.color);
        blackMat.metalness = materialConfig.black.metalness;
        blackMat.roughness = materialConfig.black.roughness;
        if (materialConfig.black.clearcoat !== undefined) {
            blackMat.clearcoat = materialConfig.black.clearcoat;
        }
        if (materialConfig.black.transparent) {
            blackMat.transparent = true;
            blackMat.opacity = materialConfig.black.opacity || 0.8;
        } else {
            blackMat.transparent = false;
            blackMat.opacity = 1;
        }
        if (materialConfig.black.transmission !== undefined) {
            blackMat.transmission = materialConfig.black.transmission;
        }
        blackMat.needsUpdate = true;
    }
}

// =========================================================
// PIECE FACTORY - GLTF Model Loader with Procedural Fallback
// =========================================================

class PieceFactory {
    constructor(materialFactory) {
        this.materialFactory = materialFactory;
        this.loader = new GLTFLoader();
        this.modelCache = {};  // Cache loaded models
        this.geometries = {};  // Fallback procedural geometries
        this.modelsLoaded = false;
        this.loadingPromise = null;
        
        // Create fallback geometries
        this._createProceduralGeometries();
    }
    
    /**
     * Preload all GLTF models
     * @returns {Promise} Resolves when all models are loaded
     */
    async preloadModels() {
        if (!CONFIG.USE_GLTF_MODELS) {
            console.log('GLTF models disabled, using procedural geometry');
            return;
        }
        
        if (this.loadingPromise) {
            return this.loadingPromise;
        }
        
        const pieceTypes = ['k', 'q', 'r', 'b', 'n', 'p'];
        const loadPromises = [];
        
        this.loadingPromise = new Promise(async (resolve, reject) => {
            console.log('Loading GLTF models...');
            
            for (const type of pieceTypes) {
                const fileName = CONFIG.MODEL_FILES[type];
                const path = CONFIG.MODELS_PATH + fileName;
                
                loadPromises.push(
                    this._loadModel(path, type)
                        .catch(err => {
                            console.warn(`Failed to load ${fileName}, will use procedural fallback:`, err);
                            return null;
                        })
                );
            }
            
            try {
                await Promise.all(loadPromises);
                this.modelsLoaded = true;
                console.log('All models loaded successfully');
                resolve();
            } catch (error) {
                console.warn('Some models failed to load, using procedural fallback');
                resolve(); // Still resolve, we have fallbacks
            }
        });
        
        return this.loadingPromise;
    }
    
    /**
     * Load a single GLTF model
     */
    _loadModel(path, type) {
        return new Promise((resolve, reject) => {
            this.loader.load(
                path,
                (gltf) => {
                    // Find the mesh in the loaded scene
                    let mesh = null;
                    gltf.scene.traverse((child) => {
                        if (child.isMesh && !mesh) {
                            mesh = child;
                        }
                    });
                    
                    if (mesh) {
                        // Store the geometry
                        this.modelCache[type] = {
                            geometry: mesh.geometry.clone(),
                            originalMaterial: mesh.material
                        };
                        console.log(`Loaded model: ${type}`);
                        resolve(mesh);
                    } else {
                        reject(new Error(`No mesh found in ${path}`));
                    }
                },
                (progress) => {
                    // Progress callback
                    const percent = (progress.loaded / progress.total * 100).toFixed(0);
                    // console.log(`Loading ${type}: ${percent}%`);
                },
                (error) => {
                    reject(error);
                }
            );
        });
    }
    
    /**
     * Create fallback procedural geometries
     */
    _createProceduralGeometries() {
        this.geometries.p = this._createPawnGeometry();
        this.geometries.r = this._createRookGeometry();
        this.geometries.n = this._createKnightGeometry();
        this.geometries.b = this._createBishopGeometry();
        this.geometries.q = this._createQueenGeometry();
        this.geometries.k = this._createKingGeometry();
    }
    
    /**
     * Create a chess piece mesh
     * Uses GLTF model if available, otherwise falls back to procedural
     */
    createPiece(type, color) {
        let mesh;
        
        // Try to use cached GLTF model
        if (CONFIG.USE_GLTF_MODELS && this.modelCache[type]) {
            mesh = this._createFromGLTF(type, color);
        } else {
            mesh = this._createProcedural(type, color);
        }
        
        if (!mesh) return null;
        
        // Common setup
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type, color, isChessPiece: true };
        
        return mesh;
    }
    
    /**
     * Create piece from GLTF model
     */
    _createFromGLTF(type, color) {
        const cached = this.modelCache[type];
        if (!cached) return null;
        
        const geometry = cached.geometry.clone();
        const material = this.materialFactory.getPieceMaterial(color).clone();
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Apply scale
        mesh.scale.setScalar(CONFIG.MODEL_SCALE);
        
        // Center the geometry at bottom
        geometry.computeBoundingBox();
        const bbox = geometry.boundingBox;
        const yOffset = -bbox.min.y * CONFIG.MODEL_SCALE;
        mesh.position.y = yOffset;
        
        // Create a group to handle positioning properly
        const group = new THREE.Group();
        group.add(mesh);
        
        // Apply shadow settings to all children
        group.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                child.material = material.clone();
            }
        });
        
        return group;
    }
    
    /**
     * Create piece from procedural geometry (fallback)
     * Enhanced with outline effect for better visibility
     */
    _createProcedural(type, color) {
        const geometry = this.geometries[type];
        if (!geometry) return null;
        
        const material = this.materialFactory.getPieceMaterial(color).clone();
        
        // Create main piece mesh
        const mesh = new THREE.Mesh(geometry.clone(), material);
        
        // Scale up slightly for better visibility
        const scale = 1.15;
        mesh.scale.set(scale, scale, scale);
        
        // Enable shadows for all meshes
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Create a group to hold the piece and its outline
        const group = new THREE.Group();
        group.add(mesh);
        
        // Add outline effect for better silhouette visibility
        const outlineMaterial = new THREE.MeshBasicMaterial({
            color: color === 'w' ? 0x888888 : 0x000000,
            side: THREE.BackSide, // Render back faces only
            transparent: true,
            opacity: 0.4
        });
        
        const outlineMesh = new THREE.Mesh(geometry.clone(), outlineMaterial);
        const outlineScale = scale * 1.03; // Slightly larger
        outlineMesh.scale.set(outlineScale, outlineScale, outlineScale);
        group.add(outlineMesh);
        
        // Copy userData to group
        group.userData = { type, color, isChessPiece: true };
        
        return group;
    }
    
    // =========================================================
    // PROCEDURAL GEOMETRY CREATION - Staunton Style Chess Pieces
    // High-detail procedural geometry with smooth profiles
    // =========================================================
    
    /**
     * Smooth lathe profile helper - creates smooth curves from control points
     */
    _createSmoothLatheProfile(controlPoints, segments = 48, subdivisions = 3) {
        // Interpolate control points using Catmull-Rom spline
        const points = [];
        
        for (let i = 0; i < controlPoints.length - 1; i++) {
            const p0 = controlPoints[Math.max(0, i - 1)];
            const p1 = controlPoints[i];
            const p2 = controlPoints[i + 1];
            const p3 = controlPoints[Math.min(controlPoints.length - 1, i + 2)];
            
            for (let t = 0; t < subdivisions; t++) {
                const s = t / subdivisions;
                
                // Catmull-Rom interpolation
                const tt = s * s;
                const ttt = tt * s;
                
                const x = 0.5 * ((2 * p1[0]) +
                    (-p0[0] + p2[0]) * s +
                    (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * tt +
                    (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * ttt);
                
                const y = 0.5 * ((2 * p1[1]) +
                    (-p0[1] + p2[1]) * s +
                    (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * tt +
                    (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * ttt);
                
                points.push(new THREE.Vector2(Math.max(0, x), y));
            }
        }
        
        // Add last point
        const last = controlPoints[controlPoints.length - 1];
        points.push(new THREE.Vector2(Math.max(0, last[0]), last[1]));
        
        const geometry = new THREE.LatheGeometry(points, segments);
        geometry.computeVertexNormals();
        return geometry;
    }
    
    /**
     * Create a decorative ring/torus at specified height
     */
    _createRing(radius, tubeRadius, y, segments = 32) {
        const geometry = new THREE.TorusGeometry(radius, tubeRadius, 12, segments);
        const mesh = new THREE.Mesh(geometry, null);
        mesh.position.y = y;
        mesh.rotation.x = Math.PI / 2;
        return mesh;
    }
    
    /**
     * Staunton Pawn - Classic rounded head with collar
     */
    _createPawnGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base (characteristic Staunton base)
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.32, 0], [0.34, 0.01], [0.34, 0.025],
            [0.32, 0.04], [0.30, 0.05], [0.28, 0.055], [0, 0.055]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        // Base ring
        const base2 = this._createSmoothLatheProfile([
            [0, 0.055], [0.26, 0.055], [0.28, 0.06], [0.28, 0.08],
            [0.26, 0.09], [0.22, 0.10], [0, 0.10]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Stem with taper
        const stem = this._createSmoothLatheProfile([
            [0, 0.10], [0.20, 0.10], [0.16, 0.14], [0.12, 0.22],
            [0.095, 0.32], [0.085, 0.40], [0.09, 0.44], [0, 0.44]
        ], segments);
        group.add(new THREE.Mesh(stem, null));
        
        // Collar (decorative ring)
        const collar = this._createSmoothLatheProfile([
            [0, 0.44], [0.09, 0.44], [0.12, 0.45], [0.135, 0.47],
            [0.14, 0.49], [0.135, 0.51], [0.12, 0.53], [0.09, 0.54], [0, 0.54]
        ], segments);
        group.add(new THREE.Mesh(collar, null));
        
        // Neck
        const neck = this._createSmoothLatheProfile([
            [0, 0.54], [0.085, 0.54], [0.10, 0.56], [0.11, 0.59], [0, 0.59]
        ], segments);
        group.add(new THREE.Mesh(neck, null));
        
        // Spherical head
        const headGeom = new THREE.SphereGeometry(0.15, 32, 24);
        const head = new THREE.Mesh(headGeom, null);
        head.position.y = 0.72;
        head.scale.set(1, 1.05, 1);
        group.add(head);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Staunton Rook - Castle tower with battlements
     */
    _createRookGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.36, 0], [0.38, 0.01], [0.38, 0.03],
            [0.36, 0.05], [0.32, 0.06], [0, 0.06]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        const base2 = this._createSmoothLatheProfile([
            [0, 0.06], [0.30, 0.06], [0.32, 0.07], [0.32, 0.10],
            [0.30, 0.12], [0.25, 0.14], [0, 0.14]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Tower body with slight taper
        const tower = this._createSmoothLatheProfile([
            [0, 0.14], [0.22, 0.14], [0.20, 0.18], [0.18, 0.35],
            [0.17, 0.50], [0.18, 0.54], [0, 0.54]
        ], segments);
        group.add(new THREE.Mesh(tower, null));
        
        // Rim before battlements
        const rim = this._createSmoothLatheProfile([
            [0, 0.54], [0.18, 0.54], [0.22, 0.55], [0.24, 0.57],
            [0.24, 0.62], [0.22, 0.64], [0.20, 0.65], [0, 0.65]
        ], segments);
        group.add(new THREE.Mesh(rim, null));
        
        // Battlements (merlons) - 5 for authentic look
        const merlonShape = new THREE.Shape();
        merlonShape.moveTo(-0.06, 0);
        merlonShape.lineTo(0.06, 0);
        merlonShape.lineTo(0.055, 0.12);
        merlonShape.lineTo(0.04, 0.14);
        merlonShape.lineTo(-0.04, 0.14);
        merlonShape.lineTo(-0.055, 0.12);
        merlonShape.closePath();
        
        const merlonGeom = new THREE.ExtrudeGeometry(merlonShape, {
            depth: 0.08,
            bevelEnabled: true,
            bevelThickness: 0.01,
            bevelSize: 0.01,
            bevelSegments: 2
        });
        
        const numMerlons = 5;
        for (let i = 0; i < numMerlons; i++) {
            const angle = (i / numMerlons) * Math.PI * 2;
            const merlon = new THREE.Mesh(merlonGeom, null);
            merlon.position.set(
                Math.cos(angle) * 0.16,
                0.65,
                Math.sin(angle) * 0.16 - 0.04
            );
            merlon.rotation.y = -angle;
            group.add(merlon);
        }
        
        // Inner rim (hollow top)
        const innerRim = new THREE.Mesh(
            new THREE.CylinderGeometry(0.10, 0.10, 0.12, 24),
            null
        );
        innerRim.position.y = 0.71;
        group.add(innerRim);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Staunton Knight - Detailed horse head
     */
    _createKnightGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.34, 0], [0.36, 0.01], [0.36, 0.03],
            [0.34, 0.05], [0.30, 0.06], [0, 0.06]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        const base2 = this._createSmoothLatheProfile([
            [0, 0.06], [0.28, 0.06], [0.30, 0.07], [0.30, 0.10],
            [0.28, 0.12], [0.23, 0.14], [0, 0.14]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Pedestal
        const pedestal = this._createSmoothLatheProfile([
            [0, 0.14], [0.20, 0.14], [0.17, 0.18], [0.14, 0.26],
            [0.13, 0.30], [0, 0.30]
        ], segments);
        group.add(new THREE.Mesh(pedestal, null));
        
        // Horse head shape using bezier curves
        const headShape = new THREE.Shape();
        
        // Start at neck base (front)
        headShape.moveTo(0, 0);
        
        // Mane/back of neck (flowing curve)
        headShape.bezierCurveTo(-0.02, 0.08, -0.04, 0.18, -0.03, 0.30);
        headShape.bezierCurveTo(-0.02, 0.40, 0.00, 0.48, 0.04, 0.55);
        
        // Top of head / ears
        headShape.bezierCurveTo(0.08, 0.60, 0.12, 0.63, 0.14, 0.62);
        
        // Ear
        headShape.lineTo(0.16, 0.68);
        headShape.lineTo(0.18, 0.64);
        headShape.lineTo(0.20, 0.60);
        
        // Forehead
        headShape.bezierCurveTo(0.24, 0.54, 0.26, 0.46, 0.25, 0.38);
        
        // Nose bridge
        headShape.bezierCurveTo(0.24, 0.30, 0.22, 0.22, 0.24, 0.14);
        
        // Nostril area
        headShape.lineTo(0.26, 0.10);
        headShape.lineTo(0.25, 0.06);
        
        // Mouth / chin
        headShape.bezierCurveTo(0.22, 0.03, 0.18, 0.01, 0.14, 0.02);
        
        // Throat / return to start
        headShape.bezierCurveTo(0.10, 0.03, 0.05, 0.02, 0, 0);
        
        const headGeom = new THREE.ExtrudeGeometry(headShape, {
            depth: 0.20,
            bevelEnabled: true,
            bevelThickness: 0.035,
            bevelSize: 0.035,
            bevelSegments: 5
        });
        
        const headMesh = new THREE.Mesh(headGeom, null);
        headMesh.position.set(0.02, 0.30, -0.10);
        headMesh.scale.set(1.25, 1.25, 1.0);
        group.add(headMesh);
        
        // Eye detail (small sphere)
        const eyeGeom = new THREE.SphereGeometry(0.025, 12, 10);
        const leftEye = new THREE.Mesh(eyeGeom, null);
        leftEye.position.set(0.30, 0.72, 0.06);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeom, null);
        rightEye.position.set(0.30, 0.72, -0.06);
        group.add(rightEye);
        
        // Mane detail (tube along neck)
        const manePoints = [
            new THREE.Vector3(0, 0.35, 0),
            new THREE.Vector3(0.02, 0.50, 0),
            new THREE.Vector3(0.08, 0.65, 0),
            new THREE.Vector3(0.16, 0.78, 0)
        ];
        const maneCurve = new THREE.CatmullRomCurve3(manePoints);
        const maneGeom = new THREE.TubeGeometry(maneCurve, 20, 0.03, 8, false);
        const maneMesh = new THREE.Mesh(maneGeom, null);
        maneMesh.position.y = 0.30;
        group.add(maneMesh);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Staunton Bishop - Mitre (bishop's hat) with diagonal cut
     */
    _createBishopGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.32, 0], [0.34, 0.01], [0.34, 0.03],
            [0.32, 0.05], [0.28, 0.06], [0, 0.06]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        const base2 = this._createSmoothLatheProfile([
            [0, 0.06], [0.26, 0.06], [0.28, 0.07], [0.28, 0.10],
            [0.26, 0.12], [0.21, 0.14], [0, 0.14]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Stem
        const stem = this._createSmoothLatheProfile([
            [0, 0.14], [0.18, 0.14], [0.14, 0.18], [0.11, 0.30],
            [0.10, 0.40], [0.10, 0.44], [0, 0.44]
        ], segments);
        group.add(new THREE.Mesh(stem, null));
        
        // Collar
        const collar = this._createSmoothLatheProfile([
            [0, 0.44], [0.10, 0.44], [0.13, 0.45], [0.15, 0.47],
            [0.155, 0.50], [0.15, 0.53], [0.13, 0.55], [0.10, 0.56], [0, 0.56]
        ], segments);
        group.add(new THREE.Mesh(collar, null));
        
        // Mitre body (bishop's hat)
        const mitre = this._createSmoothLatheProfile([
            [0, 0.56], [0.10, 0.56], [0.14, 0.60], [0.17, 0.68],
            [0.175, 0.76], [0.16, 0.84], [0.12, 0.92],
            [0.06, 0.98], [0.02, 1.00], [0, 1.01]
        ], segments);
        group.add(new THREE.Mesh(mitre, null));
        
        // Finial ball on top
        const finial = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 20, 16),
            null
        );
        finial.position.y = 1.05;
        group.add(finial);
        
        // Diagonal slot (characteristic bishop cut)
        // Using a thin box to represent the slot
        const slotGeom = new THREE.BoxGeometry(0.18, 0.012, 0.06);
        const slot = new THREE.Mesh(slotGeom, null);
        slot.position.set(0.10, 0.82, 0);
        slot.rotation.z = -Math.PI / 5;
        group.add(slot);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Staunton Queen - Coronet crown with ball
     */
    _createQueenGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.36, 0], [0.38, 0.01], [0.38, 0.03],
            [0.36, 0.05], [0.32, 0.06], [0, 0.06]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        const base2 = this._createSmoothLatheProfile([
            [0, 0.06], [0.30, 0.06], [0.32, 0.07], [0.32, 0.10],
            [0.30, 0.12], [0.25, 0.14], [0, 0.14]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Body with elegant taper
        const body = this._createSmoothLatheProfile([
            [0, 0.14], [0.22, 0.14], [0.17, 0.20], [0.13, 0.34],
            [0.11, 0.46], [0.115, 0.50], [0, 0.50]
        ], segments);
        group.add(new THREE.Mesh(body, null));
        
        // Collar
        const collar = this._createSmoothLatheProfile([
            [0, 0.50], [0.115, 0.50], [0.14, 0.51], [0.16, 0.53],
            [0.165, 0.56], [0.16, 0.59], [0.14, 0.61], [0.115, 0.62], [0, 0.62]
        ], segments);
        group.add(new THREE.Mesh(collar, null));
        
        // Crown body
        const crown = this._createSmoothLatheProfile([
            [0, 0.62], [0.11, 0.62], [0.15, 0.66], [0.18, 0.74],
            [0.19, 0.82], [0.17, 0.88], [0.14, 0.91], [0, 0.91]
        ], segments);
        group.add(new THREE.Mesh(crown, null));
        
        // Crown points (coronet style)
        const numPoints = 8;
        const pointShape = new THREE.Shape();
        pointShape.moveTo(0, 0);
        pointShape.lineTo(0.04, 0);
        pointShape.lineTo(0.025, 0.10);
        pointShape.lineTo(0, 0.12);
        pointShape.lineTo(-0.025, 0.10);
        pointShape.lineTo(-0.04, 0);
        pointShape.closePath();
        
        const pointGeom = new THREE.ExtrudeGeometry(pointShape, {
            depth: 0.04,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.008,
            bevelSegments: 2
        });
        
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const point = new THREE.Mesh(pointGeom, null);
            point.position.set(
                Math.cos(angle) * 0.12,
                0.91,
                Math.sin(angle) * 0.12 - 0.02
            );
            point.rotation.y = -angle;
            point.rotation.x = -0.15;
            group.add(point);
            
            // Small ball on top of each point
            const ball = new THREE.Mesh(
                new THREE.SphereGeometry(0.025, 12, 10),
                null
            );
            ball.position.set(
                Math.cos(angle) * 0.11,
                1.035,
                Math.sin(angle) * 0.11
            );
            group.add(ball);
        }
        
        // Central orb with cross band
        const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.065, 24, 20),
            null
        );
        orb.position.y = 1.00;
        group.add(orb);
        
        // Small cross/finial on top of orb
        const finialGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.05, 12);
        const finial = new THREE.Mesh(finialGeom, null);
        finial.position.y = 1.085;
        group.add(finial);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Staunton King - Crown with prominent cross
     */
    _createKingGeometry() {
        const group = new THREE.Group();
        const segments = 48;
        
        // Multi-layer base (largest of all pieces)
        const base1 = this._createSmoothLatheProfile([
            [0, 0], [0.38, 0], [0.40, 0.01], [0.40, 0.03],
            [0.38, 0.05], [0.34, 0.06], [0, 0.06]
        ], segments);
        group.add(new THREE.Mesh(base1, null));
        
        const base2 = this._createSmoothLatheProfile([
            [0, 0.06], [0.32, 0.06], [0.34, 0.07], [0.34, 0.10],
            [0.32, 0.12], [0.27, 0.14], [0, 0.14]
        ], segments);
        group.add(new THREE.Mesh(base2, null));
        
        // Body (tallest)
        const body = this._createSmoothLatheProfile([
            [0, 0.14], [0.24, 0.14], [0.19, 0.20], [0.15, 0.36],
            [0.13, 0.50], [0.135, 0.54], [0, 0.54]
        ], segments);
        group.add(new THREE.Mesh(body, null));
        
        // Collar
        const collar = this._createSmoothLatheProfile([
            [0, 0.54], [0.135, 0.54], [0.16, 0.55], [0.18, 0.57],
            [0.185, 0.60], [0.18, 0.63], [0.16, 0.65], [0.135, 0.66], [0, 0.66]
        ], segments);
        group.add(new THREE.Mesh(collar, null));
        
        // Crown body
        const crown = this._createSmoothLatheProfile([
            [0, 0.66], [0.13, 0.66], [0.17, 0.70], [0.20, 0.78],
            [0.21, 0.86], [0.19, 0.92], [0.15, 0.95], [0.10, 0.96], [0, 0.96]
        ], segments);
        group.add(new THREE.Mesh(crown, null));
        
        // Crown band (torus)
        const band = new THREE.Mesh(
            new THREE.TorusGeometry(0.14, 0.02, 12, 32),
            null
        );
        band.position.y = 0.93;
        band.rotation.x = Math.PI / 2;
        group.add(band);
        
        // Arches on crown (4 arches)
        const archGeom = new THREE.TorusGeometry(0.10, 0.018, 8, 16, Math.PI);
        for (let i = 0; i < 2; i++) {
            const arch = new THREE.Mesh(archGeom, null);
            arch.position.y = 0.96;
            arch.rotation.y = i * Math.PI / 2;
            arch.rotation.z = Math.PI / 2;
            group.add(arch);
        }
        
        // Orb
        const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 20, 16),
            null
        );
        orb.position.y = 1.06;
        group.add(orb);
        
        // Prominent cross (the defining feature of the King)
        // Vertical part
        const crossVert = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.22, 0.055),
            null
        );
        crossVert.position.y = 1.20;
        group.add(crossVert);
        
        // Horizontal part
        const crossHoriz = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.055, 0.055),
            null
        );
        crossHoriz.position.y = 1.24;
        group.add(crossHoriz);
        
        // Cross finials (small balls on ends)
        const finialGeom = new THREE.SphereGeometry(0.025, 12, 10);
        
        const topFinial = new THREE.Mesh(finialGeom, null);
        topFinial.position.y = 1.32;
        group.add(topFinial);
        
        const leftFinial = new THREE.Mesh(finialGeom, null);
        leftFinial.position.set(-0.085, 1.24, 0);
        group.add(leftFinial);
        
        const rightFinial = new THREE.Mesh(finialGeom, null);
        rightFinial.position.set(0.085, 1.24, 0);
        group.add(rightFinial);
        
        return this._mergeGroupToGeometry(group);
    }
    
    /**
     * Helper: Merge a group of meshes into a single BufferGeometry
     */
    _mergeGroupToGeometry(group) {
        const geometries = [];
        
        group.traverse((child) => {
            if (child.isMesh && child.geometry) {
                const cloned = child.geometry.clone();
                cloned.applyMatrix4(child.matrixWorld);
                geometries.push(cloned);
            }
        });
        
        // Use BufferGeometryUtils if available, otherwise use first geometry
        if (geometries.length === 0) return new THREE.BufferGeometry();
        
        // Merge geometries manually
        const mergedGeometry = this._mergeBufferGeometries(geometries);
        mergedGeometry.computeVertexNormals();
        
        return mergedGeometry;
    }
    
    /**
     * Simple buffer geometry merge implementation
     */
    _mergeBufferGeometries(geometries) {
        let totalVertices = 0;
        let totalIndices = 0;
        
        // Calculate totals
        for (const geom of geometries) {
            const pos = geom.getAttribute('position');
            if (pos) totalVertices += pos.count;
            const idx = geom.getIndex();
            if (idx) totalIndices += idx.count;
        }
        
        // Create merged arrays
        const positions = new Float32Array(totalVertices * 3);
        const normals = new Float32Array(totalVertices * 3);
        const indices = totalIndices > 0 ? new Uint32Array(totalIndices) : null;
        
        let vertexOffset = 0;
        let indexOffset = 0;
        
        for (const geom of geometries) {
            const pos = geom.getAttribute('position');
            const norm = geom.getAttribute('normal');
            const idx = geom.getIndex();
            
            if (pos) {
                for (let i = 0; i < pos.count; i++) {
                    positions[(vertexOffset + i) * 3] = pos.getX(i);
                    positions[(vertexOffset + i) * 3 + 1] = pos.getY(i);
                    positions[(vertexOffset + i) * 3 + 2] = pos.getZ(i);
                    
                    if (norm) {
                        normals[(vertexOffset + i) * 3] = norm.getX(i);
                        normals[(vertexOffset + i) * 3 + 1] = norm.getY(i);
                        normals[(vertexOffset + i) * 3 + 2] = norm.getZ(i);
                    }
                }
            }
            
            if (idx && indices) {
                for (let i = 0; i < idx.count; i++) {
                    // Use array property instead of getAt
                    indices[indexOffset + i] = idx.array[i] + vertexOffset;
                }
                indexOffset += idx.count;
            }
            
            if (pos) vertexOffset += pos.count;
        }
        
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        if (indices) {
            merged.setIndex(new THREE.BufferAttribute(indices, 1));
        }
        
        return merged;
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
    
    /**
     * Enable/disable background particles
     * @param {boolean} enabled
     * @param {number} count
     * @param {number} particleColor - Hex color for particles
     */
    setBackgroundParticles(enabled, count = 500, particleColor = 0xffffff) {
        if (enabled) {
            // Remove existing if different count
            if (this.backgroundParticles) {
                this.scene.remove(this.backgroundParticles);
                this.backgroundParticles.geometry.dispose();
                this.backgroundParticles.material.dispose();
            }
            
            // Create new background particles
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            
            // Parse particle color
            const color = new THREE.Color(particleColor);
            
            for (let i = 0; i < count; i++) {
                const i3 = i * 3;
                // Sphere distribution
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const radius = 20 + Math.random() * 30;
                
                positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
                positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 5;
                positions[i3 + 2] = radius * Math.cos(phi);
                
                // Apply custom particle color with variation
                const brightness = 0.5 + Math.random() * 0.5;
                colors[i3] = color.r * brightness;
                colors[i3 + 1] = color.g * brightness;
                colors[i3 + 2] = color.b * brightness;
            }
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const material = new THREE.PointsMaterial({
                size: 0.15,
                vertexColors: true,
                transparent: true,
                opacity: 0.8,
                sizeAttenuation: true
            });
            
            this.backgroundParticles = new THREE.Points(geometry, material);
            this.scene.add(this.backgroundParticles);
        } else {
            // Remove particles
            if (this.backgroundParticles) {
                this.scene.remove(this.backgroundParticles);
                this.backgroundParticles.geometry.dispose();
                this.backgroundParticles.material.dispose();
                this.backgroundParticles = null;
            }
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
            
            // Skip if piece was removed
            if (!anim || !anim.piece || !anim.piece.position) {
                this.animations.splice(i, 1);
                continue;
            }
            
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
     * Clear all animations
     */
    clearAnimations() {
        this.animations = [];
    }
    
    /**
     * Check if animations are running
     */
    isAnimating() {
        return this.animations.length > 0;
    }
}

// =========================================================
// GAME LOG SYSTEM - UI Logging and Notifications
// =========================================================

class GameLog {
    constructor() {
        // Game log removed - this class is now a no-op stub
        this.enabled = false;
    }
    
    setupButtons() {}
    toggle() {}
    add(message, type = 'info') {}
    move(from, to, piece, captured = null) {}
    ai(message) {}
    hint(message) {}
    info(message) {}
    warning(message) {}
    clear() {}
}

// =========================================================
// TOAST NOTIFICATION SYSTEM
// =========================================================

class ToastSystem {
    constructor() {
        this.container = document.getElementById('toast-container');
        this.defaultDuration = 3000;
    }
    
    /**
     * Show a toast notification
     * @param {string} message - Toast message
     * @param {string} type - Toast type: 'success', 'info', 'warning', 'error'
     * @param {number} duration - Duration in ms (0 for persistent)
     */
    show(message, type = 'info', duration = this.defaultDuration) {
        if (!this.container) return;
        
        const icons = {
            success: '✓',
            info: 'ℹ',
            warning: '⚠',
            error: '✕'
        };
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;
        
        this.container.appendChild(toast);
        
        if (duration > 0) {
            setTimeout(() => this.dismiss(toast), duration);
        }
        
        return toast;
    }
    
    dismiss(toast) {
        if (!toast || !toast.parentNode) return;
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
    
    success(message, duration) {
        return this.show(message, 'success', duration);
    }
    
    info(message, duration) {
        return this.show(message, 'info', duration);
    }
    
    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }
    
    error(message, duration) {
        return this.show(message, 'error', duration);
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
                    (3.5 - col) * size,  // Match boardToWorld
                    0.025,
                    (3.5 - row) * size   // Match boardToWorld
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
                    (3.5 - col) * size,  // Match boardToWorld
                    0.06,
                    (3.5 - row) * size   // Match boardToWorld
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
            (3.5 - col) * CONFIG.SQUARE_SIZE,  // Flip X so a-file is on left from white's view
            0,
            (3.5 - row) * CONFIG.SQUARE_SIZE   // Flip Z so white is at front (camera side)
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
                const col = Math.round(3.5 - pos.x / CONFIG.SQUARE_SIZE);
                const row = Math.round(3.5 - pos.z / CONFIG.SQUARE_SIZE);
                return { row, col };
            }
        }
        return null;
    }
    
    /**
     * Enable/disable highlight glow effect
     * @param {boolean} enabled
     */
    setGlowEnabled(enabled) {
        this.glowEnabled = enabled;
        // Update material emissive based on glow setting
        for (let row = 0; row < CONFIG.BOARD_SIZE; row++) {
            for (let col = 0; col < CONFIG.BOARD_SIZE; col++) {
                const highlight = this.highlights[row][col];
                if (highlight && highlight.material) {
                    const opacity = enabled ? highlight.material.userData.originalOpacity || 0.5 : 0.3;
                    highlight.material.opacity = opacity;
                }
            }
        }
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
        
        // Start loading and initialization
        this.initializeGame();
    }
    
    /**
     * Async game initialization
     */
    async initializeGame() {
        // Load saved settings
        this.loadSettings();
        
        // Preload GLTF models
        try {
            await this.pieceFactory.preloadModels();
        } catch (error) {
            console.warn('Model preloading failed, using procedural fallback:', error);
        }
        
        // Apply piece material if not default
        if (this.currentPieceMaterial && CONFIG.PIECE_MATERIALS[this.currentPieceMaterial]) {
            this.materialFactory.updatePieceMaterials(CONFIG.PIECE_MATERIALS[this.currentPieceMaterial]);
        }
        
        // Create pieces after models are loaded
        this.createInitialPieces();
        this.init2DMinimap();
        this.applyLoadedSettings();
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
        
        // New managers for clock, stats, PGN
        this.chessClock = new ChessClock();
        this.statsManager = new StatsManager();
        this.pgnManager = new PGNManager();
        
        // Clock timeout handler
        this.chessClock.onTimeOut = (color) => this.handleTimeOut(color);
        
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
        this.aiVsAiMode = false;
        this.hintRequested = false;
        this.hintHighlights = null;
        this.moveHistoryUCI = []; // Store moves in UCI format for AI
        
        // Theme
        this.currentTheme = 'default';
        this.loadThemePreference();
        
        // Game log and toast system
        this.gameLog = new GameLog();
        this.toast = new ToastSystem();
        
        // Game state
        this.selectedPiece = null;
        this.selectedSquare = null;
        this.pieces = {}; // Map of "row,col" -> mesh
        this.isFlipped = false;
        this.pendingPromotion = null;
        
        // Replay mode state
        this.isReplayMode = false;
        this.replayPosition = 0;
        this.replayMoveHistory = [];
        this.replayBoardStates = [];
        
        // Clock
        this.clock = new THREE.Clock();
        
        // Current valid moves for minimap
        this.currentValidMoves = [];
        
        // Effect settings
        this.effectSettings = {
            particlesEnabled: true,
            particleAmount: 500,
            captureEffectsEnabled: true,
            animationSpeedMultiplier: 1.0,
            highlightGlowEnabled: true
        };
        
        // Initialize theme grid
        this.initThemeGrid();
    }
    
    /**
     * Initialize the theme selection grid dynamically
     */
    initThemeGrid() {
        const grid = document.getElementById('theme-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        for (const [key, theme] of Object.entries(CONFIG.THEMES)) {
            const btn = document.createElement('button');
            btn.className = 'theme-btn';
            btn.dataset.theme = key;
            if (key === this.currentTheme) btn.classList.add('active');
            
            // Create preview with actual theme colors
            const preview = document.createElement('div');
            preview.className = 'theme-preview';
            const lightColor = '#' + theme.whiteSquare.color.toString(16).padStart(6, '0');
            const darkColor = '#' + theme.blackSquare.color.toString(16).padStart(6, '0');
            preview.style.background = `linear-gradient(135deg, ${lightColor} 50%, ${darkColor} 50%)`;
            
            const name = document.createElement('span');
            name.textContent = theme.name;
            
            btn.appendChild(preview);
            btn.appendChild(name);
            
            btn.addEventListener('click', () => {
                this.updateBoardTheme(key);
                document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
            
            grid.appendChild(btn);
        }
        
        // Initialize background grid
        this.initBackgroundGrid();
        
        // Initialize material grid
        this.initMaterialGrid();
    }
    
    /**
     * Initialize the background selection grid dynamically
     */
    initBackgroundGrid() {
        const grid = document.getElementById('bg-theme-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        for (const [key, bg] of Object.entries(CONFIG.BACKGROUNDS)) {
            const btn = document.createElement('button');
            btn.className = 'bg-theme-btn';
            btn.dataset.bg = key;
            if (key === 'gradient') btn.classList.add('active');
            
            const preview = document.createElement('div');
            preview.className = 'bg-preview';
            const color = '#' + bg.color.toString(16).padStart(6, '0');
            const fogColor = bg.fogColor ? '#' + bg.fogColor.toString(16).padStart(6, '0') : color;
            preview.style.background = `radial-gradient(circle, ${fogColor}, ${color})`;
            if (bg.particles) {
                preview.innerHTML = '✦';
                preview.style.color = 'rgba(255,255,255,0.5)';
                preview.style.display = 'flex';
                preview.style.alignItems = 'center';
                preview.style.justifyContent = 'center';
            }
            
            const name = document.createElement('span');
            name.textContent = bg.name;
            
            btn.appendChild(preview);
            btn.appendChild(name);
            
            btn.addEventListener('click', () => {
                this.updateBackground(key);
                document.querySelectorAll('.bg-theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
            
            grid.appendChild(btn);
        }
    }
    
    /**
     * Initialize the piece material selection grid dynamically
     */
    initMaterialGrid() {
        const grid = document.getElementById('material-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        for (const [key, mat] of Object.entries(CONFIG.PIECE_MATERIALS)) {
            const btn = document.createElement('button');
            btn.className = 'material-btn';
            btn.dataset.material = key;
            if (key === 'marble') btn.classList.add('active');
            
            const preview = document.createElement('div');
            preview.className = 'material-preview';
            const whiteColor = '#' + mat.white.color.toString(16).padStart(6, '0');
            const blackColor = '#' + mat.black.color.toString(16).padStart(6, '0');
            preview.style.background = `linear-gradient(135deg, ${whiteColor} 50%, ${blackColor} 50%)`;
            preview.innerHTML = '♔';
            preview.style.color = whiteColor;
            preview.style.textShadow = `1px 1px 2px ${blackColor}`;
            preview.style.display = 'flex';
            preview.style.alignItems = 'center';
            preview.style.justifyContent = 'center';
            preview.style.fontSize = '1.2rem';
            
            const name = document.createElement('span');
            name.textContent = mat.name;
            
            btn.appendChild(preview);
            btn.appendChild(name);
            
            btn.addEventListener('click', () => {
                this.updatePieceMaterial(key);
                document.querySelectorAll('.material-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
            
            grid.appendChild(btn);
        }
    }
    
    /**
     * Initialize the 2D minimap
     */
    init2DMinimap() {
        const container = document.getElementById('chessboard-2d');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Create 64 squares (from row 7 to 0, so black side is at top)
        for (let row = 7; row >= 0; row--) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = 'minimap-square';
                square.classList.add((row + col) % 2 === 1 ? 'light' : 'dark');
                square.dataset.row = row;
                square.dataset.col = col;
                
                // Click handler for minimap interaction
                square.addEventListener('click', () => {
                    this.onMinimapClick(row, col);
                });
                
                container.appendChild(square);
            }
        }
        
        // Initial render
        this.render2DChessboard();
    }
    
    /**
     * Setup scene lighting and environment
     */
    setupScene() {
        // Ambient light - brighter for better overall visibility
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        // Hemisphere light for natural sky/ground gradient
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
        hemiLight.position.set(0, 20, 0);
        this.scene.add(hemiLight);
        
        // Main directional light (sun)
        const mainLight = new THREE.DirectionalLight(0xffffff, 1.4);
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
        
        // Fill light (opposite side) - brighter
        const fillLight = new THREE.DirectionalLight(0x9999ff, 0.5);
        fillLight.position.set(-5, 10, -5);
        this.scene.add(fillLight);
        
        // Front fill light for better face visibility
        const frontLight = new THREE.DirectionalLight(0xffffff, 0.3);
        frontLight.position.set(0, 5, 10);
        this.scene.add(frontLight);
        
        // Rim light for silhouette - golden
        const rimLight = new THREE.PointLight(0xffd700, 0.8, 25);
        rimLight.position.set(0, 8, -8);
        this.scene.add(rimLight);
        
        // Back rim light for white pieces
        const backRimLight = new THREE.PointLight(0x4488ff, 0.4, 20);
        backRimLight.position.set(0, 6, 8);
        this.scene.add(backRimLight);
        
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
        document.getElementById('btn-sound')?.addEventListener('click', () => this.toggleSound());
        document.getElementById('btn-play-again').addEventListener('click', () => this.newGame());
        document.getElementById('btn-lang').addEventListener('click', () => this.toggleLanguage());
        document.getElementById('btn-ai').addEventListener('click', () => this.showAIDialog());
        document.getElementById('btn-settings').addEventListener('click', () => this.showSettingsDialog());
        
        // New buttons: AI vs AI and Hint
        document.getElementById('btn-ai-vs-ai')?.addEventListener('click', () => this.startAIvsAIGame());
        document.getElementById('btn-hint')?.addEventListener('click', () => this.requestHint());
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Settings Dialog
        document.getElementById('settings-close').addEventListener('click', () => this.hideSettingsDialog());
        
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
        
        // Clock dialog
        document.getElementById('btn-clock')?.addEventListener('click', () => this.showClockDialog());
        document.getElementById('clock-cancel')?.addEventListener('click', () => this.hideClockDialog());
        document.getElementById('clock-apply')?.addEventListener('click', () => this.applyClockSettings());
        
        // Clock preset buttons
        document.querySelectorAll('.clock-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.clock-preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Export dialog
        document.getElementById('btn-export')?.addEventListener('click', () => this.showExportDialog());
        document.getElementById('export-close')?.addEventListener('click', () => this.hideExportDialog());
        document.getElementById('export-pgn')?.addEventListener('click', () => this.exportPGN());
        document.getElementById('export-fen')?.addEventListener('click', () => this.exportFEN());
        document.getElementById('copy-pgn')?.addEventListener('click', () => this.copyPGNToClipboard());
        document.getElementById('import-load')?.addEventListener('click', () => this.importGame());
        
        // Stats dialog
        document.getElementById('btn-stats')?.addEventListener('click', () => this.showStatsDialog());
        document.getElementById('stats-close')?.addEventListener('click', () => this.hideStatsDialog());
        document.getElementById('stats-reset')?.addEventListener('click', () => this.resetStats());
        
        // Replay controls
        document.getElementById('replay-start')?.addEventListener('click', () => this.replayGoToStart());
        document.getElementById('replay-prev')?.addEventListener('click', () => this.replayPrevMove());
        document.getElementById('replay-next')?.addEventListener('click', () => this.replayNextMove());
        document.getElementById('replay-end')?.addEventListener('click', () => this.replayGoToEnd());
        document.getElementById('replay-exit')?.addEventListener('click', () => this.exitReplayMode());
        
        // Click on move list to enter replay mode
        document.getElementById('move-list')?.addEventListener('click', (e) => {
            if (e.target.classList.contains('move-item')) {
                const moveIndex = parseInt(e.target.dataset.moveIndex);
                if (!isNaN(moveIndex)) {
                    this.enterReplayMode(moveIndex);
                }
            }
        });
        
        // Game End Modal
        document.getElementById('game-end-new')?.addEventListener('click', () => {
            this.hideGameEndModal();
            this.newGame();
        });
        document.getElementById('game-end-review')?.addEventListener('click', () => {
            this.hideGameEndModal();
            this.enterReplayMode(0);
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Don't trigger shortcuts when typing in input fields
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch(e.key.toLowerCase()) {
                case 'n':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.newGame();
                    }
                    break;
                case 'z':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.undoMove();
                    }
                    break;
                case 'f':
                    if (!e.ctrlKey && !e.metaKey) {
                        this.flipBoard();
                    }
                    break;
                case 'm':
                    if (!e.ctrlKey && !e.metaKey) {
                        this.toggleSound();
                    }
                    break;
                case 'escape':
                    this.deselectPiece();
                    this.hideSettingsDialog();
                    this.hideAIDialog();
                    this.hideGameEndModal();
                    break;
                case 'arrowleft':
                    if (this.isReplayMode) {
                        e.preventDefault();
                        this.replayPrevMove();
                    }
                    break;
                case 'arrowright':
                    if (this.isReplayMode) {
                        e.preventDefault();
                        this.replayNextMove();
                    }
                    break;
            }
        });
        
        // Background theme selection
        document.querySelectorAll('.bg-theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const bg = btn.dataset.bg;
                this.updateBackgroundTheme(bg);
                document.querySelectorAll('.bg-theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Piece material selection
        document.querySelectorAll('.material-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const material = btn.dataset.material;
                this.updatePieceMaterial(material);
                document.querySelectorAll('.material-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Bloom slider
        document.getElementById('bloom-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateBloomIntensity(value / 100);
            document.getElementById('bloom-value').textContent = `${value}%`;
        });
        
        // Rotation speed slider
        document.getElementById('rotation-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateRotationSpeed(value / 100);
            document.getElementById('rotation-value').textContent = `${value}%`;
        });
        
        // Zoom speed slider
        document.getElementById('zoom-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateZoomSpeed(value / 100);
            document.getElementById('zoom-value').textContent = `${value}%`;
        });
        
        // Volume slider
        document.getElementById('volume-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateVolume(value / 100);
            document.getElementById('volume-value').textContent = `${value}%`;
        });
        
        // Sound toggle
        document.getElementById('sound-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            this.soundEngine.enabled = e.target.classList.contains('active');
            this.saveSettings();
        });
        
        // Minimap toggle
        document.getElementById('minimap-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            const show = e.target.classList.contains('active');
            document.getElementById('minimap-panel')?.classList.toggle('hidden', !show);
            this.saveSettings();
        });
        
        // Eval bar toggle
        document.getElementById('evalbar-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            const show = e.target.classList.contains('active');
            document.getElementById('eval-bar-container')?.classList.toggle('hidden', !show);
            this.saveSettings();
        });
        
        // Move history toggle
        document.getElementById('movehistory-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            const show = e.target.classList.contains('active');
            document.getElementById('move-history-panel')?.classList.toggle('hidden', !show);
            this.saveSettings();
        });
        
        // ========== Effect Settings ==========
        
        // Particle effects toggle
        document.getElementById('particle-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            const enabled = e.target.classList.contains('active');
            this.effectSettings.particlesEnabled = enabled;
            if (this.particleSystem) {
                this.particleSystem.setBackgroundParticles(enabled, this.effectSettings.particleAmount);
            }
            this.saveSettings();
        });
        
        // Particle amount slider
        document.getElementById('particle-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.effectSettings.particleAmount = Math.floor(500 * (value / 100));
            document.getElementById('particle-value').textContent = `${value}%`;
            if (this.particleSystem && this.effectSettings.particlesEnabled) {
                this.particleSystem.setBackgroundParticles(true, this.effectSettings.particleAmount);
            }
            this.saveSettings();
        });
        
        // Capture effects toggle
        document.getElementById('capture-effect-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            this.effectSettings.captureEffectsEnabled = e.target.classList.contains('active');
            this.saveSettings();
        });
        
        // Move animation speed slider
        document.getElementById('animation-speed-slider')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            // Speed multiplier: 50% = slower (1.5x duration), 200% = faster (0.5x duration)
            this.effectSettings.animationSpeedMultiplier = 100 / value;
            document.getElementById('animation-speed-value').textContent = `${value}%`;
            this.saveSettings();
        });
        
        // Highlight glow toggle
        document.getElementById('highlight-glow-toggle')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            this.effectSettings.highlightGlowEnabled = e.target.classList.contains('active');
            if (this.boardManager) {
                this.boardManager.setGlowEnabled(this.effectSettings.highlightGlowEnabled);
            }
            this.saveSettings();
        });
        
        // Settings tool buttons (open dialogs from settings)
        document.getElementById('settings-clock')?.addEventListener('click', () => {
            this.hideSettingsDialog();
            this.showClockDialog();
        });
        document.getElementById('settings-export')?.addEventListener('click', () => {
            this.hideSettingsDialog();
            this.showExportDialog();
        });
        document.getElementById('settings-stats')?.addEventListener('click', () => {
            this.hideSettingsDialog();
            this.showStatsDialog();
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
        this.currentValidMoves = legalMoves; // Store for minimap
        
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
        
        // Update minimap
        this.render2DChessboard();
    }
    
    /**
     * Deselect current piece
     */
    deselectPiece() {
        this.selectedSquare = null;
        this.selectedPiece = null;
        this.currentValidMoves = []; // Clear valid moves
        this.boardManager.clearHighlights();
        
        // Show last move
        if (this.chessEngine.moveHistory.length > 0) {
            const lastMove = this.chessEngine.moveHistory[this.chessEngine.moveHistory.length - 1];
            this.boardManager.highlightLastMove(lastMove.from, lastMove.to);
        }
        
        // Update minimap
        this.render2DChessboard();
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
        
        // Switch clock
        this.chessClock.switchPlayer();
        
        // Check for game over
        if (move.isCheckmate || move.isStalemate || move.isDraw) {
            this.chessClock.stop();
            setTimeout(() => this.showGameOver(move), 500);
        } else {
            // Check if AI should move
            this.checkAITurn();
            
            // Evaluation temporarily disabled to fix AI battle bug
            // TODO: Re-enable after AI battle is confirmed working
            // if (this.aiInitialized && !this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            //     setTimeout(() => this.requestEvaluation(), 100);
            // }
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
        
        // Update 2D minimap
        this.render2DChessboard();
    }
    
    /**
     * Update move history display
     */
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
            
            const whiteMoveSpan = `<span class="move-item" data-move-index="${i}">${whiteMove.notation}</span>`;
            const blackMoveSpan = blackMove 
                ? `<span class="move-item" data-move-index="${i + 1}">${blackMove.notation}</span>` 
                : '';
            
            entry.innerHTML = `
                <span class="move-number">${moveNum}.</span>
                <span class="move-white">${whiteMoveSpan}</span>
                <span class="move-black">${blackMoveSpan}</span>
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
    showGameOver(moveOrTitle, messageText = null) {
        const dialog = document.getElementById('game-over-dialog');
        const title = document.getElementById('game-over-title');
        const message = document.getElementById('game-over-message');
        
        let result = 'draw';
        let winnerColor = null;
        
        // Handle both move object and direct title/message
        if (typeof moveOrTitle === 'string') {
            // Called with title and message (e.g., timeout)
            title.textContent = moveOrTitle;
            message.textContent = messageText || '';
        } else {
            const move = moveOrTitle;
            
            if (move.isCheckmate) {
                winnerColor = this.chessEngine.currentPlayer === 'w' ? 'b' : 'w';
                const winner = winnerColor === 'b' ? 'blackWins' : 'whiteWins';
                title.textContent = this.lang.t('checkmate');
                message.textContent = this.lang.t(winner);
            } else if (move.isStalemate) {
                title.textContent = this.lang.t('stalemate');
                message.textContent = this.lang.t('drawByStalemate');
                result = 'draw';
            } else if (move.isDraw) {
                title.textContent = this.lang.t('draw');
                message.textContent = this.lang.t('fiftyMoveRule');
                result = 'draw';
            }
            
            // Determine result for stats
            if (winnerColor) {
                const playerColor = this.ai.settings.enabled ? this.aiSelectedColor : 'w';
                result = winnerColor === playerColor ? 'win' : 'loss';
            }
            
            // Record game statistics
            this.statsManager.recordGame(
                result,
                this.chessEngine.moveHistory.length,
                this.ai.settings.enabled ? `Stockfish (${this.aiSelectedDifficulty})` : 'Human',
                this.ai.settings.enabled ? this.aiSelectedColor : 'w'
            );
        }
        
        this.soundEngine.play('gameOver');
        dialog.classList.add('active');
        
        // Also show the fancy game end modal
        this.showGameEndModal(
            typeof moveOrTitle === 'string' ? moveOrTitle : (moveOrTitle.isCheckmate ? this.lang.t('checkmate') : this.lang.t('gameOver')),
            typeof moveOrTitle === 'string' ? messageText : message.textContent,
            winnerColor
        );
    }
    
    /**
     * Show fancy game end modal
     */
    showGameEndModal(title, message, winnerColor = null) {
        const modal = document.getElementById('game-end-modal');
        const iconEl = document.getElementById('game-end-icon');
        const titleEl = document.getElementById('game-end-title');
        const messageEl = document.getElementById('game-end-message');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        
        // Set icon based on result
        if (winnerColor === 'w') {
            iconEl.textContent = '♔';
            iconEl.style.color = '#ffffff';
        } else if (winnerColor === 'b') {
            iconEl.textContent = '♚';
            iconEl.style.color = '#333333';
        } else {
            iconEl.textContent = '⚔';
            iconEl.style.color = '#ffd700';
        }
        
        // Log to game log
        this.gameLog.info(`ゲーム終了: ${title}`);
        this.toast.show(message, winnerColor ? 'success' : 'info', 5000);
        
        modal.classList.add('active');
    }
    
    /**
     * Hide game end modal
     */
    hideGameEndModal() {
        document.getElementById('game-end-modal')?.classList.remove('active');
    }
    
    /**
     * Start a new game
     */
    newGame() {
        // Exit replay mode if active
        if (this.isReplayMode) {
            this.exitReplayMode();
        }
        
        // Clear any running animations
        this.animationSystem.clearAnimations();
        
        // Hide dialogs
        document.getElementById('game-over-dialog').classList.remove('active');
        document.getElementById('promotion-dialog').classList.remove('active');
        document.getElementById('game-end-modal')?.classList.remove('active');
        
        // Log new game
        this.gameLog.info('新しいゲームを開始しました');
        
        // Reset clock
        this.chessClock.reset();
        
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
        this.currentValidMoves = []; // Reset valid moves for minimap
        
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
        
        // Update minimap
        this.render2DChessboard();
        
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
        
        // Update minimap
        this.currentValidMoves = [];
        this.render2DChessboard();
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
        
        // Update minimap turn text
        this.updateMinimapTurnIndicator();
    }
    
    // =========================================================
    // 2D MINIMAP METHODS
    // =========================================================
    
    /**
     * Render the 2D chessboard minimap
     * Syncs with the current game state
     */
    render2DChessboard() {
        const container = document.getElementById('chessboard-2d');
        if (!container) return;
        
        const board = this.chessEngine.board;
        const lastMove = this.chessEngine.moveHistory.length > 0 
            ? this.chessEngine.moveHistory[this.chessEngine.moveHistory.length - 1]
            : null;
        
        // Find king position if in check
        let kingInCheckPos = null;
        if (this.chessEngine.isCheck) {
            kingInCheckPos = this.chessEngine.findKing(this.chessEngine.currentPlayer);
        }
        
        // Unicode chess pieces
        const pieceSymbols = {
            k: { w: '♔', b: '♚' },
            q: { w: '♕', b: '♛' },
            r: { w: '♖', b: '♜' },
            b: { w: '♗', b: '♝' },
            n: { w: '♘', b: '♞' },
            p: { w: '♙', b: '♟' }
        };
        
        // Update each square
        const squares = container.querySelectorAll('.minimap-square');
        squares.forEach(square => {
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            const piece = board[row][col];
            
            // Reset classes (keep light/dark)
            const isLight = (row + col) % 2 === 1;
            square.className = `minimap-square ${isLight ? 'light' : 'dark'}`;
            
            // Clear content
            square.innerHTML = '';
            
            // Add piece if present
            if (piece) {
                const pieceSpan = document.createElement('span');
                pieceSpan.className = piece.color === 'w' ? 'piece-white' : 'piece-black';
                pieceSpan.textContent = pieceSymbols[piece.type][piece.color];
                square.appendChild(pieceSpan);
            }
            
            // Highlight selected square
            if (this.selectedSquare && 
                this.selectedSquare.row === row && 
                this.selectedSquare.col === col) {
                square.classList.add('selected');
            }
            
            // Highlight valid moves
            if (this.currentValidMoves) {
                const isValidMove = this.currentValidMoves.some(m => m.row === row && m.col === col);
                if (isValidMove) {
                    const isCapture = board[row][col] || 
                        this.currentValidMoves.some(m => m.row === row && m.col === col && m.special === 'enPassant');
                    if (isCapture) {
                        square.classList.add('valid-capture');
                    } else {
                        square.classList.add('valid-move');
                    }
                }
            }
            
            // Highlight last move
            if (lastMove) {
                if ((lastMove.from.row === row && lastMove.from.col === col) ||
                    (lastMove.to.row === row && lastMove.to.col === col)) {
                    square.classList.add('last-move');
                }
            }
            
            // Highlight king in check
            if (kingInCheckPos && kingInCheckPos.row === row && kingInCheckPos.col === col) {
                square.classList.add('in-check');
            }
        });
        
        // Update turn indicator
        this.updateMinimapTurnIndicator();
    }
    
    /**
     * Update the turn indicator below minimap
     */
    updateMinimapTurnIndicator() {
        const turnDot = document.getElementById('turn-dot');
        const turnText = document.getElementById('turn-text');
        
        if (!turnDot || !turnText) return;
        
        const currentPlayer = this.chessEngine.currentPlayer;
        
        // Update dot color
        turnDot.className = 'turn-dot ' + (currentPlayer === 'w' ? 'white' : 'black');
        
        // Update text
        if (this.chessEngine.isCheck) {
            turnText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteInCheck') 
                : this.lang.t('blackInCheck');
        } else {
            turnText.textContent = currentPlayer === 'w' 
                ? this.lang.t('whiteToMove') 
                : this.lang.t('blackToMove');
        }
    }
    
    /**
     * Handle click on minimap square
     */
    onMinimapClick(row, col) {
        // Prevent interaction during animations or AI turn
        if (this.animationSystem.isAnimating()) return;
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) return;
        if (this.pendingPromotion) return;
        if (this.ai.isThinking) return;
        if (this.ai.settings.enabled && this.ai.isAITurn(this.chessEngine.currentPlayer)) return;
        
        // Use same logic as 3D board click
        this.handleSquareClick(row, col);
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
        // Log AI game start info
        const playerColorText = this.aiSelectedColor === 'w' ? '白 (WHITE)' : '黒 (BLACK)';
        this.gameLog.ai(`対戦開始: あなたは ${playerColorText} です`);
        this.toast.info(`AI対戦開始！あなたは${playerColorText}です`);
        
        this.hideAIDialog();
        
        // Initialize AI if not already done
        if (!this.aiInitialized) {
            this.showAIThinking(true);
            this.gameLog.ai('AIエンジンを初期化中...');
            try {
                await this.ai.init();
                this.aiInitialized = true;
                this.gameLog.ai('AIエンジン準備完了');
                
                // Set up AI callbacks
                this.ai.onBestMove = (move) => this.onAIMove(move);
                this.ai.onEvaluation = (evaluation) => this.updateEvalBar(evaluation);
                
            } catch (error) {
                console.error('Failed to initialize AI:', error);
                this.toast.error('AIエンジンの読み込みに失敗しました');
                this.gameLog.warning('AIエンジンの読み込みに失敗');
                this.showAIThinking(false);
                return;
            }
        }
        
        // Configure AI
        this.ai.setDifficulty(this.aiSelectedDifficulty);
        this.ai.setEnabled(true, this.aiSelectedColor);
        this.ai.newGame();
        
        this.gameLog.ai(`難易度: ${this.aiSelectedDifficulty.toUpperCase()}`);
        
        // Update UI
        document.getElementById('btn-ai').classList.add('ai-active');
        
        // Start new game
        this.newGame();
        
        // Start clock for white
        this.chessClock.start('w');
        
        // Flip board if playing as black
        if (this.aiSelectedColor === 'b' && !this.isFlipped) {
            this.flipBoard();
        }
        
        // If AI plays white, make first move
        this.showAIThinking(false);
        this.checkAITurn();
        
        // Note: Evaluation will be requested after moves, not at game start
    }
    
    /**
     * Disable AI and return to 2-player mode
     */
    disableAI() {
        this.ai.setEnabled(false);
        this.aiVsAiMode = false;
        document.getElementById('btn-ai').classList.remove('ai-active');
        document.getElementById('btn-ai-vs-ai')?.classList.remove('ai-active');
        this.showAIThinking(false);
    }
    
    /**
     * Start AI vs AI (Watch) mode
     */
    async startAIvsAIGame() {
        // Check if already in AI vs AI mode - toggle off
        if (this.aiVsAiMode) {
            this.disableAI();
            this.gameLog.info('AI vs AI モードを終了しました');
            this.toast.info('AI vs AI モード終了');
            return;
        }
        
        this.gameLog.ai('AI vs AI モード開始！観戦をお楽しみください');
        this.toast.info('🎬 AI vs AI モード開始！');
        
        // Initialize AI if not already done
        if (!this.aiInitialized) {
            this.showAIThinking(true);
            this.gameLog.ai('AIエンジンを初期化中...');
            try {
                await this.ai.init();
                this.aiInitialized = true;
                this.gameLog.ai('AIエンジン準備完了');
                
                this.ai.onBestMove = (move) => this.onAIMove(move);
                this.ai.onEvaluation = (evaluation) => this.updateEvalBar(evaluation);
                
            } catch (error) {
                console.error('Failed to initialize AI:', error);
                this.toast.error('AIエンジンの読み込みに失敗しました');
                this.showAIThinking(false);
                return;
            }
        }
        
        // Set AI vs AI mode
        this.aiVsAiMode = true;
        this.ai.setDifficulty('medium');
        this.ai.setEnabled(true, 'none'); // Special mode: both sides are AI
        this.ai.newGame();
        
        // Update UI
        document.getElementById('btn-ai-vs-ai')?.classList.add('ai-active');
        document.getElementById('btn-ai').classList.remove('ai-active');
        
        // Start new game
        this.newGame();
        
        // Start the AI vs AI game
        this.showAIThinking(false);
        this.startAIvsAITurn();
    }
    
    /**
     * Handle AI vs AI turns
     */
    startAIvsAITurn() {
        if (!this.aiVsAiMode) return;
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) {
            this.gameLog.ai('ゲーム終了');
            return;
        }
        
        const currentTurn = this.chessEngine.currentPlayer === 'w' ? '白' : '黒';
        this.gameLog.ai(`${currentTurn}のAIが思考中...`);
        this.showAIThinking(true);
        
        // Delay between moves for watchability
        setTimeout(() => {
            this.requestAIMove();
        }, 800);
    }
    
    /**
     * Get all legal moves for the current player
     * @returns {Array} Array of {from: {row, col}, to: {row, col}} objects
     */
    getAllLegalMovesForCurrentPlayer() {
        const moves = [];
        const currentPlayer = this.chessEngine.currentPlayer;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.chessEngine.getPiece(row, col);
                if (piece && piece.color === currentPlayer) {
                    const legalMoves = this.chessEngine.getLegalMoves(row, col);
                    for (const to of legalMoves) {
                        moves.push({
                            from: { row, col },
                            to: { row: to.row, col: to.col }
                        });
                    }
                }
            }
        }
        return moves;
    }
    
    /**
     * Request AI move - handles random factor for easy difficulties
     */
    requestAIMove() {
        const randomFactor = this.ai.randomFactor || 0;
        
        // If random factor is high enough, pick a random move instead of using Stockfish
        if (randomFactor > 0 && Math.random() < randomFactor) {
            const allMoves = this.getAllLegalMovesForCurrentPlayer();
            
            if (allMoves.length > 0) {
                // Pick a random move
                const randomMove = allMoves[Math.floor(Math.random() * allMoves.length)];
                
                // Check for promotion
                const piece = this.chessEngine.getPiece(randomMove.from.row, randomMove.from.col);
                const isPromotion = piece && piece.type === 'p' && 
                    ((piece.color === 'w' && randomMove.to.row === 7) || 
                     (piece.color === 'b' && randomMove.to.row === 0));
                
                // Create UCI move string
                const files = 'abcdefgh';
                let uci = files[randomMove.from.col] + (randomMove.from.row + 1) + 
                          files[randomMove.to.col] + (randomMove.to.row + 1);
                if (isPromotion) {
                    // Random weak piece for very easy AI (not always queen!)
                    const promoOptions = ['q', 'r', 'b', 'n'];
                    const promoWeights = randomFactor > 0.5 ? [0.3, 0.3, 0.2, 0.2] : [0.7, 0.1, 0.1, 0.1];
                    const rand = Math.random();
                    let cumulative = 0;
                    let promo = 'q';
                    for (let i = 0; i < promoOptions.length; i++) {
                        cumulative += promoWeights[i];
                        if (rand < cumulative) {
                            promo = promoOptions[i];
                            break;
                        }
                    }
                    uci += promo;
                    randomMove.promotion = promo;
                }
                
                randomMove.uci = uci;
                
                // Simulate a short delay then call onAIMove
                this.gameLog.ai('🎲 ランダムな手を選択中...');
                setTimeout(() => {
                    this.onAIMove(randomMove);
                }, 300 + Math.random() * 500);
                return;
            }
        }
        
        // Use Stockfish for the move
        this.ai.requestMoveFromHistory(this.moveHistoryUCI);
    }
    
    /**
     * Request a hint from the AI
     */
    async requestHint() {
        // Don't give hints during AI turn or AI vs AI mode
        if (this.ai.isThinking) {
            this.toast.warning('AIが思考中です');
            return;
        }
        if (this.aiVsAiMode) {
            this.toast.warning('観戦モード中はヒントを使えません');
            return;
        }
        if (this.ai.settings.enabled && this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            this.toast.warning('AIの番です');
            return;
        }
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) {
            this.toast.warning('ゲームは終了しています');
            return;
        }
        
        // Initialize AI if needed
        if (!this.aiInitialized) {
            this.showAIThinking(true);
            this.gameLog.hint('ヒント用AIを初期化中...');
            try {
                await this.ai.init();
                this.aiInitialized = true;
                
                // We need a separate callback for hints
                this.ai.onBestMove = (move) => this.onHintReceived(move);
                this.ai.onEvaluation = (evaluation) => this.updateEvalBar(evaluation);
            } catch (error) {
                console.error('Failed to initialize AI for hint:', error);
                this.toast.error('ヒント機能の初期化に失敗しました');
                this.showAIThinking(false);
                return;
            }
        }
        
        // Request hint
        this.gameLog.hint('ヒントを計算中...');
        this.toast.info('💡 ヒントを計算中...');
        this.showAIThinking(true);
        this.hintRequested = true;
        
        // Temporarily set callback to hint handler
        const originalCallback = this.ai.onBestMove;
        this.ai.onBestMove = (move) => {
            this.onHintReceived(move);
            this.ai.onBestMove = originalCallback;
        };
        
        this.ai.requestMoveFromHistory(this.moveHistoryUCI);
    }
    
    /**
     * Handle hint response
     */
    onHintReceived(move) {
        this.showAIThinking(false);
        this.hintRequested = false;
        
        if (!move) {
            this.gameLog.warning('ヒントを取得できませんでした');
            return;
        }
        
        const { from, to } = move;
        const fromNotation = String.fromCharCode(97 + from.col) + (from.row + 1);
        const toNotation = String.fromCharCode(97 + to.col) + (to.row + 1);
        
        this.gameLog.hint(`おすすめの手: ${fromNotation} → ${toNotation}`);
        this.toast.success(`💡 おすすめ: ${fromNotation} → ${toNotation}`);
        
        // Highlight the suggested move on the board
        this.highlightHintSquares(from, to);
    }
    
    /**
     * Highlight hint squares on the board
     */
    highlightHintSquares(from, to) {
        // Clear previous hints
        this.clearHintHighlights();
        
        // Get board squares
        const fromSquare = this.boardManager.squares[from.row][from.col];
        const toSquare = this.boardManager.squares[to.row][to.col];
        
        // Store original emissive
        this.hintHighlights = [
            { square: fromSquare, originalEmissive: fromSquare.material.emissive.clone() },
            { square: toSquare, originalEmissive: toSquare.material.emissive.clone() }
        ];
        
        // Apply hint highlight (yellow glow)
        fromSquare.material.emissive.setHex(0xffff00);
        fromSquare.material.emissiveIntensity = 0.5;
        toSquare.material.emissive.setHex(0x00ff00);
        toSquare.material.emissiveIntensity = 0.5;
        
        // Auto-clear after 5 seconds
        setTimeout(() => this.clearHintHighlights(), 5000);
    }
    
    /**
     * Clear hint highlights
     */
    clearHintHighlights() {
        if (this.hintHighlights) {
            this.hintHighlights.forEach(({ square, originalEmissive }) => {
                square.material.emissive.copy(originalEmissive);
                square.material.emissiveIntensity = 0;
            });
            this.hintHighlights = null;
        }
    }
    
    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ignore if typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch (e.key.toLowerCase()) {
                case 'n':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.newGame();
                    }
                    break;
                case 'z':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.undoMove();
                    }
                    break;
                case 'f':
                    this.flipBoard();
                    break;
                case 'h':
                    this.requestHint();
                    break;
                case 'm':
                    this.toggleSound();
                    break;
                case 'escape':
                    this.hideAllDialogs();
                    break;
            }
        });
    }
    
    /**
     * Hide all dialogs
     */
    hideAllDialogs() {
        this.hideAIDialog();
        this.hideSettingsDialog();
        document.getElementById('clock-dialog')?.classList.remove('active');
        document.getElementById('export-dialog')?.classList.remove('active');
        document.getElementById('stats-dialog')?.classList.remove('active');
    }
    
    /**
     * Check if it's AI's turn and request move
     */
    checkAITurn() {
        const currentTurn = this.chessEngine.currentPlayer === 'w' ? '白' : '黒';
        const isAI = this.ai.isAITurn(this.chessEngine.currentPlayer);
        
        if (!this.ai.settings.enabled) return;
        if (this.chessEngine.isCheckmate || this.chessEngine.isStalemate) return;
        
        if (isAI) {
            this.gameLog.ai(`AIの番です（${currentTurn}）思考中...`);
            this.showAIThinking(true);
            
            // Small delay for visual feedback
            setTimeout(() => {
                this.requestAIMove();
            }, 300);
        } else {
            this.gameLog.info(`あなたの番です（${currentTurn}）`);
        }
    }
    
    /**
     * Handle AI move response
     */
    onAIMove(move) {
        this.showAIThinking(false);
        
        // Handle hint request separately
        if (this.hintRequested) {
            this.onHintReceived(move);
            return;
        }
        
        // For AI vs AI mode, always allow move
        if (this.aiVsAiMode) {
            if (!move) return;
            
            const { from, to, promotion } = move;
            const currentPlayer = this.chessEngine.currentPlayer === 'w' ? '白' : '黒';
            const fromNotation = String.fromCharCode(97 + from.col) + (from.row + 1);
            const toNotation = String.fromCharCode(97 + to.col) + (to.row + 1);
            this.gameLog.ai(`${currentPlayer}AI: ${fromNotation} → ${toNotation}`);
            
            // Execute the move
            this.executeMove(from.row, from.col, to.row, to.col, promotion || 'q');
            
            // Continue AI vs AI after a delay
            setTimeout(() => this.startAIvsAITurn(), 1000);
            return;
        }
        
        // CRITICAL: Verify it's actually AI's turn before making the move
        if (!this.ai.settings.enabled) {
            this.gameLog.warning('AI無効: 移動をキャンセル');
            return;
        }
        if (!this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            this.gameLog.warning('AIの番ではありません');
            return;
        }
        
        if (!move) return;
        
        const { from, to, promotion } = move;
        
        // Log AI move
        const fromNotation = String.fromCharCode(97 + from.col) + (from.row + 1);
        const toNotation = String.fromCharCode(97 + to.col) + (to.row + 1);
        this.gameLog.ai(`AI移動: ${fromNotation} → ${toNotation}`);
        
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
    
    // =========================================================
    // SETTINGS & THEME METHODS
    // =========================================================
    
    /**
     * Show settings dialog
     */
    showSettingsDialog() {
        document.getElementById('settings-dialog').classList.add('active');
        this.lang.updateDOM();
        
        // Update active theme button
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === this.currentTheme);
        });
    }
    
    /**
     * Hide settings dialog
     */
    hideSettingsDialog() {
        document.getElementById('settings-dialog').classList.remove('active');
    }
    
    /**
     * Update board theme
     * @param {string} themeName - Theme identifier
     */
    updateBoardTheme(themeName) {
        const theme = CONFIG.THEMES[themeName];
        if (!theme) {
            console.warn(`Theme not found: ${themeName}`);
            return;
        }
        
        this.currentTheme = themeName;
        this.saveThemePreference(themeName);
        
        // Update 3D board squares
        this.boardManager.squares.forEach((row, rowIndex) => {
            row.forEach((square, colIndex) => {
                const isWhite = (rowIndex + colIndex) % 2 === 1;
                const squareTheme = isWhite ? theme.whiteSquare : theme.blackSquare;
                
                // Update material properties
                square.material.color.setHex(squareTheme.color);
                square.material.metalness = squareTheme.metalness;
                square.material.roughness = squareTheme.roughness;
                
                // Handle emissive if present
                if (squareTheme.emissive) {
                    square.material.emissive = new THREE.Color(squareTheme.emissive);
                    square.material.emissiveIntensity = 0.3;
                } else {
                    square.material.emissive = new THREE.Color(0x000000);
                    square.material.emissiveIntensity = 0;
                }
                
                square.material.needsUpdate = true;
            });
        });
        
        // Update board edge
        const boardEdge = this.boardManager.boardGroup.children.find(
            child => child.geometry && child.geometry.type === 'BoxGeometry'
        );
        if (boardEdge && boardEdge.material) {
            boardEdge.material.color.setHex(theme.boardEdge.color);
            boardEdge.material.metalness = theme.boardEdge.metalness;
            boardEdge.material.roughness = theme.boardEdge.roughness;
            
            if (theme.boardEdge.emissive) {
                boardEdge.material.emissive = new THREE.Color(theme.boardEdge.emissive);
                boardEdge.material.emissiveIntensity = 0.2;
            } else {
                boardEdge.material.emissive = new THREE.Color(0x000000);
                boardEdge.material.emissiveIntensity = 0;
            }
            
            boardEdge.material.needsUpdate = true;
        }
        
        // Update minimap colors
        this.updateMinimapTheme(theme);
        
        console.log(`Theme changed to: ${themeName}`);
    }
    
    /**
     * Update minimap colors to match theme
     */
    updateMinimapTheme(theme) {
        const styleSheet = document.styleSheets[0];
        
        // Create or update CSS rules for minimap
        const lightRule = `.minimap-square.light { background-color: ${theme.minimapLight} !important; }`;
        const darkRule = `.minimap-square.dark { background-color: ${theme.minimapDark} !important; }`;
        
        // Find and remove existing rules
        for (let i = styleSheet.cssRules.length - 1; i >= 0; i--) {
            const rule = styleSheet.cssRules[i];
            if (rule.selectorText && 
                (rule.selectorText.includes('.minimap-square.light') || 
                 rule.selectorText.includes('.minimap-square.dark'))) {
                // Don't remove, just update via class
            }
        }
        
        // Update minimap squares directly
        document.querySelectorAll('.minimap-square.light').forEach(sq => {
            sq.style.backgroundColor = theme.minimapLight;
        });
        document.querySelectorAll('.minimap-square.dark').forEach(sq => {
            sq.style.backgroundColor = theme.minimapDark;
        });
    }
    
    /**
     * Save theme preference to localStorage
     */
    saveThemePreference(themeName) {
        try {
            localStorage.setItem('chess3d-theme', themeName);
        } catch (e) {
            // localStorage not available
        }
    }
    
    /**
     * Load theme preference from localStorage
     */
    loadThemePreference() {
        try {
            const saved = localStorage.getItem('chess3d-theme');
            if (saved && CONFIG.THEMES[saved]) {
                this.currentTheme = saved;
            }
        } catch (e) {
            // localStorage not available
        }
    }
    
    /**
     * Apply saved theme after board is created
     */
    applySavedTheme() {
        if (this.currentTheme !== 'default') {
            this.updateBoardTheme(this.currentTheme);
            
            // Update UI button state
            document.querySelectorAll('.theme-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.theme === this.currentTheme);
            });
        }
    }
    
    // =========================================================
    // CHESS CLOCK METHODS
    // =========================================================
    
    /**
     * Show clock settings dialog
     */
    showClockDialog() {
        document.getElementById('clock-dialog').classList.add('active');
        this.lang.updateDOM();
    }
    
    /**
     * Hide clock settings dialog
     */
    hideClockDialog() {
        document.getElementById('clock-dialog').classList.remove('active');
    }
    
    /**
     * Apply clock settings
     */
    applyClockSettings() {
        const activeBtn = document.querySelector('.clock-preset-btn.active');
        if (activeBtn) {
            const time = parseInt(activeBtn.dataset.time);
            this.chessClock.setTime(time);
        }
        this.hideClockDialog();
        this.newGame();
    }
    
    /**
     * Handle time out
     */
    handleTimeOut(color) {
        const winner = color === 'w' ? 'Black' : 'White';
        const loser = color === 'w' ? 'White' : 'Black';
        
        // Record game
        const playerColor = this.ai.settings.enabled ? this.aiSelectedColor : 'w';
        const isPlayerLoss = color === playerColor;
        this.statsManager.recordGame(
            isPlayerLoss ? 'loss' : 'win',
            this.chessEngine.moveHistory.length,
            this.ai.settings.enabled ? 'Stockfish AI' : 'Human'
        );
        
        this.showGameOver(`${this.lang.t('timeOut')}`, `${winner} wins`);
        this.soundEngine.play('gameOver');
    }
    
    /**
     * Start clock on player's turn
     */
    startClockForPlayer(color) {
        if (this.chessClock.enabled) {
            this.chessClock.start(color);
        }
    }
    
    // =========================================================
    // EXPORT/IMPORT METHODS
    // =========================================================
    
    /**
     * Show export dialog
     */
    showExportDialog() {
        document.getElementById('export-dialog').classList.add('active');
        this.lang.updateDOM();
        document.getElementById('export-text').value = '';
        document.getElementById('import-text').value = '';
    }
    
    /**
     * Hide export dialog
     */
    hideExportDialog() {
        document.getElementById('export-dialog').classList.remove('active');
    }
    
    /**
     * Export game as PGN
     */
    exportPGN() {
        const result = this.chessEngine.isCheckmate 
            ? (this.chessEngine.currentPlayer === 'w' ? '0-1' : '1-0')
            : this.chessEngine.isStalemate ? '1/2-1/2' : '*';
        
        const metadata = {
            white: this.ai.settings.enabled && this.aiSelectedColor === 'b' ? 'Stockfish AI' : 'Player',
            black: this.ai.settings.enabled && this.aiSelectedColor === 'w' ? 'Stockfish AI' : 'Player'
        };
        
        const pgn = this.pgnManager.generatePGN(
            this.chessEngine.moveHistory,
            result,
            metadata
        );
        
        document.getElementById('export-text').value = pgn;
    }
    
    /**
     * Export current position as FEN
     */
    exportFEN() {
        const fen = this.pgnManager.generateFEN(
            this.chessEngine.board,
            this.chessEngine.currentPlayer,
            this.chessEngine.castlingRights,
            this.chessEngine.enPassantTarget,
            this.chessEngine.halfMoveClock,
            Math.floor(this.chessEngine.moveHistory.length / 2) + 1
        );
        
        document.getElementById('export-text').value = fen;
    }
    
    /**
     * Copy PGN to clipboard
     */
    async copyPGNToClipboard() {
        this.exportPGN();
        const text = document.getElementById('export-text').value;
        
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(this.lang.t('copiedToClipboard'));
        } catch (e) {
            // Fallback for older browsers
            const textarea = document.getElementById('export-text');
            textarea.select();
            document.execCommand('copy');
            this.showToast(this.lang.t('copiedToClipboard'));
        }
    }
    
    /**
     * Import game from PGN or FEN
     */
    importGame() {
        const input = document.getElementById('import-text').value.trim();
        
        if (!input) return;
        
        // Try to detect format
        if (input.includes('[') || input.includes('1.')) {
            // Looks like PGN
            this.importPGN(input);
        } else if (input.split(' ').length >= 4 && input.includes('/')) {
            // Looks like FEN
            this.importFEN(input);
        } else {
            this.showToast(this.lang.t('invalidPGN'));
        }
    }
    
    /**
     * Import game from PGN
     */
    importPGN(pgn) {
        try {
            const moves = this.pgnManager.parsePGNMoves(pgn);
            
            // Start new game and replay moves
            this.newGame();
            
            // Store for replay
            this.replayMoveHistory = [];
            this.replayBoardStates = [this.copyBoardState()];
            
            // Execute each move
            for (const moveNotation of moves) {
                const move = this.chessEngine.parseMoveNotation(moveNotation);
                if (move) {
                    const result = this.chessEngine.makeMove(move.from.row, move.from.col, move.to.row, move.to.col, move.promotion);
                    if (result) {
                        this.replayMoveHistory.push(result);
                        this.replayBoardStates.push(this.copyBoardState());
                    }
                }
            }
            
            // Update visuals
            this.recreatePiecesFromBoard();
            this.updateMoveHistory();
            this.updateUI();
            
            this.hideExportDialog();
            this.showToast(this.lang.t('gameLoaded'));
        } catch (e) {
            console.error('Failed to import PGN:', e);
            this.showToast(this.lang.t('invalidPGN'));
        }
    }
    
    /**
     * Import position from FEN
     */
    importFEN(fen) {
        try {
            const state = this.pgnManager.parseFEN(fen);
            
            // Apply to engine
            this.chessEngine.board = state.board;
            this.chessEngine.currentPlayer = state.currentPlayer;
            this.chessEngine.castlingRights = state.castlingRights;
            this.chessEngine.enPassantTarget = state.enPassantTarget;
            this.chessEngine.halfMoveClock = state.halfMoveClock;
            this.chessEngine.moveHistory = [];
            
            // Find kings
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = state.board[row][col];
                    if (piece && piece.type === 'k') {
                        this.chessEngine.kingPositions[piece.color] = { row, col };
                    }
                }
            }
            
            // Update visuals
            this.recreatePiecesFromBoard();
            document.getElementById('move-list').innerHTML = '';
            this.updateUI();
            
            this.hideExportDialog();
            this.showToast(this.lang.t('gameLoaded'));
        } catch (e) {
            console.error('Failed to import FEN:', e);
            this.showToast(this.lang.t('invalidFEN'));
        }
    }
    
    /**
     * Copy current board state for replay
     */
    copyBoardState() {
        return {
            board: this.chessEngine.board.map(row => row.map(cell => cell ? { ...cell } : null)),
            currentPlayer: this.chessEngine.currentPlayer,
            castlingRights: JSON.parse(JSON.stringify(this.chessEngine.castlingRights)),
            kingPositions: { ...this.chessEngine.kingPositions }
        };
    }
    
    /**
     * Recreate pieces from board state
     */
    recreatePiecesFromBoard() {
        // Clear existing pieces
        for (const key in this.pieces) {
            this.scene.remove(this.pieces[key]);
        }
        this.pieces = {};
        
        // Create pieces from board
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.chessEngine.board[row][col];
                if (piece) {
                    this.createPieceMesh(row, col, piece);
                }
            }
        }
        
        this.render2DChessboard();
    }
    
    /**
     * Show temporary toast message
     */
    showToast(message) {
        // Create toast if doesn't exist
        let toast = document.getElementById('toast-message');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast-message';
            toast.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                padding: 12px 24px;
                background: rgba(0, 212, 255, 0.9);
                color: #000;
                border-radius: 8px;
                font-family: var(--font-body);
                font-weight: 500;
                z-index: 1000;
                transition: opacity 0.3s;
            `;
            document.body.appendChild(toast);
        }
        
        toast.textContent = message;
        toast.style.opacity = '1';
        
        setTimeout(() => {
            toast.style.opacity = '0';
        }, 2000);
    }
    
    // =========================================================
    // STATISTICS METHODS
    // =========================================================
    
    /**
     * Show statistics dialog
     */
    showStatsDialog() {
        const stats = this.statsManager.getSummary();
        
        document.getElementById('stat-games').textContent = stats.gamesPlayed;
        document.getElementById('stat-wins').textContent = stats.wins;
        document.getElementById('stat-losses').textContent = stats.losses;
        document.getElementById('stat-draws').textContent = stats.draws;
        document.getElementById('stat-winrate').textContent = `${stats.winRate}%`;
        document.getElementById('stat-avg-moves').textContent = stats.avgMoves;
        
        // Update history list
        const historyList = document.getElementById('history-list');
        if (stats.history.length === 0) {
            historyList.innerHTML = `<p class="no-history" data-i18n="noGamesYet">${this.lang.t('noGamesYet')}</p>`;
        } else {
            historyList.innerHTML = stats.history.map(game => {
                const date = new Date(game.date).toLocaleDateString();
                const resultClass = game.result;
                const resultText = game.result.charAt(0).toUpperCase() + game.result.slice(1);
                return `
                    <div class="history-item">
                        <span>${date} vs ${game.opponent}</span>
                        <span>${game.moves} moves</span>
                        <span class="history-result ${resultClass}">${resultText}</span>
                    </div>
                `;
            }).join('');
        }
        
        document.getElementById('stats-dialog').classList.add('active');
        this.lang.updateDOM();
    }
    
    /**
     * Hide statistics dialog
     */
    hideStatsDialog() {
        document.getElementById('stats-dialog').classList.remove('active');
    }
    
    /**
     * Reset all statistics
     */
    resetStats() {
        if (confirm(this.lang.t('resetStats') + '?')) {
            this.statsManager.reset();
            this.showStatsDialog(); // Refresh display
            this.showToast(this.lang.t('statsReset'));
        }
    }
    
    // =========================================================
    // REPLAY MODE METHODS
    // =========================================================
    
    /**
     * Enter replay mode at specific move
     */
    enterReplayMode(moveIndex) {
        if (this.chessEngine.moveHistory.length === 0) return;
        
        this.isReplayMode = true;
        this.replayMoveHistory = [...this.chessEngine.moveHistory];
        this.replayPosition = moveIndex + 1;
        
        // Build board states for each move
        this.buildReplayBoardStates();
        
        // Show replay controls
        document.getElementById('replay-controls').classList.add('active');
        
        // Go to selected position
        this.showReplayPosition(this.replayPosition);
    }
    
    /**
     * Build board states for replay
     */
    buildReplayBoardStates() {
        // Start with initial position
        const initialBoard = [
            [{ type: 'r', color: 'w' }, { type: 'n', color: 'w' }, { type: 'b', color: 'w' }, { type: 'q', color: 'w' }, { type: 'k', color: 'w' }, { type: 'b', color: 'w' }, { type: 'n', color: 'w' }, { type: 'r', color: 'w' }],
            [{ type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }, { type: 'p', color: 'w' }],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [{ type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }, { type: 'p', color: 'b' }],
            [{ type: 'r', color: 'b' }, { type: 'n', color: 'b' }, { type: 'b', color: 'b' }, { type: 'q', color: 'b' }, { type: 'k', color: 'b' }, { type: 'b', color: 'b' }, { type: 'n', color: 'b' }, { type: 'r', color: 'b' }]
        ];
        
        this.replayBoardStates = [this.deepCopyBoard(initialBoard)];
        
        let currentBoard = this.deepCopyBoard(initialBoard);
        
        for (const move of this.replayMoveHistory) {
            // Apply move to board
            currentBoard = this.applyMoveToBoard(currentBoard, move);
            this.replayBoardStates.push(this.deepCopyBoard(currentBoard));
        }
    }
    
    /**
     * Deep copy board
     */
    deepCopyBoard(board) {
        return board.map(row => row.map(cell => cell ? { ...cell } : null));
    }
    
    /**
     * Apply move to board copy
     */
    applyMoveToBoard(board, move) {
        const newBoard = this.deepCopyBoard(board);
        
        // Move piece
        newBoard[move.to.row][move.to.col] = move.promoted 
            ? { type: move.promoted, color: move.piece.color }
            : { ...move.piece };
        newBoard[move.from.row][move.from.col] = null;
        
        // Handle en passant capture
        if (move.special === 'enPassant') {
            const captureRow = move.piece.color === 'w' ? move.to.row - 1 : move.to.row + 1;
            newBoard[captureRow][move.to.col] = null;
        }
        
        // Handle castling
        if (move.special === 'castleKing' || move.special === 'castleQueen') {
            const row = move.from.row;
            if (move.special === 'castleKing') {
                newBoard[row][5] = newBoard[row][7];
                newBoard[row][7] = null;
            } else {
                newBoard[row][3] = newBoard[row][0];
                newBoard[row][0] = null;
            }
        }
        
        return newBoard;
    }
    
    /**
     * Show specific position in replay
     */
    showReplayPosition(position) {
        const boardState = this.replayBoardStates[position];
        if (!boardState) return;
        
        // Update board display
        for (const key in this.pieces) {
            this.scene.remove(this.pieces[key]);
        }
        this.pieces = {};
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = boardState[row][col];
                if (piece) {
                    this.createPieceMesh(row, col, piece);
                }
            }
        }
        
        this.render2DChessboard();
        
        // Update position display
        document.getElementById('replay-position').textContent = 
            `${position}/${this.replayMoveHistory.length}`;
        
        // Highlight current move in move list
        document.querySelectorAll('.move-item').forEach((item, i) => {
            item.classList.toggle('replay-active', i === position - 1);
        });
    }
    
    /**
     * Replay: go to start
     */
    replayGoToStart() {
        if (!this.isReplayMode) return;
        this.replayPosition = 0;
        this.showReplayPosition(0);
    }
    
    /**
     * Replay: previous move
     */
    replayPrevMove() {
        if (!this.isReplayMode || this.replayPosition <= 0) return;
        this.replayPosition--;
        this.showReplayPosition(this.replayPosition);
    }
    
    /**
     * Replay: next move
     */
    replayNextMove() {
        if (!this.isReplayMode || this.replayPosition >= this.replayMoveHistory.length) return;
        this.replayPosition++;
        this.showReplayPosition(this.replayPosition);
    }
    
    /**
     * Replay: go to end
     */
    replayGoToEnd() {
        if (!this.isReplayMode) return;
        this.replayPosition = this.replayMoveHistory.length;
        this.showReplayPosition(this.replayPosition);
    }
    
    /**
     * Exit replay mode
     */
    exitReplayMode() {
        this.isReplayMode = false;
        document.getElementById('replay-controls').classList.remove('active');
        
        // Restore current game state
        this.recreatePiecesFromBoard();
        
        // Clear replay highlighting
        document.querySelectorAll('.move-item').forEach(item => {
            item.classList.remove('replay-active');
        });
    }
    
    // =========================================================
    // EVALUATION BAR
    // =========================================================
    
    /**
     * Request position evaluation from Stockfish
     */
    async requestEvaluation() {
        if (!this.aiInitialized || !this.ai.isReady) return;
        if (this.ai.isThinking) return; // Don't request eval while AI is thinking
        if (this.ai.isEvaluating) return; // Don't request if already evaluating
        
        // Don't request evaluation if it's AI's turn
        if (this.ai.settings.enabled && this.ai.isAITurn(this.chessEngine.currentPlayer)) {
            return;
        }
        
        // Generate FEN for current position
        const fen = this.pgnManager.generateFEN(
            this.chessEngine.board,
            this.chessEngine.currentPlayer,
            this.chessEngine.castlingRights,
            this.chessEngine.enPassantTarget,
            this.chessEngine.halfMoveClock,
            Math.floor(this.chessEngine.moveHistory.length / 2) + 1
        );
        
        // Request evaluation (bestmove will be ignored)
        this.ai.requestEvaluation(fen);
    }
    
    /**
     * Update evaluation bar display
     */
    updateEvalBar(evaluation) {
        const evalBar = document.getElementById('eval-bar-white');
        const evalValue = document.getElementById('eval-value');
        
        if (!evalBar || !evalValue) return;
        
        let displayValue;
        let percentage;
        
        if (typeof evaluation === 'string' && evaluation.startsWith('M')) {
            // Mate score
            const mateIn = parseInt(evaluation.substring(1));
            displayValue = evaluation;
            percentage = mateIn > 0 ? 100 : 0;
            evalValue.classList.add('mate');
        } else {
            // Centipawn score
            const cp = parseFloat(evaluation);
            displayValue = (cp >= 0 ? '+' : '') + cp.toFixed(2);
            
            // Convert to percentage (sigmoid-like mapping)
            // +10 = 95%, -10 = 5%
            const sigmoid = 1 / (1 + Math.exp(-cp / 2));
            percentage = Math.max(5, Math.min(95, sigmoid * 100));
            
            evalValue.classList.remove('mate');
            evalValue.classList.toggle('positive', cp > 0);
            evalValue.classList.toggle('negative', cp < 0);
        }
        
        evalBar.style.height = `${percentage}%`;
        evalValue.textContent = displayValue;
    }
    
    // =========================================================
    // EXTENDED SETTINGS METHODS
    // =========================================================
    
    /**
     * Update background theme
     */
    updateBackgroundTheme(themeName) {
        const theme = CONFIG.BACKGROUNDS[themeName];
        if (!theme) return;
        
        this.currentBackground = themeName;
        this.scene.background = new THREE.Color(theme.color);
        
        // Update fog
        if (theme.fogColor) {
            this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);
        } else {
            this.scene.fog = null;
        }
        
        // Handle star particles with custom color
        if (theme.particles && this.effectSettings.particlesEnabled) {
            const particleColor = theme.particleColor || 0xffffff;
            this.particleSystem.setBackgroundParticles(true, theme.particleCount || 500, particleColor);
        } else if (!this.effectSettings.particlesEnabled) {
            this.particleSystem.setBackgroundParticles(false);
        } else {
            this.particleSystem.setBackgroundParticles(false);
        }
        
        this.saveSettings();
    }
    
    /**
     * Update piece material
     */
    updatePieceMaterial(materialName) {
        const materialConfig = CONFIG.PIECE_MATERIALS[materialName];
        if (!materialConfig) return;
        
        this.currentPieceMaterial = materialName;
        
        // Update material factory
        this.materialFactory.updatePieceMaterials(materialConfig);
        
        // Recreate all pieces with new materials
        this.recreatePiecesFromBoard();
        
        this.saveSettings();
    }
    
    /**
     * Update bloom intensity
     */
    updateBloomIntensity(intensity) {
        this.bloomIntensity = intensity;
        
        // Find bloom pass in composer
        for (const pass of this.composer.passes) {
            if (pass instanceof UnrealBloomPass) {
                pass.strength = CONFIG.BLOOM_STRENGTH * intensity;
                break;
            }
        }
        
        this.saveSettings();
    }
    
    /**
     * Update camera rotation speed
     */
    updateRotationSpeed(speed) {
        this.rotationSpeed = speed;
        this.controls.rotateSpeed = speed;
        this.saveSettings();
    }
    
    /**
     * Update camera zoom speed
     */
    updateZoomSpeed(speed) {
        this.zoomSpeed = speed;
        this.controls.zoomSpeed = speed;
        this.saveSettings();
    }
    
    /**
     * Update audio volume
     */
    updateVolume(volume) {
        this.volume = volume;
        if (this.soundEngine.masterGain) {
            this.soundEngine.masterGain.gain.value = volume;
        }
        this.saveSettings();
    }
    
    /**
     * Save all settings to localStorage
     */
    saveSettings() {
        const settings = {
            theme: this.currentTheme,
            background: this.currentBackground || 'gradient',
            pieceMaterial: this.currentPieceMaterial || 'marble',
            bloomIntensity: this.bloomIntensity || 1,
            rotationSpeed: this.rotationSpeed || 1,
            zoomSpeed: this.zoomSpeed || 1,
            volume: this.volume || 0.7,
            soundEnabled: this.soundEngine.enabled,
            showMinimap: !document.getElementById('minimap-panel')?.classList.contains('hidden'),
            showEvalBar: !document.getElementById('eval-bar-container')?.classList.contains('hidden'),
            showMoveHistory: !document.getElementById('move-history-panel')?.classList.contains('hidden'),
            // Effect settings
            effectSettings: this.effectSettings
        };
        
        try {
            localStorage.setItem('chess3d-settings', JSON.stringify(settings));
        } catch (e) {
            console.warn('Failed to save settings:', e);
        }
    }
    
    /**
     * Load settings from localStorage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('chess3d-settings');
            if (!saved) return;
            
            const settings = JSON.parse(saved);
            
            // Apply board theme
            if (settings.theme && CONFIG.THEMES[settings.theme]) {
                this.currentTheme = settings.theme;
            }
            
            // Apply background
            if (settings.background && CONFIG.BACKGROUNDS[settings.background]) {
                this.currentBackground = settings.background;
            }
            
            // Apply piece material
            if (settings.pieceMaterial && CONFIG.PIECE_MATERIALS[settings.pieceMaterial]) {
                this.currentPieceMaterial = settings.pieceMaterial;
            }
            
            // Apply other settings
            this.bloomIntensity = settings.bloomIntensity ?? 1;
            this.rotationSpeed = settings.rotationSpeed ?? 1;
            this.zoomSpeed = settings.zoomSpeed ?? 1;
            this.volume = settings.volume ?? 0.7;
            this.soundEngine.enabled = settings.soundEnabled ?? true;
            
            // Apply effect settings
            if (settings.effectSettings) {
                this.effectSettings = {
                    ...this.effectSettings,
                    ...settings.effectSettings
                };
            }
            
            // UI visibility
            if (settings.showMinimap === false) {
                document.getElementById('minimap-panel')?.classList.add('hidden');
            }
            if (settings.showEvalBar === false) {
                document.getElementById('eval-bar-container')?.classList.add('hidden');
            }
            if (settings.showMoveHistory === false) {
                document.getElementById('move-history-panel')?.classList.add('hidden');
            }
            
        } catch (e) {
            console.warn('Failed to load settings:', e);
        }
    }
    
    /**
     * Apply loaded settings to UI and scene
     */
    applyLoadedSettings() {
        // Apply board theme
        if (this.currentTheme !== 'default') {
            this.updateBoardTheme(this.currentTheme);
            document.querySelectorAll('.theme-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.theme === this.currentTheme);
            });
        }
        
        // Apply background theme
        if (this.currentBackground && this.currentBackground !== 'gradient') {
            this.updateBackgroundTheme(this.currentBackground);
            document.querySelectorAll('.bg-theme-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.bg === this.currentBackground);
            });
        }
        
        // Apply piece material
        if (this.currentPieceMaterial && this.currentPieceMaterial !== 'marble') {
            // Will be applied when pieces are created
            document.querySelectorAll('.material-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.material === this.currentPieceMaterial);
            });
        }
        
        // Apply sliders
        const bloomSlider = document.getElementById('bloom-slider');
        if (bloomSlider) {
            bloomSlider.value = (this.bloomIntensity || 1) * 100;
            document.getElementById('bloom-value').textContent = `${Math.round(this.bloomIntensity * 100)}%`;
        }
        
        const rotationSlider = document.getElementById('rotation-slider');
        if (rotationSlider) {
            rotationSlider.value = (this.rotationSpeed || 1) * 100;
            document.getElementById('rotation-value').textContent = `${Math.round(this.rotationSpeed * 100)}%`;
            this.controls.rotateSpeed = this.rotationSpeed || 1;
        }
        
        const zoomSlider = document.getElementById('zoom-slider');
        if (zoomSlider) {
            zoomSlider.value = (this.zoomSpeed || 1) * 100;
            document.getElementById('zoom-value').textContent = `${Math.round(this.zoomSpeed * 100)}%`;
            this.controls.zoomSpeed = this.zoomSpeed || 1;
        }
        
        const volumeSlider = document.getElementById('volume-slider');
        if (volumeSlider) {
            volumeSlider.value = (this.volume || 0.7) * 100;
            document.getElementById('volume-value').textContent = `${Math.round(this.volume * 100)}%`;
        }
        
        // Apply toggles
        const soundToggle = document.getElementById('sound-toggle');
        if (soundToggle) {
            soundToggle.classList.toggle('active', this.soundEngine.enabled);
        }
        
        const minimapToggle = document.getElementById('minimap-toggle');
        if (minimapToggle) {
            minimapToggle.classList.toggle('active', !document.getElementById('minimap-panel')?.classList.contains('hidden'));
        }
        
        const evalToggle = document.getElementById('evalbar-toggle');
        if (evalToggle) {
            evalToggle.classList.toggle('active', !document.getElementById('eval-bar-container')?.classList.contains('hidden'));
        }
        
        const moveHistoryToggle = document.getElementById('movehistory-toggle');
        if (moveHistoryToggle) {
            moveHistoryToggle.classList.toggle('active', !document.getElementById('move-history-panel')?.classList.contains('hidden'));
        }
        
        // Apply effect settings UI
        const particleToggle = document.getElementById('particle-toggle');
        if (particleToggle) {
            particleToggle.classList.toggle('active', this.effectSettings.particlesEnabled);
        }
        
        const particleSlider = document.getElementById('particle-slider');
        if (particleSlider) {
            const percent = Math.round((this.effectSettings.particleAmount / 500) * 100);
            particleSlider.value = percent;
            document.getElementById('particle-value').textContent = `${percent}%`;
        }
        
        const captureEffectToggle = document.getElementById('capture-effect-toggle');
        if (captureEffectToggle) {
            captureEffectToggle.classList.toggle('active', this.effectSettings.captureEffectsEnabled);
        }
        
        const animationSpeedSlider = document.getElementById('animation-speed-slider');
        if (animationSpeedSlider) {
            const speedPercent = Math.round(100 / this.effectSettings.animationSpeedMultiplier);
            animationSpeedSlider.value = speedPercent;
            document.getElementById('animation-speed-value').textContent = `${speedPercent}%`;
        }
        
        const highlightGlowToggle = document.getElementById('highlight-glow-toggle');
        if (highlightGlowToggle) {
            highlightGlowToggle.classList.toggle('active', this.effectSettings.highlightGlowEnabled);
        }
        
        // Apply bloom
        this.updateBloomIntensity(this.bloomIntensity || 1);
        
        // Apply effect settings to systems
        if (this.particleSystem) {
            this.particleSystem.setBackgroundParticles(
                this.effectSettings.particlesEnabled, 
                this.effectSettings.particleAmount
            );
        }
        if (this.boardManager) {
            this.boardManager.setGlowEnabled(this.effectSettings.highlightGlowEnabled);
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
