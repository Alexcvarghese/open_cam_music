/**
 * AirChord Studio - Web Audio Polyphonic Synthesizer Engine
 * Pure native Web Audio API with ADSR envelopes, multiple synth presets,
 * spatial filter modulation, convolution reverb, and smooth chord crossfades.
 */

class AirChordSynth {
    constructor() {
        this.ctx = null;
        this.isAudioReady = false;
        
        // Master Audio Nodes
        this.masterGain = null;
        this.analyser = null;
        this.filter = null;
        this.panner = null;
        this.reverbGain = null;
        this.convolver = null;

        // Active playing voices
        this.activeVoices = []; // Array of active note nodes { oscillators, gainNode, note, freq }
        this.currentChordName = null;

        // Global Synth Parameters
        this.octaveShift = 0; // -1, 0, +1
        this.volume = 0.7;
        this.currentPreset = 'analog_pad';

        // Play Modes: 'sustain', 'strum', 'arpeggio'
        this.playMode = 'sustain';
        this.strumSpeed = 0.038; // 38ms between strummed strings
        this.bpm = 100;

        // Arpeggiator Parameters
        this.arpPattern = 'up'; // 'up', 'down', 'updown', 'random'
        this.arpRate = '1/8';   // '1/4', '1/8', '1/16', 'triplet'
        this.arpOctaves = 1;    // 1, 2, 3
        this.arpNotes = [];
        this.arpCurrentIndex = 0;
        this.arpTimer = null;
        this.arpIsPlaying = false;

        // Optional External MIDI Controller Link
        this.midiController = null;

        // Presets Configuration
        this.presets = {
            analog_pad: {
                name: 'Analog Dream Pad',
                type1: 'sawtooth',
                type2: 'sine',
                detune: 12,
                attack: 0.15,
                decay: 0.3,
                sustain: 0.8,
                release: 0.6,
                filterBase: 1800,
                resonance: 4
            },
            electric_piano: {
                name: 'Warm Electric Piano',
                type1: 'sine',
                type2: 'triangle',
                detune: 5,
                attack: 0.02,
                decay: 0.8,
                sustain: 0.45,
                release: 0.5,
                filterBase: 2400,
                resonance: 1.5
            },
            dream_strings: {
                name: 'Ethereal Strings',
                type1: 'sawtooth',
                type2: 'sawtooth',
                detune: 18,
                attack: 0.35,
                decay: 0.4,
                sustain: 0.85,
                release: 0.9,
                filterBase: 2000,
                resonance: 2.5
            },
            chiptune: {
                name: '8-Bit Retro Pulse',
                type1: 'square',
                type2: 'square',
                detune: 7,
                attack: 0.01,
                decay: 0.2,
                sustain: 0.6,
                release: 0.15,
                filterBase: 4000,
                resonance: 6
            },
            ambient_cosmic: {
                name: 'Cosmic Shimmer',
                type1: 'triangle',
                type2: 'sine',
                detune: 24,
                attack: 0.4,
                decay: 0.6,
                sustain: 0.9,
                release: 1.2,
                filterBase: 1200,
                resonance: 8
            }
        };

        // Note frequencies dictionary (Standard equal temperament A4 = 440Hz)
        this.noteFreqs = {
            'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
            'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
            'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
            'C6': 1046.50
        };
    }

    /**
     * Initializes the AudioContext after user gesture
     */
    initAudio() {
        if (this.isAudioReady) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();

        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

        // Lowpass Filter for dynamic tone shaping
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.setValueAtTime(this.presets[this.currentPreset].filterBase, this.ctx.currentTime);
        this.filter.Q.setValueAtTime(this.presets[this.currentPreset].resonance, this.ctx.currentTime);

        // Stereo Panner
        if (this.ctx.createStereoPanner) {
            this.panner = this.ctx.createStereoPanner();
            this.panner.pan.setValueAtTime(0, this.ctx.currentTime);
        }

        // Fast Algorithmic Impulse Response Reverb
        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = this.buildImpulseResponse(2.0, 2.0);
        this.reverbGain = this.ctx.createGain();
        this.reverbGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

        // Real-Time Analyser for visualizer
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.85;

        // Signal Flow Graph:
        // Voices -> Filter -> (Stereo Panner) -> Master Gain -> Analyser -> Destination
        //                                              |-> Convolver -> ReverbGain -> Master Gain
        let chain = this.filter;
        if (this.panner) {
            chain.connect(this.panner);
            chain = this.panner;
        }
        chain.connect(this.masterGain);

        // Reverb Send
        chain.connect(this.convolver);
        this.convolver.connect(this.reverbGain);
        this.reverbGain.connect(this.masterGain);

        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        this.isAudioReady = true;
        console.log("AirChord Audio Synthesizer Engine initialized successfully.");
    }

    /**
     * Generates a lush synthetic impulse response for spatial reverb
     */
    buildImpulseResponse(duration, decay) {
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.ctx.createBuffer(2, length, sampleRate);
        const left = impulse.getChannelData(0);
        const right = impulse.getChannelData(1);

        for (let i = 0; i < length; i++) {
            const n = length - i;
            left[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
            right[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
        }
        return impulse;
    }

    /**
     * Converts any note name (with sharps # or flats b) to exact frequency in Hz
     * with octave shifting applied.
     * Examples: 'C4', 'C#4', 'Db4', 'Eb4', 'F#4', 'Bb4'
     */
    getShiftedFreq(noteName) {
        if (!noteName) return 440;

        const semitoneMap = {
            'C': 0, 'B#': 0,
            'C#': 1, 'DB': 1,
            'D': 2,
            'D#': 3, 'EB': 3,
            'E': 4, 'FB': 4,
            'F': 5, 'E#': 5,
            'F#': 6, 'GB': 6,
            'G': 7,
            'G#': 8, 'AB': 8,
            'A': 9,
            'A#': 10, 'BB': 10,
            'B': 11, 'CB': 11
        };

        const match = noteName.trim().toUpperCase().match(/^([A-G][#B]?)(\d)$/);
        if (!match) return 440;

        const pitch = match[1];
        const octShift = isNaN(this.octaveShift) ? 0 : this.octaveShift;
        let octave = parseInt(match[2], 10) + octShift;
        octave = Math.max(1, Math.min(7, octave)); // Clamp between 1 and 7

        const semi = semitoneMap[pitch];
        if (semi === undefined) return 440;

        // MIDI standard: C4 = 60, A4 = 69 (440 Hz)
        const midi = (octave + 1) * 12 + semi;
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    /**
     * Plays and continuously sustains a chord (or strums / arpeggiates depending on playMode)
     * @param {string} chordName - Name of the chord (e.g. "C Major")
     * @param {Array<string>} notes - Array of note strings (e.g. ["C4", "E4", "G4"])
     */
    playChord(chordName, notes) {
        if (!this.isAudioReady) {
            this.initAudio();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        this.lastPlayedNotes = notes;

        // Send MIDI Note-On if external MIDI controller is connected
        if (this.midiController && this.midiController.isEnabled && this.currentChordName !== chordName) {
            this.midiController.playChord(notes, this.octaveShift);
        }

        // Arpeggiator Mode handling
        if (this.playMode === 'arpeggio') {
            if (this.currentChordName === chordName && this.arpIsPlaying) {
                return;
            }
            this.releaseVoices(true);
            this.stopArpeggiator();
            this.currentChordName = chordName;
            this.startArpeggiator(notes);
            return;
        }

        // If in sustain or strum mode and arpeggiator was playing, stop it
        if (this.arpIsPlaying) {
            this.stopArpeggiator();
        }

        // If the exact chord is already playing and sustaining, keep sustaining it smoothly
        if (this.currentChordName === chordName && this.activeVoices.length > 0) {
            return;
        }

        // Fade out previous voices smoothly without clicking
        this.releaseChord(false);

        this.currentChordName = chordName;
        const now = this.ctx.currentTime;
        const preset = this.presets[this.currentPreset];

        notes.forEach((noteName, index) => {
            const freq = this.getShiftedFreq(noteName);
            if (!freq) return;

            // In 'strum' mode, stagger string start times (micro-delay downstroke)
            const noteStartOffset = (this.playMode === 'strum') ? (index * this.strumSpeed) : 0;
            const startTime = now + noteStartOffset;

            // Voice Gain Envelope
            const voiceGain = this.ctx.createGain();
            voiceGain.gain.setValueAtTime(0.0001, now);
            if (startTime > now) {
                voiceGain.gain.setValueAtTime(0.0001, startTime);
            }
            const attackTime = (this.playMode === 'strum') ? Math.min(preset.attack, 0.04) : preset.attack;
            voiceGain.gain.exponentialRampToValueAtTime(0.25 / Math.sqrt(notes.length), startTime + attackTime);
            voiceGain.gain.exponentialRampToValueAtTime(
                (0.25 / Math.sqrt(notes.length)) * preset.sustain,
                startTime + attackTime + preset.decay
            );

            // Dual detuned oscillators for lush warmth
            const osc1 = this.ctx.createOscillator();
            osc1.type = preset.type1;
            osc1.frequency.setValueAtTime(freq, startTime);

            const osc2 = this.ctx.createOscillator();
            osc2.type = preset.type2;
            osc2.frequency.setValueAtTime(freq, startTime);
            osc2.detune.setValueAtTime(preset.detune, startTime);

            // Connect oscillators to voice gain
            osc1.connect(voiceGain);
            osc2.connect(voiceGain);
            voiceGain.connect(this.filter);

            // Start oscillators
            osc1.start(startTime);
            osc2.start(startTime);

            this.activeVoices.push({
                oscillators: [osc1, osc2],
                gain: voiceGain,
                note: noteName,
                freq: freq
            });
        });
    }

    /**
     * Arpeggiator Step Engine
     */
    startArpeggiator(notes) {
        this.stopArpeggiator();
        if (!notes || notes.length === 0) return;

        // Build multi-octave note sequence
        let sequence = [];
        for (let oct = 0; oct < this.arpOctaves; oct++) {
            notes.forEach(n => {
                const match = n.match(/^([A-G][#B]?)(\d)$/i);
                if (match) {
                    const newOct = parseInt(match[2], 10) + oct;
                    sequence.push(`${match[1]}${newOct}`);
                } else {
                    sequence.push(n);
                }
            });
        }

        // Apply Pattern
        if (this.arpPattern === 'down') {
            sequence.reverse();
        } else if (this.arpPattern === 'updown') {
            const down = [...sequence].reverse().slice(1, -1);
            sequence = sequence.concat(down);
        }

        this.arpNotes = sequence;
        this.arpCurrentIndex = 0;
        this.arpIsPlaying = true;

        // Calculate step duration based on BPM and arp rate
        const secondsPerBeat = 60.0 / this.bpm;
        let rateFactor = 0.5; // default 1/8 note
        if (this.arpRate === '1/4') rateFactor = 1.0;
        else if (this.arpRate === '1/8') rateFactor = 0.5;
        else if (this.arpRate === '1/16') rateFactor = 0.25;
        else if (this.arpRate === 'triplet') rateFactor = 0.3333;

        const intervalMs = secondsPerBeat * rateFactor * 1000;

        const tick = () => {
            if (!this.arpIsPlaying || this.arpNotes.length === 0) return;

            let noteName = this.arpNotes[this.arpCurrentIndex];
            if (this.arpPattern === 'random') {
                noteName = this.arpNotes[Math.floor(Math.random() * this.arpNotes.length)];
            }

            this.playSingleVoice(noteName, intervalMs * 0.85);

            if (this.midiController && this.midiController.isEnabled) {
                this.midiController.playNote(noteName, this.octaveShift, intervalMs * 0.8);
            }

            this.arpCurrentIndex = (this.arpCurrentIndex + 1) % this.arpNotes.length;
            this.arpTimer = setTimeout(tick, intervalMs);
        };

        tick();
    }

    /**
     * Stops the arpeggiator
     */
    stopArpeggiator() {
        this.arpIsPlaying = false;
        if (this.arpTimer) {
            clearTimeout(this.arpTimer);
            this.arpTimer = null;
        }
    }

    /**
     * Plays a single arpeggiator staccato/legato voice note
     */
    playSingleVoice(noteName, durationMs) {
        if (!this.ctx || !this.filter) return;

        const freq = this.getShiftedFreq(noteName);
        if (!freq) return;

        const now = this.ctx.currentTime;
        const durSec = durationMs / 1000;
        const preset = this.presets[this.currentPreset];

        const voiceGain = this.ctx.createGain();
        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

        const osc1 = this.ctx.createOscillator();
        osc1.type = preset.type1;
        osc1.frequency.setValueAtTime(freq, now);

        const osc2 = this.ctx.createOscillator();
        osc2.type = preset.type2;
        osc2.frequency.setValueAtTime(freq, now);
        osc2.detune.setValueAtTime(preset.detune, now);

        osc1.connect(voiceGain);
        osc2.connect(voiceGain);
        voiceGain.connect(this.filter);

        osc1.start(now);
        osc2.start(now);

        osc1.stop(now + durSec + 0.05);
        osc2.stop(now + durSec + 0.05);

        setTimeout(() => {
            try {
                osc1.disconnect();
                osc2.disconnect();
                voiceGain.disconnect();
            } catch (e) {}
        }, durationMs + 80);
    }

    /**
     * Smoothly fades out and stops active sustained voices without resetting chord metadata
     */
    releaseVoices(immediate = false) {
        if (!this.isAudioReady || this.activeVoices.length === 0) return;

        const now = this.ctx.currentTime;
        const preset = this.presets[this.currentPreset];
        const releaseTime = immediate ? 0.04 : preset.release;

        this.activeVoices.forEach(voice => {
            try {
                voice.gain.gain.cancelScheduledValues(now);
                voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
                voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);

                // Stop & disconnect after release has finished
                setTimeout(() => {
                    voice.oscillators.forEach(osc => {
                        try {
                            osc.stop();
                            osc.disconnect();
                        } catch (e) {}
                    });
                    try {
                        voice.gain.disconnect();
                    } catch (e) {}
                }, (releaseTime + 0.1) * 1000);
            } catch (err) {
                // Ignore ramp errors during fast transitions
            }
        });

        this.activeVoices = [];
    }

    /**
     * Releases active chord notes with natural envelope tail and stops arpeggiator
     */
    releaseChord(immediate = false) {
        this.stopArpeggiator();
        if (this.midiController && this.midiController.isEnabled) {
            this.midiController.releaseChord();
        }

        this.releaseVoices(immediate);
        this.currentChordName = null;
    }

    /**
     * Modulates synthesizer sound based on spatial hand position
     * @param {number} normX - Normalized hand X position (0 to 1)
     * @param {number} normY - Normalized hand Y position (0 to 1)
     */
    modulateWithHandPosition(normX, normY) {
        // Send MIDI CC updates (CC#1 Mod, CC#10 Pan)
        if (this.midiController && this.midiController.isEnabled) {
            this.midiController.sendHandCC(normX, normY);
        }

        if (!this.isAudioReady || !this.filter) return;
        const now = this.ctx.currentTime;

        // Hand Y position modulates lowpass filter cutoff frequency:
        // Higher hand position (lower normY) opens filter brightness (up to 6000Hz)
        // Lower hand position (higher normY) closes filter to warm mellow tone (down to 400Hz)
        const minCutoff = 350;
        const maxCutoff = 6500;
        const cutoff = minCutoff + (1 - normY) * (maxCutoff - minCutoff);
        this.filter.frequency.setTargetAtTime(Math.min(maxCutoff, Math.max(minCutoff, cutoff)), now, 0.04);

        // Hand X position modulates stereo panning (-0.8 to +0.8)
        if (this.panner) {
            const pan = (normX - 0.5) * 1.6;
            this.panner.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, pan)), now, 0.05);
        }
    }

    /**
     * Set Instrument Preset
     */
    setPreset(presetKey) {
        if (!this.presets[presetKey]) return;
        this.currentPreset = presetKey;
        const preset = this.presets[presetKey];

        if (this.filter && this.ctx) {
            const now = this.ctx.currentTime;
            this.filter.frequency.setTargetAtTime(preset.filterBase, now, 0.1);
            this.filter.Q.setTargetAtTime(preset.resonance, now, 0.1);
        }
    }

    /**
     * Set Master Volume (0.0 to 1.0)
     */
    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        }
    }

    /**
     * Set Octave Shift (-1, 0, +1)
     */
    setOctave(octave) {
        if (isNaN(octave)) return;
        this.octaveShift = octave;
        // Re-trigger current chord if playing to shift frequency
        if (this.currentChordName && this.lastPlayedNotes) {
            const chordName = this.currentChordName;
            const currentNotes = [...this.lastPlayedNotes];
            this.releaseChord(true);
            this.playChord(chordName, currentNotes);
        }
    }

    /**
     * Sets playback mode ('sustain', 'strum', 'arpeggio') and smoothly switches active playback
     */
    setPlayMode(mode) {
        if (!mode) return;
        const prevMode = this.playMode;
        this.playMode = mode;
        if (prevMode !== mode && this.currentChordName && this.lastPlayedNotes) {
            const currentChord = this.currentChordName;
            const currentNotes = [...this.lastPlayedNotes];
            this.releaseChord(true);
            this.playChord(currentChord, currentNotes);
        }
    }

    /**
     * Get frequency data for visualizer
     */
    getVisualizerData() {
        if (!this.analyser) return { frequencyData: new Uint8Array(0), timeDomainData: new Uint8Array(0) };
        const freqArray = new Uint8Array(this.analyser.frequencyBinCount);
        const timeArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(freqArray);
        this.analyser.getByteTimeDomainData(timeArray);
        return { frequencyData: freqArray, timeDomainData: timeArray };
    }
}

window.AirChordSynth = AirChordSynth;
