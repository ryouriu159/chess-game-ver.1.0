/**
 * =========================================================
 * LANGUAGE SYSTEM - Internationalization (i18n)
 * =========================================================
 * Provides multi-language support for the chess game.
 * Currently supports: English (en), Japanese (ja)
 * =========================================================
 */

// =========================================================
// TRANSLATION DATA
// =========================================================

const TRANSLATIONS = {
    // English
    en: {
        // Game Title
        gameTitle: "subject research",
        
        // Players
        white: "White",
        black: "Black",
        yourTurn: "Your Turn",
        waiting: "Waiting",
        aiThinking: "AI Thinking...",
        
        // Status Messages
        whiteToMove: "White to move",
        blackToMove: "Black to move",
        whiteInCheck: "White is in Check!",
        blackInCheck: "Black is in Check!",
        
        // Panels
        moveHistory: "Move History",
        minimap: "Minimap",
        
        // Buttons
        newGame: "New Game",
        undo: "Undo",
        flip: "Flip",
        sound: "Sound",
        vsAI: "vs AI",
        watchAI: "Watch",
        hint: "Hint",
        gameOptions: "Game Options",
        vsHuman: "2P",
        settings: "Settings",
        
        // Settings/Theme
        boardTheme: "Board Theme",
        themeDefault: "Classic Wood",
        themeMarble: "Marble",
        themeNeon: "Neon",
        themeOcean: "Ocean",
        themeForest: "Forest",
        themeRoyal: "Royal Gold",
        themeMinimal: "Minimal",
        themeDark: "Dark Mode",
        themeGlass: "Glass",
        
        // Background
        backgroundTheme: "Background",
        bgGradient: "Gradient",
        bgStars: "Stars",
        bgSciFi: "Sci-Fi",
        bgForest: "Forest",
        bgBlack: "Black",
        bgSunset: "Sunset",
        bgOcean: "Ocean",
        bgAurora: "Aurora",
        bgLava: "Lava",
        bgSnow: "Snow",
        bgVoid: "Void",
        bgNebula: "Nebula",
        bgCrimson: "Crimson",
        bgEmerald: "Emerald",
        bgCyberpunk: "Cyberpunk",
        bgMatrix: "Matrix",
        bgGolden: "Golden",
        bgArcticNight: "Arctic Night",
        bgHell: "Inferno",
        bgRoyalPurple: "Royal Purple",
        
        // Piece Material
        pieceMaterial: "Piece Material",
        matMarble: "Marble",
        matObsidian: "Obsidian",
        matGold: "Gold",
        matWood: "Wood",
        matGlass: "Glass",
        
        // Graphics
        graphics: "Graphics",
        bloomIntensity: "Bloom Intensity",
        
        // Effects
        effects: "Effects",
        particleEffects: "Particle Effects",
        particleAmount: "Particle Amount",
        captureEffects: "Capture Effects",
        moveAnimation: "Move Animation Speed",
        highlightGlow: "Highlight Glow",
        
        // Camera
        camera: "Camera",
        rotationSpeed: "Rotation Speed",
        zoomSpeed: "Zoom Speed",
        
        // Audio
        audio: "Audio",
        soundEnabled: "Sound Effects",
        volume: "Volume",
        
        // Interface
        interface: "Interface",
        showMinimap: "Show Minimap",
        showEvalBar: "Show Eval Bar",
        showMoveHistory: "Show Move History",
        gameTools: "Game Tools",
        evaluation: "EVAL",
        
        // Clock
        clock: "Clock",
        clockSettings: "Clock Settings",
        noLimit: "No Limit",
        bullet1: "Bullet 1 min",
        blitz3: "Blitz 3 min",
        blitz5: "Blitz 5 min",
        rapid10: "Rapid 10 min",
        rapid15: "Rapid 15 min",
        classical30: "Classical 30 min",
        apply: "Apply",
        timeOut: "Time Out!",
        
        // Export/Import
        export: "Export",
        exportImport: "Export / Import",
        exportGame: "Export Game",
        importGame: "Import Game",
        copyPGN: "Copy PGN",
        loadGame: "Load Game",
        copiedToClipboard: "Copied to clipboard!",
        invalidPGN: "Invalid PGN format",
        invalidFEN: "Invalid FEN format",
        gameLoaded: "Game loaded successfully",
        close: "Close",
        
        // Replay
        exitReplay: "Exit",
        replayMode: "Replay Mode",
        
        // Statistics
        stats: "Stats",
        statistics: "Statistics",
        gamesPlayed: "Games Played",
        wins: "Wins",
        losses: "Losses",
        draws: "Draws",
        winRate: "Win Rate",
        avgMoves: "Avg. Moves per Game",
        recentGames: "Recent Games",
        noGamesYet: "No games played yet",
        resetStats: "Reset Stats",
        statsReset: "Statistics reset",
        
        // AI Dialog
        aiSettings: "AI Settings",
        playAs: "Play as",
        difficulty: "Difficulty",
        random: "Random",
        newcomer: "Newcomer",
        starter: "Starter",
        casual: "Casual",
        beginner: "Beginner",
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
        expert: "Expert",
        master: "Master",
        startGame: "Start Game",
        cancel: "Cancel",
        aiEnabled: "AI: ON",
        aiDisabled: "AI: OFF",
        
        // Dialogs
        choosePromotion: "Choose Promotion",
        checkmate: "Checkmate!",
        stalemate: "Stalemate!",
        draw: "Draw!",
        whiteWins: "White wins",
        blackWins: "Black wins",
        drawByStalemate: "Draw by stalemate",
        fiftyMoveRule: "50-move rule",
        playAgain: "Play Again",
        
        // Loading
        loading: "Loading...",
        loadingAI: "Loading AI...",
        
        // Game Log
        gameLog: "Game Log",
        reviewGame: "Review",
        gameOver: "Game Over"
    },
    
    // Japanese
    ja: {
        // Game Title
        gameTitle: "課題研究",
        
        // Players
        white: "白",
        black: "黒",
        yourTurn: "あなたの番",
        waiting: "待機中",
        aiThinking: "AI思考中...",
        
        // Status Messages
        whiteToMove: "白の番です",
        blackToMove: "黒の番です",
        whiteInCheck: "白がチェックされています！",
        blackInCheck: "黒がチェックされています！",
        
        // Panels
        moveHistory: "棋譜",
        minimap: "ミニマップ",
        
        // Buttons
        newGame: "新規ゲーム",
        undo: "戻る",
        flip: "反転",
        sound: "音声",
        vsAI: "AI対戦",
        watchAI: "観戦",
        hint: "ヒント",
        gameOptions: "ゲームオプション",
        vsHuman: "2人",
        settings: "設定",
        
        // Settings/Theme
        boardTheme: "盤面テーマ",
        themeDefault: "クラシック",
        themeMarble: "大理石",
        themeNeon: "ネオン",
        themeOcean: "オーシャン",
        themeForest: "フォレスト",
        themeRoyal: "ロイヤルゴールド",
        themeMinimal: "ミニマル",
        themeDark: "ダークモード",
        themeGlass: "ガラス",
        
        // Background
        backgroundTheme: "背景",
        bgGradient: "グラデーション",
        bgStars: "星空",
        bgSciFi: "SF空間",
        bgForest: "森の光",
        bgBlack: "完全黒",
        bgSunset: "サンセット",
        bgOcean: "オーシャン",
        bgAurora: "オーロラ",
        bgLava: "溶岩",
        bgSnow: "雪景色",
        bgVoid: "虚空",
        bgNebula: "星雲",
        bgCrimson: "クリムゾン",
        bgEmerald: "エメラルド",
        bgCyberpunk: "サイバーパンク",
        bgMatrix: "マトリックス",
        bgGolden: "ゴールデン",
        bgArcticNight: "北極の夜",
        bgHell: "インフェルノ",
        bgRoyalPurple: "ロイヤルパープル",
        
        // Piece Material
        pieceMaterial: "駒の材質",
        matMarble: "大理石",
        matObsidian: "黒曜石",
        matGold: "ゴールド",
        matWood: "木彫り",
        matGlass: "ガラス",
        
        // Graphics
        graphics: "グラフィック",
        bloomIntensity: "発光強度",
        
        // Effects
        effects: "エフェクト",
        particleEffects: "パーティクル効果",
        particleAmount: "パーティクル量",
        captureEffects: "駒取りエフェクト",
        moveAnimation: "移動アニメーション速度",
        highlightGlow: "ハイライト発光",
        
        // Camera
        camera: "カメラ",
        rotationSpeed: "回転速度",
        zoomSpeed: "ズーム速度",
        
        // Audio
        audio: "サウンド",
        soundEnabled: "効果音",
        volume: "音量",
        
        // Interface
        interface: "インターフェース",
        showMinimap: "ミニマップ表示",
        showEvalBar: "評価バー表示",
        showMoveHistory: "棋譜パネル表示",
        gameTools: "ゲームツール",
        evaluation: "評価",
        
        // Clock
        clock: "時計",
        clockSettings: "持ち時間設定",
        noLimit: "時間制限なし",
        bullet1: "ブレット 1分",
        blitz3: "ブリッツ 3分",
        blitz5: "ブリッツ 5分",
        rapid10: "ラピッド 10分",
        rapid15: "ラピッド 15分",
        classical30: "クラシカル 30分",
        apply: "適用",
        timeOut: "時間切れ！",
        
        // Export/Import
        export: "保存",
        exportImport: "保存 / 読込",
        exportGame: "ゲームを保存",
        importGame: "ゲームを読込",
        copyPGN: "PGNをコピー",
        loadGame: "読み込む",
        copiedToClipboard: "コピーしました！",
        invalidPGN: "PGN形式が無効です",
        invalidFEN: "FEN形式が無効です",
        gameLoaded: "ゲームを読み込みました",
        close: "閉じる",
        
        // Replay
        exitReplay: "終了",
        replayMode: "リプレイモード",
        
        // Statistics
        stats: "統計",
        statistics: "統計情報",
        gamesPlayed: "総対局数",
        wins: "勝利",
        losses: "敗北",
        draws: "引き分け",
        winRate: "勝率",
        avgMoves: "平均手数",
        recentGames: "最近の対局",
        noGamesYet: "対局履歴がありません",
        resetStats: "統計をリセット",
        statsReset: "統計をリセットしました",
        
        // AI Dialog
        aiSettings: "AI設定",
        playAs: "あなたの色",
        difficulty: "難易度",
        random: "ランダム",
        newcomer: "超初心者",
        starter: "入門",
        casual: "カジュアル",
        beginner: "初心者",
        easy: "簡単",
        medium: "普通",
        hard: "難しい",
        expert: "エキスパート",
        master: "マスター",
        startGame: "ゲーム開始",
        cancel: "キャンセル",
        aiEnabled: "AI: ON",
        aiDisabled: "AI: OFF",
        
        // Dialogs
        choosePromotion: "昇格先を選択",
        checkmate: "チェックメイト！",
        stalemate: "ステイルメイト！",
        draw: "引き分け！",
        whiteWins: "白の勝利",
        blackWins: "黒の勝利",
        drawByStalemate: "ステイルメイトで引き分け",
        fiftyMoveRule: "50手ルール",
        playAgain: "もう一度プレイ",
        
        // Loading
        loading: "読み込み中...",
        loadingAI: "AI読み込み中...",
        
        // Game Log
        gameLog: "ゲームログ",
        reviewGame: "振り返り",
        gameOver: "ゲーム終了"
    }
};

// =========================================================
// LANG CLASS
// =========================================================

class Lang {
    constructor(defaultLang = 'en') {
        // Detect browser language or use default
        const browserLang = navigator.language.slice(0, 2);
        this.currentLang = TRANSLATIONS[browserLang] ? browserLang : defaultLang;
        this.listeners = [];
    }
    
    /**
     * Get translation for a key
     * @param {string} key - Translation key
     * @returns {string} Translated text
     */
    t(key) {
        const translation = TRANSLATIONS[this.currentLang]?.[key];
        if (!translation) {
            console.warn(`Translation missing: ${key} (${this.currentLang})`);
            return TRANSLATIONS['en']?.[key] || key;
        }
        return translation;
    }
    
    /**
     * Get current language code
     * @returns {string} Language code (e.g., 'en', 'ja')
     */
    getLanguage() {
        return this.currentLang;
    }
    
    /**
     * Get list of available languages
     * @returns {Array} Array of {code, name} objects
     */
    getAvailableLanguages() {
        return [
            { code: 'en', name: 'English', flag: '🇺🇸' },
            { code: 'ja', name: '日本語', flag: '🇯🇵' }
        ];
    }
    
    /**
     * Set language
     * @param {string} langCode - Language code
     */
    setLanguage(langCode) {
        if (!TRANSLATIONS[langCode]) {
            console.warn(`Language not supported: ${langCode}`);
            return;
        }
        this.currentLang = langCode;
        this._notifyListeners();
        this._savePreference(langCode);
    }
    
    /**
     * Toggle between available languages
     */
    toggleLanguage() {
        const langs = Object.keys(TRANSLATIONS);
        const currentIndex = langs.indexOf(this.currentLang);
        const nextIndex = (currentIndex + 1) % langs.length;
        this.setLanguage(langs[nextIndex]);
    }
    
    /**
     * Register a callback for language changes
     * @param {Function} callback - Function to call when language changes
     */
    onLanguageChange(callback) {
        this.listeners.push(callback);
    }
    
    /**
     * Remove a language change listener
     * @param {Function} callback - Function to remove
     */
    offLanguageChange(callback) {
        this.listeners = this.listeners.filter(l => l !== callback);
    }
    
    /**
     * Notify all listeners of language change
     */
    _notifyListeners() {
        this.listeners.forEach(callback => callback(this.currentLang));
    }
    
    /**
     * Save language preference to localStorage
     */
    _savePreference(langCode) {
        try {
            localStorage.setItem('chess3d-lang', langCode);
        } catch (e) {
            // localStorage not available
        }
    }
    
    /**
     * Load language preference from localStorage
     */
    loadPreference() {
        try {
            const saved = localStorage.getItem('chess3d-lang');
            if (saved && TRANSLATIONS[saved]) {
                this.currentLang = saved;
            }
        } catch (e) {
            // localStorage not available
        }
    }
    
    /**
     * Update all elements with data-i18n attribute
     * Call this after language change to update static HTML elements
     */
    updateDOM() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = this.t(key);
        });
        
        // Also update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = this.t(key);
        });
        
        // Also update title attributes
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            el.title = this.t(key);
        });
    }
}

// =========================================================
// EXPORT (Global or Module)
// =========================================================

// Make available globally
window.Lang = Lang;
window.TRANSLATIONS = TRANSLATIONS;
