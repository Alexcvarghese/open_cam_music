/**
 * AirChord Studio - Hand Gesture Recognition & Complete Chromatic Chord Engine
 * Contains all 12 chromatic root chords (C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab, A, A#/Bb, B)
 * covering Major, Minor, 7th, Maj7, Min7, Sus4, and Diminished qualities.
 */

const AVAILABLE_CHORDS = {
    // Special
    'mute': { name: 'Rest / Silence', notes: [], category: 'Special', root: 'Special' },

    // ==========================================
    // 🌟 ALL 12 MAJOR TRIADS
    // ==========================================
    'c_maj':   { name: 'C Major', notes: ['C4', 'E4', 'G4'], category: 'Major Triads', root: 'C' },
    'cs_maj':  { name: 'C# / Db Major', notes: ['C#4', 'F4', 'G#4'], category: 'Major Triads', root: 'C#/Db' },
    'd_maj':   { name: 'D Major', notes: ['D4', 'F#4', 'A4'], category: 'Major Triads', root: 'D' },
    'ds_maj':  { name: 'D# / Eb Major', notes: ['Eb4', 'G4', 'Bb4'], category: 'Major Triads', root: 'D#/Eb' },
    'e_maj':   { name: 'E Major', notes: ['E4', 'G#4', 'B4'], category: 'Major Triads', root: 'E' },
    'f_maj':   { name: 'F Major', notes: ['F4', 'A4', 'C5'], category: 'Major Triads', root: 'F' },
    'fs_maj':  { name: 'F# / Gb Major', notes: ['F#4', 'A#4', 'C#5'], category: 'Major Triads', root: 'F#/Gb' },
    'g_maj':   { name: 'G Major', notes: ['G4', 'B4', 'D5'], category: 'Major Triads', root: 'G' },
    'gs_maj':  { name: 'G# / Ab Major', notes: ['Ab4', 'C5', 'Eb5'], category: 'Major Triads', root: 'G#/Ab' },
    'a_maj':   { name: 'A Major', notes: ['A4', 'C#5', 'E5'], category: 'Major Triads', root: 'A' },
    'as_maj':  { name: 'A# / Bb Major', notes: ['Bb4', 'D5', 'F5'], category: 'Major Triads', root: 'A#/Bb' },
    'b_maj':   { name: 'B Major', notes: ['B3', 'D#4', 'F#4'], category: 'Major Triads', root: 'B' },

    // ==========================================
    // 🌙 ALL 12 MINOR TRIADS
    // ==========================================
    'c_min':   { name: 'C Minor', notes: ['C4', 'Eb4', 'G4'], category: 'Minor Triads', root: 'C' },
    'cs_min':  { name: 'C# / Db Minor', notes: ['C#4', 'E4', 'G#4'], category: 'Minor Triads', root: 'C#/Db' },
    'd_min':   { name: 'D Minor', notes: ['D4', 'F4', 'A4'], category: 'Minor Triads', root: 'D' },
    'ds_min':  { name: 'D# / Eb Minor', notes: ['Eb4', 'Gb4', 'Bb4'], category: 'Minor Triads', root: 'D#/Eb' },
    'e_min':   { name: 'E Minor', notes: ['E4', 'G4', 'B4'], category: 'Minor Triads', root: 'E' },
    'f_min':   { name: 'F Minor', notes: ['F4', 'Ab4', 'C5'], category: 'Minor Triads', root: 'F' },
    'fs_min':  { name: 'F# / Gb Minor', notes: ['F#4', 'A4', 'C#5'], category: 'Minor Triads', root: 'F#/Gb' },
    'g_min':   { name: 'G Minor', notes: ['G4', 'Bb4', 'D5'], category: 'Minor Triads', root: 'G' },
    'gs_min':  { name: 'G# / Ab Minor', notes: ['Ab4', 'B4', 'Eb5'], category: 'Minor Triads', root: 'G#/Ab' },
    'a_min':   { name: 'A Minor', notes: ['A4', 'C5', 'E5'], category: 'Minor Triads', root: 'A' },
    'as_min':  { name: 'A# / Bb Minor', notes: ['Bb4', 'Db5', 'F5'], category: 'Minor Triads', root: 'A#/Bb' },
    'b_min':   { name: 'B Minor', notes: ['B3', 'D4', 'F#4'], category: 'Minor Triads', root: 'B' },

    // ==========================================
    // ⚡ ALL 12 DOMINANT 7TH CHORDS
    // ==========================================
    'c_dom7':  { name: 'C7 (Dominant)', notes: ['C4', 'E4', 'G4', 'Bb4'], category: 'Dominant 7th', root: 'C' },
    'cs_dom7': { name: 'C#7 / Db7', notes: ['C#4', 'F4', 'G#4', 'B4'], category: 'Dominant 7th', root: 'C#/Db' },
    'd_dom7':  { name: 'D7 (Dominant)', notes: ['D4', 'F#4', 'A4', 'C5'], category: 'Dominant 7th', root: 'D' },
    'ds_dom7': { name: 'D#7 / Eb7', notes: ['Eb4', 'G4', 'Bb4', 'Db5'], category: 'Dominant 7th', root: 'D#/Eb' },
    'e_dom7':  { name: 'E7 (Dominant)', notes: ['E4', 'G#4', 'B4', 'D5'], category: 'Dominant 7th', root: 'E' },
    'f_dom7':  { name: 'F7 (Dominant)', notes: ['F4', 'A4', 'C5', 'Eb5'], category: 'Dominant 7th', root: 'F' },
    'fs_dom7': { name: 'F#7 / Gb7', notes: ['F#4', 'A#4', 'C#5', 'E5'], category: 'Dominant 7th', root: 'F#/Gb' },
    'g_dom7':  { name: 'G7 (Dominant)', notes: ['G4', 'B4', 'D5', 'F5'], category: 'Dominant 7th', root: 'G' },
    'gs_dom7': { name: 'G#7 / Ab7', notes: ['Ab4', 'C5', 'Eb5', 'Gb5'], category: 'Dominant 7th', root: 'G#/Ab' },
    'a_dom7':  { name: 'A7 (Dominant)', notes: ['A4', 'C#5', 'E5', 'G5'], category: 'Dominant 7th', root: 'A' },
    'as_dom7': { name: 'A#7 / Bb7', notes: ['Bb4', 'D5', 'F5', 'Ab5'], category: 'Dominant 7th', root: 'A#/Bb' },
    'b_dom7':  { name: 'B7 (Dominant)', notes: ['B3', 'D#4', 'F#4', 'A4'], category: 'Dominant 7th', root: 'B' },

    // ==========================================
    // 💎 ALL 12 MAJOR 7TH CHORDS
    // ==========================================
    'c_maj7':  { name: 'C Maj7', notes: ['C4', 'E4', 'G4', 'B4'], category: 'Major 7th', root: 'C' },
    'cs_maj7': { name: 'C# Maj7 / Db Maj7', notes: ['C#4', 'F4', 'G#4', 'C5'], category: 'Major 7th', root: 'C#/Db' },
    'd_maj7':  { name: 'D Maj7', notes: ['D4', 'F#4', 'A4', 'C#5'], category: 'Major 7th', root: 'D' },
    'ds_maj7': { name: 'D# Maj7 / Eb Maj7', notes: ['Eb4', 'G4', 'Bb4', 'D5'], category: 'Major 7th', root: 'D#/Eb' },
    'e_maj7':  { name: 'E Maj7', notes: ['E4', 'G#4', 'B4', 'D#5'], category: 'Major 7th', root: 'E' },
    'f_maj7':  { name: 'F Maj7', notes: ['F4', 'A4', 'C5', 'E5'], category: 'Major 7th', root: 'F' },
    'fs_maj7': { name: 'F# Maj7 / Gb Maj7', notes: ['F#4', 'A#4', 'C#5', 'F5'], category: 'Major 7th', root: 'F#/Gb' },
    'g_maj7':  { name: 'G Maj7', notes: ['G4', 'B4', 'D5', 'F#5'], category: 'Major 7th', root: 'G' },
    'gs_maj7': { name: 'G# Maj7 / Ab Maj7', notes: ['Ab4', 'C5', 'Eb5', 'G5'], category: 'Major 7th', root: 'G#/Ab' },
    'a_maj7':  { name: 'A Maj7', notes: ['A4', 'C#5', 'E5', 'G#5'], category: 'Major 7th', root: 'A' },
    'as_maj7': { name: 'A# Maj7 / Bb Maj7', notes: ['Bb4', 'D5', 'F5', 'A5'], category: 'Major 7th', root: 'A#/Bb' },
    'b_maj7':  { name: 'B Maj7', notes: ['B3', 'D#4', 'F#4', 'A#4'], category: 'Major 7th', root: 'B' },

    // ==========================================
    // 🔮 ALL 12 MINOR 7TH CHORDS
    // ==========================================
    'c_min7':  { name: 'Cm7', notes: ['C4', 'Eb4', 'G4', 'Bb4'], category: 'Minor 7th', root: 'C' },
    'cs_min7': { name: 'C#m7 / Dbm7', notes: ['C#4', 'E4', 'G#4', 'B4'], category: 'Minor 7th', root: 'C#/Db' },
    'd_min7':  { name: 'Dm7', notes: ['D4', 'F4', 'A4', 'C5'], category: 'Minor 7th', root: 'D' },
    'ds_min7': { name: 'D#m7 / Ebm7', notes: ['Eb4', 'Gb4', 'Bb4', 'Db5'], category: 'Minor 7th', root: 'D#/Eb' },
    'e_min7':  { name: 'Em7', notes: ['E4', 'G4', 'B4', 'D5'], category: 'Minor 7th', root: 'E' },
    'f_min7':  { name: 'Fm7', notes: ['F4', 'Ab4', 'C5', 'Eb5'], category: 'Minor 7th', root: 'F' },
    'fs_min7': { name: 'F#m7 / Gbm7', notes: ['F#4', 'A4', 'C#5', 'E5'], category: 'Minor 7th', root: 'F#/Gb' },
    'g_min7':  { name: 'Gm7', notes: ['G4', 'Bb4', 'D5', 'F5'], category: 'Minor 7th', root: 'G' },
    'gs_min7': { name: 'G#m7 / Abm7', notes: ['Ab4', 'B4', 'Eb5', 'Gb5'], category: 'Minor 7th', root: 'G#/Ab' },
    'a_min7':  { name: 'Am7', notes: ['A4', 'C5', 'E5', 'G5'], category: 'Minor 7th', root: 'A' },
    'as_min7': { name: 'A#m7 / Bbm7', notes: ['Bb4', 'Db5', 'F5', 'Ab5'], category: 'Minor 7th', root: 'A#/Bb' },
    'b_min7':  { name: 'Bm7', notes: ['B3', 'D4', 'F#4', 'A4'], category: 'Minor 7th', root: 'B' },

    // ==========================================
    // 🌀 SUSPENDED & DIMINISHED CHORDS
    // ==========================================
    'c_sus4':  { name: 'Csus4', notes: ['C4', 'F4', 'G4'], category: 'Suspended (Sus4)', root: 'C' },
    'cs_sus4': { name: 'C#sus4 / Dbsus4', notes: ['C#4', 'F#4', 'G#4'], category: 'Suspended (Sus4)', root: 'C#/Db' },
    'd_sus4':  { name: 'Dsus4', notes: ['D4', 'G4', 'A4'], category: 'Suspended (Sus4)', root: 'D' },
    'ds_sus4': { name: 'D#sus4 / Ebsus4', notes: ['Eb4', 'Ab4', 'Bb4'], category: 'Suspended (Sus4)', root: 'D#/Eb' },
    'e_sus4':  { name: 'Esus4', notes: ['E4', 'A4', 'B4'], category: 'Suspended (Sus4)', root: 'E' },
    'f_sus4':  { name: 'Fsus4', notes: ['F4', 'Bb4', 'C5'], category: 'Suspended (Sus4)', root: 'F' },
    'fs_sus4': { name: 'F#sus4 / Gbsus4', notes: ['F#4', 'B4', 'C#5'], category: 'Suspended (Sus4)', root: 'F#/Gb' },
    'g_sus4':  { name: 'Gsus4', notes: ['G4', 'C5', 'D5'], category: 'Suspended (Sus4)', root: 'G' },
    'gs_sus4': { name: 'G#sus4 / Absus4', notes: ['Ab4', 'Db5', 'Eb5'], category: 'Suspended (Sus4)', root: 'G#/Ab' },
    'a_sus4':  { name: 'Asus4', notes: ['A4', 'D5', 'E5'], category: 'Suspended (Sus4)', root: 'A' },
    'as_sus4': { name: 'A#sus4 / Bbsus4', notes: ['Bb4', 'Eb5', 'F5'], category: 'Suspended (Sus4)', root: 'A#/Bb' },
    'b_sus4':  { name: 'Bsus4', notes: ['B3', 'E4', 'F#4'], category: 'Suspended (Sus4)', root: 'B' },

    'c_dim':   { name: 'C Diminished', notes: ['C4', 'Eb4', 'Gb4'], category: 'Diminished', root: 'C' },
    'cs_dim':  { name: 'C# / Db Diminished', notes: ['C#4', 'E4', 'G4'], category: 'Diminished', root: 'C#/Db' },
    'd_dim':   { name: 'D Diminished', notes: ['D4', 'F4', 'Ab4'], category: 'Diminished', root: 'D' },
    'ds_dim':  { name: 'D# / Eb Diminished', notes: ['Eb4', 'Gb4', 'A4'], category: 'Diminished', root: 'D#/Eb' },
    'e_dim':   { name: 'E Diminished', notes: ['E4', 'G4', 'Bb4'], category: 'Diminished', root: 'E' },
    'f_dim':   { name: 'F Diminished', notes: ['F4', 'Ab4', 'B4'], category: 'Diminished', root: 'F' },
    'fs_dim':  { name: 'F# / Gb Diminished', notes: ['F#4', 'A4', 'C5'], category: 'Diminished', root: 'F#/Gb' },
    'g_dim':   { name: 'G Diminished', notes: ['G4', 'Bb4', 'Db5'], category: 'Diminished', root: 'G' },
    'gs_dim':  { name: 'G# / Ab Diminished', notes: ['Ab4', 'B4', 'D5'], category: 'Diminished', root: 'G#/Ab' },
    'a_dim':   { name: 'A Diminished', notes: ['A4', 'C5', 'Eb5'], category: 'Diminished', root: 'A' },
    'as_dim':  { name: 'A# / Bb Diminished', notes: ['Bb4', 'Db5', 'E5'], category: 'Diminished', root: 'A#/Bb' },
    'b_dim':   { name: 'B Diminished', notes: ['B3', 'D4', 'F4'], category: 'Diminished', root: 'B' }
};

class GestureRecognizer {
    constructor() {
        // Base 10+ Gesture combinations
        this.baseGestures = [
            {
                id: 'fist',
                defaultChord: 'mute',
                title: 'Fist (0 fingers)',
                icon: '✊',
                fingerDesc: 'All fingers closed',
                condition: (f, p) => !f.thumb && !f.index && !f.middle && !f.ring && !f.pinky
            },
            {
                id: 'thumb_only',
                defaultChord: 'c_maj',
                title: 'Thumb Only',
                icon: '👍',
                fingerDesc: 'Thumb extended only',
                condition: (f, p) => f.thumb && !f.index && !f.middle && !f.ring && !f.pinky
            },
            {
                id: 'index_only',
                defaultChord: 'd_min',
                title: 'Index Finger Only',
                icon: '☝️',
                fingerDesc: 'Index extended only',
                condition: (f, p) => !f.thumb && f.index && !f.middle && !f.ring && !f.pinky
            },
            {
                id: 'peace',
                defaultChord: 'e_min',
                title: 'Peace Sign (V)',
                icon: '✌️',
                fingerDesc: 'Index + Middle fingers',
                condition: (f, p) => !f.thumb && f.index && f.middle && !f.ring && !f.pinky
            },
            {
                id: 'gun_l',
                defaultChord: 'g_dom7',
                title: 'L-Shape / Gun',
                icon: '👆',
                fingerDesc: 'Thumb + Index fingers',
                condition: (f, p) => f.thumb && f.index && !f.middle && !f.ring && !f.pinky
            },
            {
                id: 'shaka',
                defaultChord: 'b_dim',
                title: 'Shaka / Hang Loose',
                icon: '🤙',
                fingerDesc: 'Thumb + Pinky fingers',
                condition: (f, p) => f.thumb && !f.index && !f.middle && !f.ring && f.pinky
            },
            {
                id: 'pinch_ok',
                defaultChord: 'e_maj',
                title: 'OK / Pinch',
                icon: '👌',
                fingerDesc: 'Thumb & Index tips touching',
                condition: (f, p) => p.isPinching && f.middle && f.ring && f.pinky
            },
            {
                id: 'three_fingers',
                defaultChord: 'g_maj',
                title: 'Three Fingers',
                icon: '🖖',
                fingerDesc: 'Index + Middle + Ring',
                condition: (f, p) => !f.thumb && f.index && f.middle && f.ring && !f.pinky
            },
            {
                id: 'rock_horns',
                defaultChord: 'f_maj7',
                title: 'Rock / Horns',
                icon: '🤟',
                fingerDesc: 'Thumb + Index + Pinky',
                condition: (f, p) => f.thumb && f.index && !f.middle && !f.ring && f.pinky
            },
            {
                id: 'four_fingers',
                defaultChord: 'a_min',
                title: 'Four Fingers',
                icon: '🖐️',
                fingerDesc: 'Index + Middle + Ring + Pinky',
                condition: (f, p) => !f.thumb && f.index && f.middle && f.ring && f.pinky
            },
            {
                id: 'open_palm',
                defaultChord: 'c_maj7',
                title: 'Open Palm',
                icon: '✋',
                fingerDesc: 'All 5 fingers extended',
                condition: (f, p) => f.thumb && f.index && f.middle && f.ring && f.pinky
            }
        ];

        // Active mappings initialized with defaults or saved settings
        this.chordMappings = [];
        this.loadMappings();

        // Smoothing buffer to prevent gesture flickering
        this.historyBuffer = [];
        this.bufferSize = 4;
        this.activeGesture = null;
    }

    /**
     * Loads custom chord mappings from localStorage or defaults
     */
    loadMappings() {
        let saved = {};
        try {
            const raw = localStorage.getItem('airchord_user_mappings');
            if (raw) saved = JSON.parse(raw);
        } catch (e) {
            console.warn("Could not load custom mappings from localStorage:", e);
        }

        this.chordMappings = this.baseGestures.map(bg => {
            const chordKey = saved[bg.id] || bg.defaultChord;
            const chordData = AVAILABLE_CHORDS[chordKey] || AVAILABLE_CHORDS[bg.defaultChord];
            return {
                id: bg.id,
                title: bg.title,
                icon: bg.icon,
                fingerDesc: bg.fingerDesc,
                chordKey: chordKey,
                name: chordData.name,
                notes: [...chordData.notes],
                description: `${bg.title} (${bg.fingerDesc})`,
                condition: bg.condition
            };
        });
    }

    /**
     * Assigns a new chord to a gesture and persists it
     */
    setGestureChord(gestureId, chordKey) {
        if (!AVAILABLE_CHORDS[chordKey]) return;
        const target = this.chordMappings.find(m => m.id === gestureId);
        if (!target) return;

        const chordData = AVAILABLE_CHORDS[chordKey];
        target.chordKey = chordKey;
        target.name = chordData.name;
        target.notes = [...chordData.notes];

        try {
            const saved = {};
            this.chordMappings.forEach(m => {
                saved[m.id] = m.chordKey;
            });
            localStorage.setItem('airchord_user_mappings', JSON.stringify(saved));
        } catch (e) {
            console.warn("Failed to persist mappings:", e);
        }
    }

    /**
     * Resets all gesture chord mappings to default
     */
    resetDefaults() {
        try {
            localStorage.removeItem('airchord_user_mappings');
        } catch (e) {}
        this.loadMappings();
    }

    /**
     * Loads a themed chord preset progression (including chromatic roots)
     */
    applyProgressionPreset(presetName) {
        const presets = {
            'pop_progression': {
                'thumb_only': 'c_maj',
                'index_only': 'g_maj',
                'peace': 'a_min',
                'three_fingers': 'f_maj',
                'four_fingers': 'd_min',
                'open_palm': 'c_maj7',
                'fist': 'mute'
            },
            'jazz_chromatic': {
                'thumb_only': 'cs_min7',
                'index_only': 'fs_dom7',
                'peace': 'b_maj7',
                'three_fingers': 'e_maj7',
                'four_fingers': 'as_dom7',
                'open_palm': 'ds_maj7',
                'shaka': 'gs_dim',
                'fist': 'mute'
            },
            'chromatic_neo_soul': {
                'thumb_only': 'ds_maj7',   // Eb Maj7
                'index_only': 'as_min7',   // Bb Min7
                'peace': 'gs_maj7',       // Ab Maj7
                'three_fingers': 'cs_maj7', // Db Maj7
                'four_fingers': 'fs_min7', // F#m7
                'open_palm': 'b_dom7',     // B7
                'shaka': 'as_dim',        // Bb dim
                'fist': 'mute'
            },
            'ambient_minor': {
                'thumb_only': 'a_min',
                'index_only': 'e_min',
                'peace': 'f_maj',
                'three_fingers': 'd_min',
                'four_fingers': 'g_sus4',
                'open_palm': 'c_sus4',
                'fist': 'mute'
            }
        };

        const chosen = presets[presetName];
        if (!chosen) return;

        Object.keys(chosen).forEach(gestureId => {
            this.setGestureChord(gestureId, chosen[gestureId]);
        });
    }

    /**
     * Calculates Euclidean distance between two 3D/2D points
     */
    dist(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dz = (p1.z || 0) - (p2.z || 0);
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    /**
     * Analyzes 21 MediaPipe hand landmarks and determines finger extension states
     */
    processLandmarks(landmarks) {
        if (!landmarks || landmarks.length < 21) {
            this.historyBuffer = [];
            this.activeGesture = null;
            return null;
        }

        const wrist = landmarks[0];

        const isExtended = (tipIdx, pipIdx, mcpIdx) => {
            const tipDist = this.dist(landmarks[tipIdx], wrist);
            const pipDist = this.dist(landmarks[pipIdx], wrist);
            const mcpDist = this.dist(landmarks[mcpIdx], wrist);
            return tipDist > pipDist * 1.15 && tipDist > mcpDist * 1.35;
        };

        const indexExtended = isExtended(8, 6, 5);
        const middleExtended = isExtended(12, 10, 9);
        const ringExtended = isExtended(16, 14, 13);
        const pinkyExtended = isExtended(20, 18, 17);

        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const indexMCP = landmarks[5];
        const pinkyMCP = landmarks[17];
        const thumbToPinkyMCP = this.dist(thumbTip, pinkyMCP);
        const thumbIPToPinkyMCP = this.dist(thumbIP, pinkyMCP);
        const thumbExtended = thumbToPinkyMCP > thumbIPToPinkyMCP * 1.15 && this.dist(thumbTip, indexMCP) > 0.08;

        const pinchDistance = this.dist(thumbTip, landmarks[8]);
        const isPinching = pinchDistance < 0.055;

        const fingerStates = {
            thumb: thumbExtended,
            index: indexExtended,
            middle: middleExtended,
            ring: ringExtended,
            pinky: pinkyExtended
        };

        const extraParams = {
            isPinching: isPinching,
            pinchDistance: pinchDistance
        };

        let matched = this.chordMappings.find(mapping => mapping.condition(fingerStates, extraParams));
        
        if (!matched) {
            const extendedCount = [fingerStates.thumb, fingerStates.index, fingerStates.middle, fingerStates.ring, fingerStates.pinky].filter(Boolean).length;
            if (extendedCount === 0) matched = this.chordMappings.find(m => m.id === 'fist');
            else if (extendedCount === 1) matched = this.chordMappings.find(m => m.id === (fingerStates.thumb ? 'thumb_only' : 'index_only'));
            else if (extendedCount === 2) matched = this.chordMappings.find(m => m.id === 'peace');
            else if (extendedCount === 3) matched = this.chordMappings.find(m => m.id === 'three_fingers');
            else if (extendedCount === 4) matched = this.chordMappings.find(m => m.id === 'four_fingers');
            else if (extendedCount === 5) matched = this.chordMappings.find(m => m.id === 'open_palm');
        }

        const rawGestureId = matched ? matched.id : 'unknown';

        this.historyBuffer.push(rawGestureId);
        if (this.historyBuffer.length > this.bufferSize) {
            this.historyBuffer.shift();
        }

        const counts = {};
        let mostFrequent = rawGestureId;
        let maxCount = 0;
        this.historyBuffer.forEach(id => {
            counts[id] = (counts[id] || 0) + 1;
            if (counts[id] > maxCount) {
                maxCount = counts[id];
                mostFrequent = id;
            }
        });

        if (maxCount >= Math.ceil(this.bufferSize * 0.65)) {
            this.activeGesture = this.chordMappings.find(m => m.id === mostFrequent) || matched;
        }

        const handCenterX = (wrist.x + landmarks[5].x + landmarks[17].x) / 3;
        const handCenterY = (wrist.y + landmarks[5].y + landmarks[17].y) / 3;

        return {
            fingerStates: fingerStates,
            gesture: this.activeGesture || matched,
            confidence: Math.round((maxCount / this.historyBuffer.length) * 100),
            handCenter: { x: handCenterX, y: handCenterY },
            isPinching: isPinching,
            pinchDistance: pinchDistance
        };
    }
}

window.GestureRecognizer = GestureRecognizer;
window.AVAILABLE_CHORDS = AVAILABLE_CHORDS;
