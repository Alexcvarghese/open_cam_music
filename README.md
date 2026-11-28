# 🖐️🎶 AirChord Studio — Real-Time Hand Gesture Synthesizer

**AirChord Studio** is a high-performance, zero-latency computer vision musical instrument. It tracks your hand gestures in real time using **MediaPipe Hands** and continuously synthesizes rich, polyphonic musical chords using the **Web Audio API**.

---

## 📱 Using DroidCam / External Phone Camera

AirChord Studio includes native support and automatic detection for **DroidCam** and external USB phone webcams:

1. **Connect DroidCam:**
   - Launch the **DroidCam** app on your phone.
   - Launch the **DroidCam Client** on your PC and click **Start** (via Wi-Fi or USB cable).
2. **Select in AirChord Studio:**
   - In the top bar of AirChord Studio, open the **📹 Camera Source** dropdown.
   - Select **`📱 DroidCam Source`** (or click **🔄 Scan** if you just plugged it in).
   - If using your phone's back camera or front camera, you can click **`🪞 Mirror Mode`** to toggle camera flipping so hand movements feel natural.

---

## ⚡ Quick Start

### Option 1: Double-Click
Simply double-click **`run.bat`** on Windows.

### Option 2: Python Command Line
Run in this directory:
```bash
python server.py
```
This automatically starts a local server at `http://localhost:8000/index.html` and opens your default browser.

---

## 🎹 Universal Web MIDI Output

AirChord Studio turns your webcam and hand gestures into a wireless MIDI controller for DAWs:

1. **Plug & Play DAW Connection:**
   * Uses native **Web MIDI API** — compatible with **Ableton Live, FL Studio, Logic Pro, GarageBand, Reaper, Bitwig**, or hardware synths.
   * Select your virtual or hardware MIDI port in the top bar (e.g. `loopMIDI`, `IAC Driver`).
2. **Polyphonic Note-On / Note-Off:**
   * Every hand chord sends real MIDI notes with velocity.
3. **Continuous CC Modulation:**
   * **Hand Height (Y-Axis):** Sends **MIDI CC#1 (Modulation Wheel)** or **CC#74 (Filter Cutoff)**.
   * **Hand Panning (X-Axis):** Sends **MIDI CC#10 (Pan)**.
4. **Panic Button (⏹):** Instantly sends All Notes Off (CC#123 / CC#120) if any note hangs.

---

## 🎸 Smart Chord Strummer & Arpeggiator

Under the **Synthesizer Engine** panel, switch between 3 playback modes:

1. **🎵 Sustain Mode:** Traditional polyphonic pad/synth continuous hold.
2. **🎸 Strum Mode:** Staggers string attack times by 38ms, simulating natural acoustic guitar / harp downstroke fingerpicking.
3. **⚡ Arpeggiator Mode:** Rhythmic step arpeggiator synced to the drum tempo (BPM):
   * **Patterns:** `▲ Up`, `▼ Down`, `▲▼ Up-Down`, `🎲 Random`
   * **Rates:** `1/4 Note`, `1/8 Note`, `1/16 Note`, `Triplet`
   * **Octave Range:** `1 Octave`, `2 Octaves`, `3 Octaves`

---

## 🎮 Songbook & Chord Progression Trainer (Gamified Mode)

An interactive rhythm-game style chord highway to learn songs and master hand gestures:

1. **Song Catalog:**
   * 🌟 **Pop 4-Chord Anthem** (C - G - Am - F)
   * 🎤 **Someone Like You** (Adele: A - E - F#m - D)
   * 🎻 **Canon in D** (Pachelbel: D - A - Bm - F#m - G - D - G - A)
   * 🎷 **Autumn Leaves (2-5-1 Turnaround)** (Dm7 - G7 - Cmaj7 - Fmaj7)
   * ☕ **Lo-Fi Midnight Chill** (Cmaj7 - Am7 - Dm7 - G7)
2. **How to Play:**
   * Select a song and click **`🎮 START SONG GAME`**.
   * The drum sequencer starts automatically at the song's tempo.
   * Watch the central prompt display — hit the target chord gesture on **Beat 1**!
   * Build **Combo Streaks** (x2, x3, x4 multipliers) for continuous accuracy.
   * Real-time score, hit ratings (`PERFECT! 🔥`, `MISS`), and song completion summary!

---

## 🥁 Poly-Rhythmic Drum Machine & Chord Looper

AirChord Studio includes a built-in, zero-latency Web Audio drum synthesizer and chord looper:

1. **4 Time Signatures:**
   * **4/4:** Standard / Pop / Hip-Hop (16-step grid with kick/snare backbeat)
   * **3/4:** Waltz / Triple Meter (12-step grid with heavy beat 1 accent)
   * **6/8:** Compound Duple / Blues / Soul (6-step dotted-quarter triplet pulse)
   * **7/8:** Progressive Balkan/Math-Rock (7-step asymmetric 2+2+3 pulse)

2. **Live Tempo (BPM) Adjustment:**
   * Smooth slider & steppers from **50 BPM to 220 BPM**.
   * **🥁 TAP TEMPO** button to tap your desired beat rhythmically.
   * **🔔 Metronome Click Track** toggle.

3. **4 Procedural Drum Kits:**
   * 🥁 **808 Trap & Hip-Hop:** Booming pitch-drop sub-bass kick + crisp snare.
   * 🎸 **Acoustic Punch:** Tight punchy kick with natural noise burst snare.
   * 🕹️ **Synthwave Retro:** Electro 80s gated pulse.
   * ☕ **Lo-Fi Chill Vinyl:** Warm muted kick with soft rimshot.

4. **Synchronized Chord Looper:**
   * Click **`🔴 REC 2 BARS`** or **`🔴 REC 4 BARS`**.
   * The looper arms and waits for the exact **Beat 1** downbeat to start recording automatically.
   * Play your hand gesture chords in rhythm — when the bars complete, it seamlessly switches to **`LOOPING 🔁`**, continuously playing your recorded progression so you can solo or play freely over it!
   * Click **`⏹ CLEAR LOOP`** to reset.

---

## 🎛️ Complete 12-Root Chromatic Chord Library (85+ Chords)

Every single chromatic root note is fully supported with authentic frequencies and enharmonic naming:

* **All 12 Roots:** `C`, `C# / Db`, `D`, `D# / Eb`, `E`, `F`, `F# / Gb`, `G`, `G# / Ab`, `A`, `A# / Bb`, `B`
* **Chord Types Available for Every Root:**
  * **Major Triads:** (e.g. C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab, A, A#/Bb, B)
  * **Minor Triads:** (e.g. Cm, C#m/Dbm, Dm, D#m/Ebm, Em, Fm, F#m/Gbm, Gm, G#m/Abm, Am, A#m/Bbm, Bm)
  * **Dominant 7th:** (e.g. C7, C#7, D7, Eb7, E7, F7, F#7, G7, Ab7, A7, Bb7, B7)
  * **Major 7th:** (e.g. Cmaj7, Dbmaj7, Dmaj7, Ebmaj7, Emaj7, Fmaj7, F#maj7, Gmaj7, Abmaj7, Amaj7, Bbmaj7, Bmaj7)
  * **Minor 7th:** (e.g. Cm7, C#m7, Dm7, Ebm7, Em7, Fm7, F#m7, Gm7, Abm7, Am7, Bbm7, Bm7)
  * **Suspended (Sus4) & Diminished:** (e.g. Csus4, Bbsus4, Cdim, Bdim, etc.)
* **Quick Root Filter:**
  * Click any root pill in the studio (`[C# / Db]`, `[A# / Bb]`, `[D# / Eb]`, etc.) to instantly filter the dropdowns to that exact root!

---

## 🎛️ Interactive Gesture-to-Chord Remapping Studio

You can now **customize which musical chord every single hand gesture triggers** directly inside the app:

1. **Large 10+ Gesture Cards:**
   - Every gesture has its own dedicated card showing its hand emoji, finger combination, and active status.
2. **Interactive Chord Dropdown:**
   - Click the **TRIGGER CHORD** dropdown on any card to assign any chord from the library (Major triads, Minor triads, 7th chords, Suspended, or Mute).
   - The musical note pills update immediately.
3. **Audition (🔊 Preview Button):**
   - Click the **🔊** button on any card to audition how the chord sounds without needing to raise your hand.
4. **Live Progression Presets:**
   - Click **`🎵 Pop (C-G-Am-F)`**, **`🎷 Jazz (Dm7-G7-Cmaj7)`**, or **`🌌 Ambient Minor`** to reconfigure all 10 gestures to musical progressions in one click.
5. **Persistence & Reset:**
   - Your custom chord assignments automatically save to your browser's local storage.
   - Click **`🔄 Reset Defaults`** whenever you want to restore the original mapping.

---

## 🎼 Default Gesture-to-Chord Mapping Matrix

| Gesture | Hand Pose | Musical Chord | Notes | Sound Effect |
| :--- | :--- | :--- | :--- | :--- |
| **Fist** | ✊ 0 fingers | **Rest / Mute** | *Silence* | Notes smoothly fade out |
| **Thumb Only** | 👍 1 finger (Thumb) | **C Major** | C4, E4, G4 | Root foundation chord |
| **Index Only** | ☝️ 1 finger (Index) | **D Minor** | D4, F4, A4 | Melancholic minor |
| **Peace / V** | ✌️ 2 fingers (Index + Mid) | **E Minor** | E4, G4, B4 | Dreamy ambient |
| **L-Shape / Gun** | 👆 2 fingers (Thumb + Index) | **G Dominant 7** | G4, B4, D5, F5 | Tension & resolution |
| **Shaka** | 🤙 2 fingers (Thumb + Pinky) | **B Diminished** | B3, D4, F4 | Jazzy suspense |
| **Rock / Horns** | 🤟 3 fingers (Thumb + Index + Pinky) | **F Major 7** | F4, A4, C5, E5 | Lush neo-soul |
| **Three Fingers** | 🖖 3 fingers (Index + Mid + Ring) | **G Major** | G4, B4, D5 | Bright uplifting |
| **Four Fingers** | 🖐️ 4 fingers (Index, Mid, Ring, Pinky) | **A Minor** | A4, C5, E5 | Deep resonant minor |
| **Open Palm** | ✋ All 5 fingers extended | **C Major 7** | C4, E4, G4, B4 | Grand orchestral release |
| **Pinch / OK** | 👌 Thumb & Index tips touching | **E Major** | E4, G#4, B4 | Radiant warmth |

---

## 🎛️ Studio Features & Controls

1. **Continuous Polyphonic Sustain:**
   - As long as you hold a gesture in front of the camera, the chord sustains continuously with rich detuned analog warmth and natural vibrato.
   - Transitioning between gestures smoothly crossfades without any clicking or popping.
   - Showing a fist or removing your hand gently releases the notes to silence.

2. **Spatial Hand Modulation:**
   - **Vertical (Y-Axis):** Raising your hand opens the synthesizer's lowpass filter cutoff frequency for brighter, shimmering tone; lowering your hand softens the sound into a deep, warm tone.
   - **Horizontal (X-Axis):** Moving your hand left and right sweeps the stereo audio panning across your headphones or speakers.

3. **5 Studio Synthesizer Presets:**
   - 🌟 **Analog Dream Pad:** Warm dual sawtooth + sine pad with stereo reverb.
   - 🎹 **Warm Electric Piano:** FM-style bell chime with smooth dynamic decay.
   - 🎻 **Ethereal Strings:** Orchestral bowed feel with slow lush attack.
   - 👾 **8-Bit Retro Pulse:** Authentic chiptune square-wave arpeggio vibe.
   - 🔮 **Cosmic Shimmer:** Deep sub-bass with ethereal high-frequency sparkle.

4. **Live Audio Spectrum & Oscilloscope:**
   - Real-time 60 FPS waveform and frequency bar visualizer driven directly by Web Audio `AnalyserNode`.

5. **Controls:**
   - **Octave Selector:** Shift pitch -1 Octave, Normal, or +1 Octave on the fly.
   - **Master Volume Slider:** Adjust master gain with instant feedback.
   - **Cyber Skeleton Toggle:** Show/hide glowing neon joint tracking lines.
