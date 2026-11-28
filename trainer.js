/**
 * AirChord Studio - Songbook & Chord Progression Trainer (Gamified Mode)
 * Interactive rhythm-game style chord trainer with popular song charts,
 * beat-synced chord highway, timing accuracy detection, combo streaks, and scoring.
 */

const SONGBOOK_CATALOG = [
    {
        id: 'pop_anthem',
        title: "Pop 4-Chord Anthem",
        artist: "Journey / Pop Standard",
        difficulty: "Easy",
        timeSignature: "4/4",
        recommendedBpm: 110,
        // Each entry: chordName, beatsDuration
        chords: [
            { chord: "C Major", beats: 4, icon: "👍" },
            { chord: "G Major", beats: 4, icon: "🖖" },
            { chord: "A Minor", beats: 4, icon: "🖐️" },
            { chord: "F Major", beats: 4, icon: "🤟" }
        ],
        repeatCount: 4
    },
    {
        id: 'someone_like_you',
        title: "Someone Like You",
        artist: "Adele",
        difficulty: "Medium",
        timeSignature: "4/4",
        recommendedBpm: 90,
        chords: [
            { chord: "A Major", beats: 4, icon: "👍" },
            { chord: "E Major", beats: 4, icon: "👌" },
            { chord: "F# / Gb Minor", beats: 4, icon: "🤟" },
            { chord: "D Major", beats: 4, icon: "☝️" }
        ],
        repeatCount: 4
    },
    {
        id: 'canon_in_d',
        title: "Canon in D",
        artist: "Pachelbel",
        difficulty: "Advanced",
        timeSignature: "4/4",
        recommendedBpm: 85,
        chords: [
            { chord: "D Major", beats: 4, icon: "☝️" },
            { chord: "A Major", beats: 4, icon: "👍" },
            { chord: "B Minor", beats: 4, icon: "🤙" },
            { chord: "F# / Gb Minor", beats: 4, icon: "🤟" },
            { chord: "G Major", beats: 4, icon: "🖖" },
            { chord: "D Major", beats: 4, icon: "☝️" },
            { chord: "G Major", beats: 4, icon: "🖖" },
            { chord: "A Major", beats: 4, icon: "👍" }
        ],
        repeatCount: 2
    },
    {
        id: 'jazz_251',
        title: "Autumn Leaves (2-5-1 Turnaround)",
        artist: "Jazz Standard",
        difficulty: "Pro",
        timeSignature: "4/4",
        recommendedBpm: 105,
        chords: [
            { chord: "Dm7", beats: 4, icon: "☝️" },
            { chord: "G7 (Dominant)", beats: 4, icon: "👆" },
            { chord: "C Maj7", beats: 4, icon: "✋" },
            { chord: "F Maj7", beats: 4, icon: "🤟" }
        ],
        repeatCount: 4
    },
    {
        id: 'lofi_midnight',
        title: "Lo-Fi Midnight Chill",
        artist: "Chillhop",
        difficulty: "Medium",
        timeSignature: "4/4",
        recommendedBpm: 80,
        chords: [
            { chord: "C Maj7", beats: 4, icon: "✋" },
            { chord: "Am7", beats: 4, icon: "🖐️" },
            { chord: "Dm7", beats: 4, icon: "☝️" },
            { chord: "G7 (Dominant)", beats: 4, icon: "👆" }
        ],
        repeatCount: 4
    }
];

class SongbookTrainer {
    constructor(rhythmEngine) {
        this.rhythm = rhythmEngine;
        this.catalog = SONGBOOK_CATALOG;
        this.currentSong = this.catalog[0];

        // Game Play State
        this.isActive = false;
        this.currentChordIndex = 0;
        this.expandedTimeline = []; // Array of beat-by-beat chord targets
        this.currentBeat = 0;
        this.totalBeats = 0;

        // Scoring & Performance Telemetry
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hits = { perfect: 0, good: 0, miss: 0 };
        this.accuracy = 100;
        this.lastRating = null;

        // UI Callbacks
        this.onTrainerTick = null;  // (beat, targetChord, nextChord, progress) => {}
        this.onHitResult = null;    // (rating, score, combo, streakMsg) => {}
        this.onSongCompleted = null;// (stats) => {}

        this.buildSongTimeline();
    }

    /**
     * Expands song into a beat-by-beat timeline
     */
    buildSongTimeline() {
        this.expandedTimeline = [];
        const song = this.currentSong;

        for (let r = 0; r < song.repeatCount; r++) {
            song.chords.forEach((c, idx) => {
                const nextChordObj = song.chords[(idx + 1) % song.chords.length];
                for (let b = 0; b < c.beats; b++) {
                    this.expandedTimeline.push({
                        chord: c.chord,
                        icon: c.icon,
                        isDownbeat: (b === 0),
                        beatInChord: b,
                        totalBeatsInChord: c.beats,
                        nextChord: nextChordObj.chord,
                        nextIcon: nextChordObj.icon
                    });
                }
            });
        }

        this.totalBeats = this.expandedTimeline.length;
        this.currentBeat = 0;
    }

    /**
     * Selects a song from catalog
     */
    selectSong(songId) {
        const found = this.catalog.find(s => s.id === songId);
        if (!found) return;
        this.currentSong = found;
        this.stop();
        this.buildSongTimeline();
    }

    /**
     * Starts the trainer game
     */
    start() {
        this.buildSongTimeline();
        this.isActive = true;
        this.currentBeat = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hits = { perfect: 0, good: 0, miss: 0 };
        this.accuracy = 100;

        // Set tempo and time signature to match song
        this.rhythm.setBpm(this.currentSong.recommendedBpm);
        this.rhythm.setTimeSignature(this.currentSong.timeSignature);

        if (!this.rhythm.isPlaying) {
            this.rhythm.start();
        }
    }

    /**
     * Stops the trainer
     */
    stop() {
        this.isActive = false;
        this.currentBeat = 0;
    }

    /**
     * Called on each sequencer downbeat/beat to evaluate chord match
     */
    processBeat(stepIndex, currentHandChord) {
        if (!this.isActive || this.expandedTimeline.length === 0) return;

        // Process only on quarter-note downbeats
        const target = this.expandedTimeline[this.currentBeat];
        if (!target) {
            this.finishSong();
            return;
        }

        if (target.isDownbeat) {
            this.evaluateAccuracy(target.chord, currentHandChord);
        }

        // Fire UI tick
        if (this.onTrainerTick) {
            const progress = (this.currentBeat / this.totalBeats) * 100;
            this.onTrainerTick(this.currentBeat, target, target.nextChord, progress);
        }

        this.currentBeat++;
        if (this.currentBeat >= this.totalBeats) {
            this.finishSong();
        }
    }

    /**
     * Compares player's active chord with the target chord
     */
    evaluateAccuracy(targetChord, playerChord) {
        const isMatch = (playerChord && playerChord.trim().toLowerCase() === targetChord.trim().toLowerCase());

        let rating = 'MISS';
        let points = 0;

        if (isMatch) {
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;

            // Multiplier based on combo streak
            let multiplier = 1;
            if (this.combo >= 12) multiplier = 4;
            else if (this.combo >= 8) multiplier = 3;
            else if (this.combo >= 4) multiplier = 2;

            rating = 'PERFECT';
            points = 100 * multiplier;
            this.hits.perfect++;
        } else {
            this.combo = 0;
            rating = 'MISS';
            points = 0;
            this.hits.miss++;
        }

        this.score += points;
        this.lastRating = rating;

        const totalEvaluated = this.hits.perfect + this.hits.good + this.hits.miss;
        this.accuracy = Math.round((this.hits.perfect / totalEvaluated) * 100);

        if (this.onHitResult) {
            this.onHitResult(rating, this.score, this.combo, points);
        }
    }

    /**
     * Finishes song and triggers completion summary
     */
    finishSong() {
        this.isActive = false;
        if (this.onSongCompleted) {
            this.onSongCompleted({
                songTitle: this.currentSong.title,
                score: this.score,
                accuracy: this.accuracy,
                maxCombo: this.maxCombo,
                perfectHits: this.hits.perfect,
                misses: this.hits.miss
            });
        }
    }
}

window.SongbookTrainer = SongbookTrainer;
window.SONGBOOK_CATALOG = SONGBOOK_CATALOG;
