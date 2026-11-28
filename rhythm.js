/**
 * AirChord Studio - Rhythm Engine & Chord Looper
 * Features:
 * 1. Procedural Web Audio Drum Synthesizer (Kick, Snare, Closed Hat, Open Hat, Click)
 * 2. Poly-rhythmic Step Sequencer supporting 4/4, 3/4, 6/8, and 7/8 time signatures
 * 3. Real-time Tempo Control (50-220 BPM) with Tap Tempo
 * 4. Measure-quantized Chord Progression Looper
 */

class RhythmEngine {
    constructor(synth) {
        this.synth = synth;
        this.ctx = null;

        // Playback state
        this.isPlaying = false;
        this.bpm = 100;
        this.timeSignature = '4/4'; // '4/4', '3/4', '6/8', '7/8'
        this.drumKit = '808';       // '808', 'acoustic', 'synthwave', 'lofi'
        this.drumVolume = 0.75;
        this.metronomeEnabled = false;

        // Web Audio routing
        this.drumGain = null;

        // Step Sequencer state
        this.currentStep = 0;
        this.totalSteps = 16;
        this.stepTimer = null;
        this.nextNoteTime = 0;
        this.lookahead = 25.0; // milliseconds
        this.scheduleAheadTime = 0.1; // seconds

        // Drum Patterns Library for 4/4, 3/4, 6/8, 7/8
        // Steps array format: array of { kick, snare, hat, openHat, accent }
        this.patterns = this.initPatterns();

        // Tap tempo history
        this.tapTimes = [];

        // Chord Looper State
        this.looper = {
            state: 'idle', // 'idle', 'armed', 'recording', 'playing'
            loopBars: 2,   // 1, 2, or 4 bars
            events: [],    // Array of { timeOffset, chordName, notes }
            startTime: 0,
            loopDuration: 0,
            currentEventIndex: 0,
            looperVolume: 0.8
        };

        // Callbacks for UI updates
        this.onStepTick = null;       // (stepIndex, beatNumber, totalSteps) => {}
        this.onLooperStateChange = null; // (state, progressPercent) => {}
    }

    /**
     * Initializes drum audio node routing into synth master
     */
    initAudio() {
        if (!this.synth.isAudioReady) {
            this.synth.initAudio();
        }
        this.ctx = this.synth.ctx;

        if (!this.drumGain) {
            this.drumGain = this.ctx.createGain();
            this.drumGain.gain.setValueAtTime(this.drumVolume, this.ctx.currentTime);

            // Connect drums directly to master analyser & destination
            if (this.synth.analyser) {
                this.drumGain.connect(this.synth.analyser);
            } else {
                this.drumGain.connect(this.ctx.destination);
            }
        }
    }

    /**
     * Factory for Drum Patterns in 4/4, 3/4, 6/8, and 7/8
     */
    initPatterns() {
        return {
            // 4/4: 16 sixteenth-note steps (4 beats)
            '4/4': {
                steps: 16,
                beatDivision: 4,
                beatsPerBar: 4,
                stepDurationFactor: 0.25, // sixteenth note = 0.25 beat
                grid: [
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // Beat 1
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 1, h: 1, o: 0, accent: 1 }, // Beat 2 (Snare)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 1, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // Beat 3 (Kick)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 1, h: 0, o: 1, accent: 1 }, // Beat 4 (Snare + Open Hat)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 1, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 }
                ]
            },

            // 3/4: 12 sixteenth-note steps (3 beats - Waltz / 3-beat rhythm)
            '3/4': {
                steps: 12,
                beatDivision: 4,
                beatsPerBar: 3,
                stepDurationFactor: 0.25,
                grid: [
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // Beat 1 (Heavy Kick)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 1, h: 1, o: 0, accent: 1 }, // Beat 2 (Snare)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 1, h: 1, o: 0, accent: 1 }, // Beat 3 (Snare / Rim)
                    { k: 0, s: 0, h: 1, o: 0 },
                    { k: 0, s: 0, h: 0, o: 1 },
                    { k: 0, s: 0, h: 1, o: 0 }
                ]
            },

            // 6/8: 6 eighth-note steps (Compound duple: dotted-quarter pulse, 2 main beats)
            '6/8': {
                steps: 6,
                beatDivision: 1,
                beatsPerBar: 6,
                stepDurationFactor: 0.5, // eighth note = 0.5 beat
                grid: [
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // Pulse 1 (Heavy Beat 1)
                    { k: 0, s: 0, h: 1, o: 0 },            // Pulse 2
                    { k: 0, s: 0, h: 1, o: 0 },            // Pulse 3
                    { k: 0, s: 1, h: 1, o: 0, accent: 1 }, // Pulse 4 (Heavy Beat 2 Snare)
                    { k: 0, s: 0, h: 1, o: 0 },            // Pulse 5
                    { k: 1, s: 0, h: 0, o: 1 }             // Pulse 6 (Pickup Kick/Hat)
                ]
            },

            // 7/8: 7 eighth-note steps (Asymmetric complex meter: 2 + 2 + 3 pulse)
            '7/8': {
                steps: 7,
                beatDivision: 1,
                beatsPerBar: 7,
                stepDurationFactor: 0.5,
                grid: [
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // 1 (Kick)
                    { k: 0, s: 0, h: 1, o: 0 },            // 2
                    { k: 0, s: 1, h: 1, o: 0, accent: 1 }, // 3 (Snare)
                    { k: 0, s: 0, h: 1, o: 0 },            // 4
                    { k: 1, s: 0, h: 1, o: 0, accent: 1 }, // 5 (Kick accent for the 3-group)
                    { k: 0, s: 0, h: 1, o: 0 },            // 6
                    { k: 0, s: 1, h: 0, o: 1 }             // 7 (Snare / Open Hat resolution)
                ]
            }
        };
    }

    /**
     * Starts / Stops drum and sequencer playback
     */
    togglePlay() {
        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
        return this.isPlaying;
    }

    start() {
        this.initAudio();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        this.isPlaying = true;
        this.currentStep = 0;
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        this.scheduler();
    }

    stop() {
        this.isPlaying = false;
        if (this.stepTimer) {
            clearTimeout(this.stepTimer);
            this.stepTimer = null;
        }

        // If looper was playing, stop audio
        if (this.looper.state === 'playing') {
            this.synth.releaseChord(true);
        }
    }

    /**
     * Web Audio Lookahead Scheduler
     */
    scheduler() {
        if (!this.isPlaying) return;

        while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
            this.scheduleStep(this.currentStep, this.nextNoteTime);
            this.advanceStep();
        }

        this.stepTimer = setTimeout(() => this.scheduler(), this.lookahead);
    }

    /**
     * Advances to the next sequencer step according to time signature
     */
    advanceStep() {
        const pattern = this.patterns[this.timeSignature];
        const secondsPerBeat = 60.0 / this.bpm;
        // Step duration in seconds
        this.nextNoteTime += secondsPerBeat * pattern.stepDurationFactor;

        this.currentStep = (this.currentStep + 1) % pattern.steps;
    }

    /**
     * Schedules sounds for the current step
     */
    scheduleStep(stepIndex, time) {
        const pattern = this.patterns[this.timeSignature];
        const stepData = pattern.grid[stepIndex];
        if (!stepData) return;

        // 1. Play Drum Synthesizer Sounds
        if (stepData.k) this.playKick(time, stepData.accent);
        if (stepData.s) this.playSnare(time, stepData.accent);
        if (stepData.h) this.playClosedHat(time, stepData.accent);
        if (stepData.o) this.playOpenHat(time);

        // 2. Optional Metronome Click
        if (this.metronomeEnabled && stepData.accent) {
            this.playClick(time, stepIndex === 0);
        }

        // 3. Handle Looper Quantization & Playback
        this.handleLooperStep(stepIndex, time);

        // 4. Fire UI step notification synchronized to audio time
        const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
        setTimeout(() => {
            if (this.onStepTick) {
                this.onStepTick(stepIndex, pattern.steps, this.timeSignature);
            }
        }, delayMs);
    }

    // ==========================================
    // 🥁 PROCEDURAL WEB AUDIO DRUM SYNTHESIZERS
    // ==========================================

    /**
     * High-energy Punchy Kick Drum (808 style pitch-dropped oscillator)
     */
    playKick(time, isAccent = false) {
        if (!this.ctx || !this.drumGain) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const baseGain = isAccent ? 1.0 : 0.8;
        const startFreq = this.drumKit === '808' ? 160 : 130;
        const endFreq = this.drumKit === '808' ? 36 : 45;
        const decay = this.drumKit === '808' ? 0.35 : 0.22;

        osc.frequency.setValueAtTime(startFreq, time);
        osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.08);

        gain.gain.setValueAtTime(baseGain, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

        osc.connect(gain);
        gain.connect(this.drumGain);

        osc.start(time);
        osc.stop(time + decay);
    }

    /**
     * Snappy Snare Drum (Bandpassed noise burst + body tone)
     */
    playSnare(time, isAccent = false) {
        if (!this.ctx || !this.drumGain) return;

        // Tone Oscillator
        const toneOsc = this.ctx.createOscillator();
        const toneGain = this.ctx.createGain();
        toneOsc.frequency.setValueAtTime(185, time);
        toneGain.gain.setValueAtTime(isAccent ? 0.5 : 0.35, time);
        toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        toneOsc.connect(toneGain);
        toneGain.connect(this.drumGain);
        toneOsc.start(time);
        toneOsc.stop(time + 0.12);

        // Noise Burst
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1000, time);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(isAccent ? 0.7 : 0.5, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.drumGain);

        noise.start(time);
        noise.stop(time + 0.2);
    }

    /**
     * Crisp Closed Hi-Hat (High-passed synthesized metallic noise)
     */
    playClosedHat(time, isAccent = false) {
        if (!this.ctx || !this.drumGain) return;

        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(isAccent ? 0.45 : 0.25, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.drumGain);

        source.start(time);
        source.stop(time + 0.05);
    }

    /**
     * Sizzling Open Hi-Hat
     */
    playOpenHat(time) {
        if (!this.ctx || !this.drumGain) return;

        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(6500, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.drumGain);

        source.start(time);
        source.stop(time + 0.28);
    }

    /**
     * Metronome Woodblock Click
     */
    playClick(time, isDownbeat = false) {
        if (!this.ctx || !this.drumGain) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.setValueAtTime(isDownbeat ? 1400 : 900, time);
        gain.gain.setValueAtTime(0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

        osc.connect(gain);
        gain.connect(this.drumGain);

        osc.start(time);
        osc.stop(time + 0.04);
    }

    // ==========================================
    // 🔁 CHORD PROGRESSION LOOPER ENGINE
    // ==========================================

    /**
     * Arms the looper to begin recording on the next measure downbeat
     */
    armLooper(bars = 2) {
        this.looper.loopBars = bars;
        this.looper.state = 'armed';
        this.looper.events = [];
        if (this.onLooperStateChange) {
            this.onLooperStateChange('armed', 0);
        }
        if (!this.isPlaying) {
            this.start();
        }
    }

    /**
     * Clears recorded loop and resets looper to idle
     */
    clearLooper() {
        this.looper.state = 'idle';
        this.looper.events = [];
        if (this.onLooperStateChange) {
            this.onLooperStateChange('idle', 0);
        }
    }

    /**
     * Records a chord event if looper is active
     */
    recordChordEvent(chordName, notes) {
        if (this.looper.state !== 'recording') return;

        const timeOffset = this.ctx.currentTime - this.looper.startTime;
        this.looper.events.push({
            timeOffset: timeOffset,
            chordName: chordName,
            notes: [...notes]
        });
    }

    /**
     * Handles step-level looper synchronization
     */
    handleLooperStep(stepIndex, time) {
        const pattern = this.patterns[this.timeSignature];

        // Downbeat of Bar 1 (step 0)
        if (stepIndex === 0) {
            if (this.looper.state === 'armed') {
                // Transition from Armed -> Recording at the exact bar start
                this.looper.state = 'recording';
                this.looper.startTime = time;
                const secondsPerBeat = 60.0 / this.bpm;
                this.looper.loopDuration = secondsPerBeat * pattern.beatsPerBar * this.looper.loopBars;

                if (this.onLooperStateChange) {
                    this.onLooperStateChange('recording', 0);
                }

                // Schedule automatic transition from Recording -> Playing when loop completes
                const recordDurationMs = this.looper.loopDuration * 1000;
                setTimeout(() => {
                    if (this.looper.state === 'recording') {
                        this.looper.state = 'playing';
                        this.startLooperPlaybackLoop();
                        if (this.onLooperStateChange) {
                            this.onLooperStateChange('playing', 100);
                        }
                    }
                }, recordDurationMs);
            }
        }
    }

    /**
     * Cycles playback of the recorded chord progression
     */
    startLooperPlaybackLoop() {
        if (this.looper.state !== 'playing' || this.looper.events.length === 0) return;

        const loopDurationMs = this.looper.loopDuration * 1000;

        // Schedule all recorded events within this loop cycle
        this.looper.events.forEach(ev => {
            setTimeout(() => {
                if (this.looper.state === 'playing') {
                    if (ev.notes.length > 0) {
                        this.synth.playChord(ev.chordName, ev.notes);
                    } else {
                        this.synth.releaseChord(false);
                    }
                }
            }, ev.timeOffset * 1000);
        });

        // Repeat next cycle
        setTimeout(() => {
            if (this.looper.state === 'playing' && this.isPlaying) {
                this.startLooperPlaybackLoop();
            }
        }, loopDurationMs);
    }

    // ==========================================
    // 🎚️ PARAMETER CONTROLS
    // ==========================================

    setTimeSignature(sig) {
        if (!this.patterns[sig]) return;
        this.timeSignature = sig;
        this.currentStep = 0;
    }

    setBpm(newBpm) {
        this.bpm = Math.max(50, Math.min(220, Math.round(newBpm)));
    }

    setDrumVolume(vol) {
        this.drumVolume = Math.max(0, Math.min(1, vol));
        if (this.drumGain && this.ctx) {
            this.drumGain.gain.setTargetAtTime(this.drumVolume, this.ctx.currentTime, 0.05);
        }
    }

    setDrumKit(kitName) {
        this.drumKit = kitName;
    }

    toggleMetronome() {
        this.metronomeEnabled = !this.metronomeEnabled;
        return this.metronomeEnabled;
    }

    /**
     * Tap Tempo algorithm
     */
    tapTempo() {
        const now = performance.now();
        this.tapTimes.push(now);

        // Keep last 4 taps
        if (this.tapTimes.length > 4) {
            this.tapTimes.shift();
        }

        if (this.tapTimes.length >= 2) {
            const intervals = [];
            for (let i = 1; i < this.tapTimes.length; i++) {
                intervals.push(this.tapTimes[i] - this.tapTimes[i - 1]);
            }
            const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            const calculatedBpm = Math.round(60000 / avgInterval);
            if (calculatedBpm >= 50 && calculatedBpm <= 220) {
                this.setBpm(calculatedBpm);
            }
        }
        return this.bpm;
    }
}

window.RhythmEngine = RhythmEngine;
