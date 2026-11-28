/**
 * AirChord Studio - Main Application Orchestrator
 * Coordinates Webcam Video, MediaPipe Hands pipeline, Synthesizer engine,
 * Landmark Canvas HUD drawing, and UI event binding.
 */

class AirChordApp {
    constructor() {
        // Core Engines
        this.synth = new AirChordSynth();
        this.gestureRecognizer = new GestureRecognizer();
        this.rhythm = new RhythmEngine(this.synth);
        this.midi = new MidiController();
        this.synth.midiController = this.midi;
        this.trainer = new SongbookTrainer(this.rhythm);

        // DOM Elements
        this.videoElement = document.getElementById('webcam');
        this.canvasElement = document.getElementById('landmarkCanvas');
        this.canvasCtx = this.canvasElement.getContext('2d');
        this.visualizerCanvas = document.getElementById('visualizerCanvas');
        this.visualizerCtx = this.visualizerCanvas.getContext('2d');

        // UI Telemetry Elements
        this.systemStatus = document.getElementById('systemStatus');
        this.startAudioBtn = document.getElementById('startAudioBtn');
        this.overlayStartBtn = document.getElementById('overlayStartBtn');
        this.audioPromptOverlay = document.getElementById('audioPromptOverlay');

        this.hudTracking = document.getElementById('hudTracking');
        this.hudLatency = document.getElementById('hudLatency');
        this.radarDot = document.getElementById('radarDot');

        this.fbThumb = document.getElementById('fbThumb');
        this.fbIndex = document.getElementById('fbIndex');
        this.fbMiddle = document.getElementById('fbMiddle');
        this.fbRing = document.getElementById('fbRing');
        this.fbPinky = document.getElementById('fbPinky');

        this.confidenceFill = document.getElementById('confidenceFill');
        this.confidenceVal = document.getElementById('confidenceVal');

        this.gestureIconDisplay = document.getElementById('gestureIconDisplay');
        this.gestureNameDisplay = document.getElementById('gestureNameDisplay');
        this.chordNameDisplay = document.getElementById('chordNameDisplay');
        this.notesBadgesContainer = document.getElementById('notesBadgesContainer');

        this.spatialModToggle = document.getElementById('spatialModToggle');
        this.showLandmarksToggle = document.getElementById('showLandmarksToggle');
        this.masterVolume = document.getElementById('masterVolume');
        this.volVal = document.getElementById('volVal');
        
        // Large Remapper Elements
        this.gestureGridLarge = document.getElementById('gestureGridLarge');
        this.resetMappingsBtn = document.getElementById('resetMappingsBtn');
        this.miniPoseVal = document.getElementById('miniPoseVal');
        this.miniChordVal = document.getElementById('miniChordVal');
        this.miniFilterVal = document.getElementById('miniFilterVal');

        // Rhythm & Drum Looper Elements
        this.toggleDrumsBtn = document.getElementById('toggleDrumsBtn');
        this.toggleMetronomeBtn = document.getElementById('toggleMetronomeBtn');
        this.bpmDisplay = document.getElementById('bpmDisplay');
        this.bpmSlider = document.getElementById('bpmSlider');
        this.tapTempoBtn = document.getElementById('tapTempoBtn');
        this.drumKitSelect = document.getElementById('drumKitSelect');
        this.drumVolSlider = document.getElementById('drumVolSlider');
        this.ledStepsGrid = document.getElementById('ledStepsGrid');
        this.armLooper2BarsBtn = document.getElementById('armLooper2BarsBtn');
        this.armLooper4BarsBtn = document.getElementById('armLooper4BarsBtn');
        this.clearLooperBtn = document.getElementById('clearLooperBtn');
        this.looperStatusPill = document.getElementById('looperStatusPill');
        this.looperProgressFill = document.getElementById('looperProgressFill');

        // Web MIDI Output Elements
        this.midiOutputSelect = document.getElementById('midiOutputSelect');
        this.midiChannelSelect = document.getElementById('midiChannelSelect');
        this.midiActivityLed = document.getElementById('midiActivityLed');
        this.midiPanicBtn = document.getElementById('midiPanicBtn');

        // Arpeggiator & Strummer Elements
        this.playModeControl = document.getElementById('playModeControl');
        this.arpSubcontrols = document.getElementById('arpSubcontrols');
        this.activeModeTag = document.getElementById('activeModeTag');
        this.arpPatternSelect = document.getElementById('arpPatternSelect');
        this.arpRateSelect = document.getElementById('arpRateSelect');
        this.arpOctSelect = document.getElementById('arpOctSelect');

        // Songbook & Chord Trainer Elements
        this.songbookSelect = document.getElementById('songbookSelect');
        this.startTrainerBtn = document.getElementById('startTrainerBtn');
        this.trainerScore = document.getElementById('trainerScore');
        this.trainerCombo = document.getElementById('trainerCombo');
        this.trainerAccuracy = document.getElementById('trainerAccuracy');
        this.targetChordIcon = document.getElementById('targetChordIcon');
        this.targetChordName = document.getElementById('targetChordName');
        this.targetCountdown = document.getElementById('targetCountdown');
        this.hitRatingBadge = document.getElementById('hitRatingBadge');
        this.nextChordVal = document.getElementById('nextChordVal');
        this.songProgressFill = document.getElementById('songProgressFill');

        this.currentActiveChordName = 'Silence';

        // Camera Management Elements (DroidCam / External Cam support)
        this.cameraSourceSelect = document.getElementById('cameraSourceSelect');
        this.refreshCamsBtn = document.getElementById('refreshCamsBtn');
        this.toggleMirrorBtn = document.getElementById('toggleMirrorBtn');
        this.currentStream = null;
        this.selectedDeviceId = localStorage.getItem('airchord_cam_id') || null;
        this.isMirrored = true;
        this.processingLoopActive = false;

        // Camera & MediaPipe Hands
        this.camera = null;
        this.hands = null;
        this.isStreaming = false;

        // Visualizer Mode ('wave' or 'bars')
        this.vizMode = 'wave';

        // Performance / FPS tracking
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        this.fps = 60;
        this.currentRootFilter = 'ALL';

        // Initialize UI components
        this.buildLargeGestureStudio();
        this.bindEvents();
        this.initCameraSelection();
        this.initRhythmWorkstation();
        this.initMidiControls();
        this.initArpAndStrumControls();
        this.initSongbookTrainer();
        this.startVisualizerLoop();
    }

    /**
     * Builds the expanded, interactive Gesture & Chord Customization Studio
     * Showing all 10+ combinations with interactive chord dropdown selectors.
     */
    buildLargeGestureStudio() {
        if (!this.gestureGridLarge) return;
        this.gestureGridLarge.innerHTML = '';

        const chords = window.AVAILABLE_CHORDS || {};

        // Group available chords by category for clean dropdown presentation
        const categories = {};
        Object.keys(chords).forEach(key => {
            const chord = chords[key];
            const cat = chord.category || 'Other';
            if (!categories[cat]) categories[cat] = [];
            categories[cat].push({ key: key, ...chord });
        });

        this.gestureRecognizer.chordMappings.forEach(mapping => {
            const card = document.createElement('div');
            card.className = 'gesture-card-large';
            card.id = `gcard-${mapping.id}`;

            // Build options HTML grouped by category (supporting chromatic root filter)
            let optionsHTML = '';
            Object.keys(categories).forEach(catName => {
                const items = categories[catName].filter(c => {
                    if (this.currentRootFilter === 'ALL') return true;
                    return c.root === this.currentRootFilter || c.root === 'Special' || c.key === mapping.chordKey;
                });

                if (items.length > 0) {
                    optionsHTML += `<optgroup label="── ${catName} ──">`;
                    items.forEach(c => {
                        const isSelected = (c.key === mapping.chordKey) ? 'selected' : '';
                        const notesPreview = c.notes.length ? `[${c.notes.join(', ')}]` : '(Mute)';
                        optionsHTML += `<option value="${c.key}" ${isSelected}>${c.name} ${notesPreview}</option>`;
                    });
                    optionsHTML += `</optgroup>`;
                }
            });

            // Notes pills HTML
            const notesPillsHTML = mapping.notes.length
                ? mapping.notes.map(n => `<span class="note-chip">${n}</span>`).join('')
                : `<span class="note-chip mute">SILENCE / MUTE</span>`;

            card.innerHTML = `
                <div class="card-top-row">
                    <div class="card-gesture-meta">
                        <div class="card-gesture-emoji">${mapping.icon}</div>
                        <div class="card-title-group">
                            <h3>${mapping.title}</h3>
                            <span class="card-finger-sub">${mapping.fingerDesc}</span>
                        </div>
                    </div>
                    <span class="card-live-badge" id="gbadge-${mapping.id}">IDLE</span>
                </div>
                <div class="card-chord-box">
                    <div class="box-label-row">
                        <span class="box-label">TRIGGER CHORD:</span>
                    </div>
                    <div class="selector-with-audition">
                        <select class="chord-picker-select" data-gesture-id="${mapping.id}">
                            ${optionsHTML}
                        </select>
                        <button class="audition-btn" data-gesture-id="${mapping.id}" title="Audition this chord">🔊</button>
                    </div>
                </div>
                <div class="card-notes-row" id="gnotes-${mapping.id}">
                    ${notesPillsHTML}
                </div>
            `;

            this.gestureGridLarge.appendChild(card);
        });

        // Bind interactive change events on all chord picker dropdowns
        this.gestureGridLarge.querySelectorAll('.chord-picker-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const gestureId = e.target.dataset.gestureId;
                const newChordKey = e.target.value;
                this.gestureRecognizer.setGestureChord(gestureId, newChordKey);

                // Update note chips in this card
                const updatedMapping = this.gestureRecognizer.chordMappings.find(m => m.id === gestureId);
                const notesContainer = document.getElementById(`gnotes-${gestureId}`);
                if (notesContainer && updatedMapping) {
                    notesContainer.innerHTML = updatedMapping.notes.length
                        ? updatedMapping.notes.map(n => `<span class="note-chip">${n}</span>`).join('')
                        : `<span class="note-chip mute">SILENCE / MUTE</span>`;
                }

                // If currently performing this gesture, immediately crossfade to new chord
                if (this.gestureRecognizer.activeGesture && this.gestureRecognizer.activeGesture.id === gestureId) {
                    if (updatedMapping.notes.length > 0) {
                        this.synth.playChord(updatedMapping.name, updatedMapping.notes);
                    } else {
                        this.synth.releaseChord(false);
                    }
                    this.chordNameDisplay.textContent = updatedMapping.name;
                }
            });
        });

        // Bind Audition / Preview Buttons
        this.gestureGridLarge.querySelectorAll('.audition-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const gestureId = e.currentTarget.dataset.gestureId;
                const mapping = this.gestureRecognizer.chordMappings.find(m => m.id === gestureId);
                if (mapping && mapping.notes.length > 0) {
                    this.synth.initAudio();
                    this.synth.playChord(mapping.name, mapping.notes);
                    // Automatically release audition after 1.4 seconds
                    setTimeout(() => {
                        if (!this.gestureRecognizer.activeGesture) {
                            this.synth.releaseChord(false);
                        }
                    }, 1400);
                }
            });
        });
    }

    /**
     * Binds user interactions and control listeners
     */
    bindEvents() {
        const startAppHandler = () => {
            this.synth.initAudio();
            this.startCamera();
            this.audioPromptOverlay.classList.add('hidden');
            this.systemStatus.classList.add('active');
            this.systemStatus.querySelector('.status-text').textContent = 'SYSTEM ONLINE';
            this.startAudioBtn.innerHTML = '<span class="btn-icon">⚡</span> AUDIO ACTIVE';
            this.startAudioBtn.style.borderColor = 'var(--neon-green)';
        };

        this.startAudioBtn.addEventListener('click', startAppHandler);
        this.overlayStartBtn.addEventListener('click', startAppHandler);

        // Preset buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
                const target = e.currentTarget;
                target.classList.add('active');
                const presetKey = target.dataset.preset;
                this.synth.setPreset(presetKey);
            });
        });

        // Octave segmented buttons (scoped strictly to #octaveControl)
        const octaveControl = document.getElementById('octaveControl');
        if (octaveControl) {
            octaveControl.querySelectorAll('.segment-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    octaveControl.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
                    const target = e.currentTarget;
                    target.classList.add('active');
                    const octave = parseInt(target.dataset.octave, 10);
                    if (!isNaN(octave)) {
                        this.synth.setOctave(octave);
                    }
                });
            });
        }

        // Volume slider
        this.masterVolume.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.synth.setVolume(val);
            this.volVal.textContent = `${Math.round(val * 100)}%`;
        });

        // Visualizer mode buttons
        document.getElementById('btnVizWave').addEventListener('click', (e) => {
            this.vizMode = 'wave';
            document.getElementById('btnVizWave').classList.add('active');
            document.getElementById('btnVizBars').classList.remove('active');
        });
        document.getElementById('btnVizBars').addEventListener('click', (e) => {
            this.vizMode = 'bars';
            document.getElementById('btnVizBars').classList.add('active');
            document.getElementById('btnVizWave').classList.remove('active');
        });

        // Progression Preset Buttons
        document.querySelectorAll('.action-pill-btn[data-preset-prog]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const progName = e.currentTarget.dataset.presetProg;
                this.gestureRecognizer.applyProgressionPreset(progName);
                this.buildLargeGestureStudio();
            });
        });

        // Quick Root Note Filter Pills (C, C#, D, Eb, Bb, etc.)
        document.querySelectorAll('.root-pill').forEach(pill => {
            pill.addEventListener('click', (e) => {
                document.querySelectorAll('.root-pill').forEach(p => p.classList.remove('active'));
                const target = e.currentTarget;
                target.classList.add('active');
                this.currentRootFilter = target.dataset.root;
                this.buildLargeGestureStudio();
            });
        });

        // Reset All Mappings Button
        if (this.resetMappingsBtn) {
            this.resetMappingsBtn.addEventListener('click', () => {
                if (confirm('Reset all gesture-to-chord mappings back to defaults?')) {
                    this.gestureRecognizer.resetDefaults();
                    this.buildLargeGestureStudio();
                }
            });
        }
    }

    /**
     * Initializes the Rhythm Workstation, Drum Sequencer, and Chord Looper
     */
    initRhythmWorkstation() {
        if (!this.rhythm) return;

        // Render initial LED step grid for active time signature
        this.renderLedSteps();

        // 1. Play / Stop Drum Sequencer Button
        if (this.toggleDrumsBtn) {
            this.toggleDrumsBtn.addEventListener('click', () => {
                this.synth.initAudio();
                const isPlaying = this.rhythm.togglePlay();
                this.toggleDrumsBtn.classList.toggle('playing', isPlaying);
                this.toggleDrumsBtn.innerHTML = isPlaying
                    ? '<span class="icon">⏹</span> STOP BEATS'
                    : '<span class="icon">▶</span> START BEATS';
            });
        }

        // 2. Metronome Button
        if (this.toggleMetronomeBtn) {
            this.toggleMetronomeBtn.addEventListener('click', () => {
                this.synth.initAudio();
                const isEnabled = this.rhythm.toggleMetronome();
                this.toggleMetronomeBtn.classList.toggle('active', isEnabled);
                this.toggleMetronomeBtn.textContent = isEnabled ? '🔔 Metronome: ON' : '🔔 Metronome: OFF';
            });
        }

        // 3. Time Signature Buttons (4/4, 3/4, 6/8, 7/8)
        document.querySelectorAll('.time-sig-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.time-sig-btn').forEach(b => b.classList.remove('active'));
                const target = e.currentTarget;
                target.classList.add('active');
                const sig = target.dataset.sig;
                this.rhythm.setTimeSignature(sig);
                this.renderLedSteps();
            });
        });

        // 4. Tempo Adjustment (BPM)
        const updateBpmUI = (val) => {
            if (this.bpmDisplay) this.bpmDisplay.textContent = `${val} BPM`;
            if (this.bpmSlider) this.bpmSlider.value = val;
            if (this.synth) this.synth.bpm = val;
        };

        if (this.bpmSlider) {
            this.bpmSlider.addEventListener('input', (e) => {
                const bpm = parseInt(e.target.value, 10);
                this.rhythm.setBpm(bpm);
                if (this.synth) this.synth.bpm = bpm;
                if (this.bpmDisplay) this.bpmDisplay.textContent = `${bpm} BPM`;
            });
        }

        document.querySelectorAll('.bpm-step-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const delta = parseInt(e.currentTarget.dataset.step, 10);
                this.rhythm.setBpm(this.rhythm.bpm + delta);
                updateBpmUI(this.rhythm.bpm);
            });
        });

        if (this.tapTempoBtn) {
            this.tapTempoBtn.addEventListener('click', () => {
                const tappedBpm = this.rhythm.tapTempo();
                updateBpmUI(tappedBpm);
            });
        }

        // 5. Drum Kit & Volume
        if (this.drumKitSelect) {
            this.drumKitSelect.addEventListener('change', (e) => {
                this.rhythm.setDrumKit(e.target.value);
            });
        }

        if (this.drumVolSlider) {
            this.drumVolSlider.addEventListener('input', (e) => {
                this.rhythm.setDrumVolume(parseFloat(e.target.value));
            });
        }

        // 6. Chord Looper Buttons
        if (this.armLooper2BarsBtn) {
            this.armLooper2BarsBtn.addEventListener('click', () => {
                this.synth.initAudio();
                this.rhythm.armLooper(2);
                if (!this.rhythm.isPlaying) {
                    this.toggleDrumsBtn.click();
                }
            });
        }

        if (this.armLooper4BarsBtn) {
            this.armLooper4BarsBtn.addEventListener('click', () => {
                this.synth.initAudio();
                this.rhythm.armLooper(4);
                if (!this.rhythm.isPlaying) {
                    this.toggleDrumsBtn.click();
                }
            });
        }

        if (this.clearLooperBtn) {
            this.clearLooperBtn.addEventListener('click', () => {
                this.rhythm.clearLooper();
            });
        }

        // 7. Connect Rhythm Audio Callbacks
        this.rhythm.onStepTick = (stepIndex, totalSteps) => {
            document.querySelectorAll('.led-step').forEach(led => led.classList.remove('active'));
            const activeLed = document.getElementById(`led-step-${stepIndex}`);
            if (activeLed) activeLed.classList.add('active');

            // Synchronize with Songbook Trainer
            if (this.trainer && this.trainer.isActive) {
                const pattern = this.rhythm.patterns[this.rhythm.timeSignature];
                const isDownbeat = (pattern && pattern.grid[stepIndex] && pattern.grid[stepIndex].accent);
                if (isDownbeat) {
                    this.trainer.processBeat(stepIndex, this.currentActiveChordName);
                }
            }
        };

        this.rhythm.onLooperStateChange = (state, percent) => {
            if (this.looperStatusPill) {
                this.looperStatusPill.className = `looper-status-pill ${state}`;
                if (state === 'idle') {
                    this.looperStatusPill.textContent = 'IDLE (NOT RECORDING)';
                    if (this.looperProgressFill) this.looperProgressFill.style.width = '0%';
                } else if (state === 'armed') {
                    this.looperStatusPill.textContent = 'ARMED (WAITING FOR BAR 1)';
                } else if (state === 'recording') {
                    this.looperStatusPill.textContent = `🔴 RECORDING CHORDS (${this.rhythm.looper.loopBars} BARS)...`;
                } else if (state === 'playing') {
                    this.looperStatusPill.textContent = `LOOPING CHORDS 🔁 (${this.rhythm.looper.loopBars} BARS)`;
                    if (this.looperProgressFill) this.looperProgressFill.style.width = '100%';
                }
            }
        };
    }

    /**
     * Renders step indicators for active time signature (16 for 4/4, 12 for 3/4, 6 for 6/8, 7 for 7/8)
     */
    renderLedSteps() {
        if (!this.ledStepsGrid || !this.rhythm) return;
        this.ledStepsGrid.innerHTML = '';

        const pattern = this.rhythm.patterns[this.rhythm.timeSignature];
        if (!pattern) return;

        for (let i = 0; i < pattern.steps; i++) {
            const led = document.createElement('div');
            led.className = 'led-step';
            led.id = `led-step-${i}`;

            const stepData = pattern.grid[i];
            if (stepData && stepData.accent) {
                led.classList.add('downbeat');
            }

            led.textContent = (i + 1);
            this.ledStepsGrid.appendChild(led);
        }
    }

    /**
     * Initializes Web MIDI Output Controller
     */
    async initMidiControls() {
        if (!this.midi) return;

        const populateDevices = () => {
            const outputs = this.midi.getOutputDevices();
            if (!this.midiOutputSelect) return;
            this.midiOutputSelect.innerHTML = '';

            if (outputs.length === 0) {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No MIDI Output Found';
                this.midiOutputSelect.appendChild(opt);
                return;
            }

            outputs.forEach((out, idx) => {
                const opt = document.createElement('option');
                opt.value = out.id;
                opt.textContent = `🎹 ${out.name}`;
                if (idx === 0 && !this.midi.selectedOutput) {
                    opt.selected = true;
                    this.midi.setOutputDevice(out.id);
                }
                this.midiOutputSelect.appendChild(opt);
            });
        };

        this.midi.onDevicesChanged = populateDevices;

        // Auto-request MIDI on startup
        const available = await this.midi.initMidi();
        if (available) {
            populateDevices();
        }

        if (this.midiOutputSelect) {
            this.midiOutputSelect.addEventListener('change', (e) => {
                this.midi.setOutputDevice(e.target.value);
            });
        }

        if (this.midiChannelSelect) {
            this.midiChannelSelect.addEventListener('change', (e) => {
                this.midi.midiChannel = parseInt(e.target.value, 10);
            });
        }

        if (this.midiPanicBtn) {
            this.midiPanicBtn.addEventListener('click', () => {
                this.midi.allNotesOff();
            });
        }

        // Flash MIDI LED on activity
        this.midi.onMidiActivity = (type) => {
            if (this.midiActivityLed && type === 'note_on') {
                this.midiActivityLed.classList.add('active');
                setTimeout(() => {
                    this.midiActivityLed.classList.remove('active');
                }, 90);
            }
        };
    }

    /**
     * Initializes Smart Chord Strummer & Arpeggiator Controls
     */
    initArpAndStrumControls() {
        if (!this.playModeControl || !this.synth) return;

        // Play Mode Segmented Buttons
        this.playModeControl.querySelectorAll('.segment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.playModeControl.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
                const target = e.currentTarget;
                target.classList.add('active');
                const mode = target.dataset.mode;
                if (!mode) return;

                this.synth.setPlayMode(mode);
                if (this.activeModeTag) this.activeModeTag.textContent = mode.toUpperCase();

                // Show sub-controls only when arpeggiator is selected
                if (this.arpSubcontrols) {
                    this.arpSubcontrols.style.display = (mode === 'arpeggio') ? 'block' : 'none';
                }
            });
        });

        // Arpeggiator Pattern, Rate, and Octaves
        if (this.arpPatternSelect) {
            this.arpPatternSelect.addEventListener('change', (e) => {
                this.synth.arpPattern = e.target.value;
                if (this.synth.arpIsPlaying && this.synth.lastPlayedNotes) {
                    this.synth.startArpeggiator(this.synth.lastPlayedNotes);
                }
            });
        }

        if (this.arpRateSelect) {
            this.arpRateSelect.addEventListener('change', (e) => {
                this.synth.arpRate = e.target.value;
                if (this.synth.arpIsPlaying && this.synth.lastPlayedNotes) {
                    this.synth.startArpeggiator(this.synth.lastPlayedNotes);
                }
            });
        }

        if (this.arpOctSelect) {
            this.arpOctSelect.addEventListener('change', (e) => {
                this.synth.arpOctaves = parseInt(e.target.value, 10);
                if (this.synth.arpIsPlaying && this.synth.lastPlayedNotes) {
                    this.synth.startArpeggiator(this.synth.lastPlayedNotes);
                }
            });
        }
    }

    /**
     * Initializes Songbook & Chord Progression Trainer (Gamified Mode)
     */
    initSongbookTrainer() {
        if (!this.trainer) return;

        // Populate Song Catalog Dropdown
        if (this.songbookSelect) {
            this.songbookSelect.innerHTML = '';
            this.trainer.catalog.forEach(song => {
                const opt = document.createElement('option');
                opt.value = song.id;
                opt.textContent = `🎵 ${song.title} - ${song.artist} [${song.difficulty}]`;
                this.songbookSelect.appendChild(opt);
            });

            this.songbookSelect.addEventListener('change', (e) => {
                this.trainer.selectSong(e.target.value);
                const s = this.trainer.currentSong;
                if (this.targetChordName) this.targetChordName.textContent = s.chords[0].chord;
                if (this.targetChordIcon) this.targetChordIcon.textContent = s.chords[0].icon;
                if (this.nextChordVal) this.nextChordVal.textContent = `${s.chords[1].chord} ${s.chords[1].icon}`;
            });

            // Initial display
            const initialSong = this.trainer.currentSong;
            if (this.targetChordName) this.targetChordName.textContent = initialSong.chords[0].chord;
            if (this.targetChordIcon) this.targetChordIcon.textContent = initialSong.chords[0].icon;
            if (this.nextChordVal) this.nextChordVal.textContent = `${initialSong.chords[1].chord} ${initialSong.chords[1].icon}`;
        }

        // Start / Stop Game Button
        if (this.startTrainerBtn) {
            this.startTrainerBtn.addEventListener('click', () => {
                this.synth.initAudio();

                if (this.trainer.isActive) {
                    this.trainer.stop();
                    this.startTrainerBtn.innerHTML = '<span class="icon">🎮</span> START SONG GAME';
                    this.startTrainerBtn.classList.remove('playing');
                    if (this.hitRatingBadge) {
                        this.hitRatingBadge.className = 'hit-rating-badge idle';
                        this.hitRatingBadge.textContent = 'STOPPED';
                    }
                } else {
                    this.trainer.start();
                    this.startTrainerBtn.innerHTML = '<span class="icon">⏹</span> STOP GAME';
                    this.startTrainerBtn.classList.add('playing');
                    if (this.hitRatingBadge) {
                        this.hitRatingBadge.className = 'hit-rating-badge idle';
                        this.hitRatingBadge.textContent = 'READY!';
                    }
                }
            });
        }

        // 1. Trainer Beat Tick Callback
        this.trainer.onTrainerTick = (beat, target, nextChord, progress) => {
            if (this.targetChordName) this.targetChordName.textContent = target.chord;
            if (this.targetChordIcon) this.targetChordIcon.textContent = target.icon;
            if (this.targetCountdown) {
                const beatNum = target.beatInChord + 1;
                this.targetCountdown.textContent = `BEAT ${beatNum} / ${target.totalBeatsInChord} (TIME: ${target.chord})`;
            }
            if (this.nextChordVal) {
                this.nextChordVal.textContent = `${target.nextChord} ${target.nextIcon}`;
            }
            if (this.songProgressFill) {
                this.songProgressFill.style.width = `${progress}%`;
            }
        };

        // 2. Hit Accuracy Result Callback
        this.trainer.onHitResult = (rating, score, combo, pts) => {
            if (this.trainerScore) this.trainerScore.textContent = score.toString().padStart(4, '0');
            if (this.trainerCombo) this.trainerCombo.textContent = `x${combo}`;
            if (this.trainerAccuracy) this.trainerAccuracy.textContent = `${this.trainer.accuracy}%`;

            if (this.hitRatingBadge) {
                this.hitRatingBadge.className = `hit-rating-badge ${rating.toLowerCase()}`;
                this.hitRatingBadge.textContent = (rating === 'PERFECT') ? `PERFECT! +${pts} 🔥` : 'MISS!';
            }
        };

        // 3. Song Completed Callback
        this.trainer.onSongCompleted = (stats) => {
            if (this.startTrainerBtn) {
                this.startTrainerBtn.innerHTML = '<span class="icon">🎮</span> REPLAY SONG';
                this.startTrainerBtn.classList.remove('playing');
            }
            if (this.hitRatingBadge) {
                this.hitRatingBadge.className = 'hit-rating-badge perfect';
                this.hitRatingBadge.textContent = `COMPLETED! ${stats.accuracy}%`;
            }
            alert(`🎉 SONG COMPLETED!\n\nSong: ${stats.songTitle}\nFinal Score: ${stats.score}\nAccuracy: ${stats.accuracy}%\nMax Combo: ${stats.maxCombo}\nPerfect Hits: ${stats.perfectHits}\nMisses: ${stats.misses}`);
        };
    }

    /**
     * Initializes Camera Selection (DroidCam, external USB webcams, integrated cam)
     */
    initCameraSelection() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            console.warn("MediaDevices API not available in this browser.");
            return;
        }

        // Populate initial device list
        this.populateCameraList();

        // Listen for user changing camera in dropdown
        this.cameraSourceSelect.addEventListener('change', async (e) => {
            const deviceId = e.target.value;
            if (deviceId) {
                this.selectedDeviceId = deviceId;
                localStorage.setItem('airchord_cam_id', deviceId);
                if (this.isStreaming) {
                    await this.switchCamera(deviceId);
                }
            }
        });

        // Refresh/re-scan button (e.g. after starting DroidCam)
        this.refreshCamsBtn.addEventListener('click', async () => {
            this.refreshCamsBtn.textContent = 'Scanning...';
            await this.populateCameraList(true);
            setTimeout(() => {
                this.refreshCamsBtn.textContent = '🔄 Scan';
            }, 600);
        });

        // Mirror mode toggle button
        this.toggleMirrorBtn.addEventListener('click', () => {
            this.isMirrored = !this.isMirrored;
            this.videoElement.classList.toggle('unmirrored', !this.isMirrored);
            this.canvasElement.classList.toggle('unmirrored', !this.isMirrored);
            this.toggleMirrorBtn.classList.toggle('active', this.isMirrored);
            this.toggleMirrorBtn.textContent = this.isMirrored ? '🪞 Mirror: ON' : '🪞 Mirror: OFF';
        });

        // Re-populate if hardware devices change (e.g. phone plugged in via USB)
        navigator.mediaDevices.addEventListener('devicechange', () => {
            this.populateCameraList();
        });
    }

    /**
     * Enumerates video inputs and highlights DroidCam
     */
    async populateCameraList(forceSelect = false) {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(d => d.kind === 'videoinput');

            this.cameraSourceSelect.innerHTML = '';

            if (videoDevices.length === 0) {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No camera detected';
                this.cameraSourceSelect.appendChild(opt);
                return;
            }

            let bestDeviceId = this.selectedDeviceId;
            let foundDroidCamId = null;

            videoDevices.forEach((device, index) => {
                const opt = document.createElement('option');
                opt.value = device.deviceId;

                let label = device.label || `Camera ${index + 1}`;
                const isDroidCam = /droidcam|droid/i.test(label);

                if (isDroidCam) {
                    label = `📱 ${label} (DroidCam)`;
                    foundDroidCamId = device.deviceId;
                } else if (/virtual/i.test(label)) {
                    label = `💻 ${label} (Virtual)`;
                } else if (/usb|external/i.test(label)) {
                    label = `🔌 ${label} (External)`;
                } else {
                    label = `📷 ${label}`;
                }

                opt.textContent = label;
                this.cameraSourceSelect.appendChild(opt);
            });

            // Auto-prefer DroidCam if available and no previous choice saved, or if forced
            if (foundDroidCamId && (!bestDeviceId || forceSelect)) {
                bestDeviceId = foundDroidCamId;
            } else if (!bestDeviceId && videoDevices.length > 0) {
                bestDeviceId = videoDevices[0].deviceId;
            }

            if (bestDeviceId) {
                this.cameraSourceSelect.value = bestDeviceId;
                this.selectedDeviceId = bestDeviceId;
            }
        } catch (err) {
            console.error("Error populating camera list:", err);
        }
    }

    /**
     * Starts camera and MediaPipe Hands tracking pipeline
     */
    async startCamera() {
        if (this.isStreaming) return;

        try {
            this.hudTracking.textContent = 'INITIALIZING TRACKER...';

            // Initialize MediaPipe Hands model
            if (!this.hands) {
                this.hands = new Hands({
                    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
                });

                this.hands.setOptions({
                    maxNumHands: 1,
                    modelComplexity: 1,
                    minDetectionConfidence: 0.68,
                    minTrackingConfidence: 0.65
                });

                this.hands.onResults((results) => this.onHandResults(results));
            }

            // Start video stream using selected camera deviceId (DroidCam or chosen cam)
            await this.switchCamera(this.selectedDeviceId);
            this.isStreaming = true;

            // Re-populate device list now that permissions are active to read full device names
            await this.populateCameraList();
            this.hudTracking.textContent = 'SCANNING FOR HAND...';
        } catch (err) {
            console.error('Error starting camera with MediaPipe:', err);
            this.hudTracking.textContent = 'CAMERA ERROR';
            alert(`Could not access camera (${err.name || err.message}).\n` +
                  `If using DroidCam:\n` +
                  `1. Make sure DroidCam app is running on your phone.\n` +
                  `2. Make sure DroidCam Client is connected on PC.\n` +
                  `3. Select 'DroidCam Source' in the top dropdown.`);
        }
    }

    /**
     * Switches video stream to a specific camera device
     */
    async switchCamera(deviceId) {
        this.hudTracking.textContent = 'CONNECTING CAMERA...';

        // Stop any running stream tracks
        if (this.currentStream) {
            this.currentStream.getTracks().forEach(track => track.stop());
            this.currentStream = null;
        }

        const constraints = {
            video: {
                width: { ideal: 1280, max: 1920 },
                height: { ideal: 720, max: 1080 },
                frameRate: { ideal: 30, max: 60 }
            },
            audio: false
        };

        if (deviceId) {
            constraints.video.deviceId = { exact: deviceId };
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.currentStream = stream;
            this.videoElement.srcObject = stream;
            await this.videoElement.play();

            // Start continuous frame processing loop
            if (!this.processingLoopActive) {
                this.processingLoopActive = true;
                this.startFrameLoop();
            }

            this.hudTracking.textContent = 'CAMERA CONNECTED';
        } catch (err) {
            console.warn(`Failed to connect with exact deviceId ${deviceId}, falling back to default video input:`, err);
            // Fallback to any available video input if exact constraint failed
            const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            this.currentStream = fallbackStream;
            this.videoElement.srcObject = fallbackStream;
            await this.videoElement.play();

            if (!this.processingLoopActive) {
                this.processingLoopActive = true;
                this.startFrameLoop();
            }
        }
    }

    /**
     * High-speed frame processing pipeline sending webcam frames to MediaPipe Hands
     */
    startFrameLoop() {
        let isProcessing = false;

        const process = async () => {
            if (!this.processingLoopActive) return;

            if (this.videoElement.readyState >= 2 && !this.videoElement.paused && !isProcessing) {
                isProcessing = true;
                try {
                    await this.hands.send({ image: this.videoElement });
                } catch (e) {
                    // Frame skipped
                } finally {
                    isProcessing = false;
                }
            }

            if ('requestVideoFrameCallback' in this.videoElement) {
                this.videoElement.requestVideoFrameCallback(process);
            } else {
                requestAnimationFrame(process);
            }
        };

        process();
    }

    /**
     * Callback for MediaPipe hand tracking results
     */
    onHandResults(results) {
        // Measure FPS
        const now = performance.now();
        this.frameCount++;
        if (now - this.lastFrameTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastFrameTime = now;
            this.hudLatency.textContent = `${this.fps} FPS • <10ms`;
        }

        // Resize overlay canvas to match video stream
        if (this.canvasElement.width !== this.videoElement.videoWidth || this.canvasElement.height !== this.videoElement.videoHeight) {
            this.canvasElement.width = this.videoElement.videoWidth || 1280;
            this.canvasElement.height = this.videoElement.videoHeight || 720;
        }

        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            // 1. Draw glowing Cyber Skeleton if enabled
            if (this.showLandmarksToggle.checked) {
                this.drawCyberHand(landmarks);
            }

            // 2. Process landmarks through Gesture Recognizer
            const analysis = this.gestureRecognizer.processLandmarks(landmarks);

            if (analysis) {
                this.hudTracking.textContent = 'HAND TRACKED';
                this.updateTelemetryUI(analysis);

                // 3. Spatial Sound Modulation
                if (this.spatialModToggle.checked) {
                    this.synth.modulateWithHandPosition(analysis.handCenter.x, analysis.handCenter.y);
                    // Update Radar dot in UI (horizontal pan indicator)
                    const percent = Math.min(95, Math.max(5, (1 - analysis.handCenter.x) * 100));
                    this.radarDot.style.left = `${percent}%`;
                    if (this.miniFilterVal && this.synth.filter) {
                        this.miniFilterVal.textContent = `${Math.round(this.synth.filter.frequency.value)} Hz`;
                    }
                }

                // 4. Trigger / Sustain Chord
                const currentGesture = analysis.gesture;
                if (currentGesture && currentGesture.notes && currentGesture.notes.length > 0) {
                    this.currentActiveChordName = currentGesture.name;
                    this.synth.playChord(currentGesture.name, currentGesture.notes);
                    if (this.rhythm) {
                        this.rhythm.recordChordEvent(currentGesture.name, currentGesture.notes);
                    }
                } else {
                    // Fist or silence
                    this.currentActiveChordName = 'Silence';
                    this.synth.releaseChord(false);
                    if (this.rhythm) {
                        this.rhythm.recordChordEvent('Silence', []);
                    }
                }
            }
        } else {
            // No hand in view: release sound smoothly
            this.currentActiveChordName = 'Silence';
            this.hudTracking.textContent = 'NO HAND DETECTED';
            this.synth.releaseChord(false);
            if (this.rhythm) {
                this.rhythm.recordChordEvent('Silence', []);
            }
            this.resetTelemetryUI();
        }

        this.canvasCtx.restore();
    }

    /**
     * Draws neon cyberpunk skeletal landmarks and glowing joints
     */
    drawCyberHand(landmarks) {
        const ctx = this.canvasCtx;
        const w = this.canvasElement.width;
        const h = this.canvasElement.height;

        // Hand joint connections
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8],       // Index
            [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
            [9, 13], [13, 14], [14, 15], [15, 16], // Ring
            [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
            [0, 17]                                // Palm base
        ];

        // Draw glowing connection lines
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(0, 242, 254, 0.75)';
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 12;

        connections.forEach(([i, j]) => {
            const p1 = landmarks[i];
            const p2 = landmarks[j];
            ctx.beginPath();
            ctx.moveTo(p1.x * w, p1.y * h);
            ctx.lineTo(p2.x * w, p2.y * h);
            ctx.stroke();
        });

        // Draw joint nodes
        landmarks.forEach((p, index) => {
            const isTip = [4, 8, 12, 16, 20].includes(index);
            const radius = isTip ? 7.5 : 4.5;

            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, radius, 0, 2 * Math.PI);
            
            if (isTip) {
                // Fingertip glowing magenta accent
                ctx.fillStyle = '#ff007f';
                ctx.shadowColor = '#ff007f';
                ctx.shadowBlur = 18;
            } else {
                // Knuckles cyan accent
                ctx.fillStyle = '#00f2fe';
                ctx.shadowColor = '#00f2fe';
                ctx.shadowBlur = 8;
            }
            ctx.fill();

            // Inner white dot for high-tech core
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, isTip ? 3 : 1.8, 0, 2 * Math.PI);
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 0;
            ctx.fill();
        });
    }

    /**
     * Updates all UI telemetry, badges, chord indicators, and active matrix row
     */
    updateTelemetryUI(analysis) {
        const { fingerStates, gesture, confidence } = analysis;

        // Update finger badges
        this.fbThumb.classList.toggle('active', fingerStates.thumb);
        this.fbIndex.classList.toggle('active', fingerStates.index);
        this.fbMiddle.classList.toggle('active', fingerStates.middle);
        this.fbRing.classList.toggle('active', fingerStates.ring);
        this.fbPinky.classList.toggle('active', fingerStates.pinky);

        // Update confidence bar
        this.confidenceFill.style.width = `${confidence}%`;
        this.confidenceVal.textContent = `${confidence}%`;

        if (gesture) {
            this.gestureIconDisplay.textContent = gesture.icon;
            this.gestureNameDisplay.textContent = gesture.description;
            this.chordNameDisplay.textContent = gesture.notes.length ? gesture.name : 'SILENCE / MUTE';

            // Update Note Badges
            if (gesture.notes.length > 0) {
                this.notesBadgesContainer.innerHTML = gesture.notes
                    .map(n => `<span class="note-pill">${n}</span>`)
                    .join('');
            } else {
                this.notesBadgesContainer.innerHTML = `<span class="note-pill inactive">MUTE</span>`;
            }

            // Update mini status monitor
            if (this.miniPoseVal) this.miniPoseVal.textContent = `${gesture.icon} ${gesture.title}`;
            if (this.miniChordVal) this.miniChordVal.textContent = gesture.name;

            // Highlight corresponding large gesture card in the studio grid!
            document.querySelectorAll('.gesture-card-large').forEach(c => {
                c.classList.remove('active');
                const badge = c.querySelector('.card-live-badge');
                if (badge) badge.textContent = 'IDLE';
            });
            const activeCard = document.getElementById(`gcard-${gesture.id}`);
            if (activeCard) {
                activeCard.classList.add('active');
                const badge = activeCard.querySelector('.card-live-badge');
                if (badge) badge.textContent = 'ACTIVE NOW 🎵';
            }
        }
    }

    /**
     * Resets telemetry UI when no hand is detected
     */
    resetTelemetryUI() {
        [this.fbThumb, this.fbIndex, this.fbMiddle, this.fbRing, this.fbPinky].forEach(el => el.classList.remove('active'));
        this.confidenceFill.style.width = '0%';
        this.confidenceVal.textContent = '0%';
        this.gestureIconDisplay.textContent = '✋';
        this.gestureNameDisplay.textContent = 'Waiting for hand...';
        this.chordNameDisplay.textContent = 'READY';
        this.notesBadgesContainer.innerHTML = `<span class="note-pill inactive">---</span>`;

        if (this.miniPoseVal) this.miniPoseVal.textContent = 'None (Idle)';
        if (this.miniChordVal) this.miniChordVal.textContent = 'Silence';

        document.querySelectorAll('.gesture-card-large').forEach(c => {
            c.classList.remove('active');
            const badge = c.querySelector('.card-live-badge');
            if (badge) badge.textContent = 'IDLE';
        });
    }

    /**
     * 60FPS Audio Visualizer Loop (Waveform / Frequency Bars)
     */
    startVisualizerLoop() {
        const draw = () => {
            requestAnimationFrame(draw);

            const { frequencyData, timeDomainData } = this.synth.getVisualizerData();
            const w = this.visualizerCanvas.width;
            const h = this.visualizerCanvas.height;
            const ctx = this.visualizerCtx;

            ctx.clearRect(0, 0, w, h);

            if (this.vizMode === 'wave') {
                // Waveform Oscilloscope
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#00f2fe';
                ctx.shadowColor = '#00f2fe';
                ctx.shadowBlur = 10;
                ctx.beginPath();

                const sliceWidth = w / timeDomainData.length;
                let x = 0;

                for (let i = 0; i < timeDomainData.length; i++) {
                    const v = timeDomainData[i] / 128.0;
                    const y = (v * h) / 2;

                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);

                    x += sliceWidth;
                }
                ctx.lineTo(w, h / 2);
                ctx.stroke();
            } else {
                // Frequency Spectrum Bars
                const barWidth = (w / frequencyData.length) * 2.2;
                let x = 0;

                for (let i = 0; i < frequencyData.length / 2; i++) {
                    const barHeight = (frequencyData[i] / 255) * h;
                    const grad = ctx.createLinearGradient(0, h, 0, 0);
                    grad.addColorStop(0, '#00f2fe');
                    grad.addColorStop(1, '#ff007f');

                    ctx.fillStyle = grad;
                    ctx.shadowColor = '#ff007f';
                    ctx.shadowBlur = 6;
                    ctx.fillRect(x, h - barHeight, barWidth - 1, barHeight);

                    x += barWidth;
                }
            }
        };

        draw();
    }
}

// Instantiate when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    window.app = new AirChordApp();
});
