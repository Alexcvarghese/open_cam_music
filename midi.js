/**
 * AirChord Studio - Web MIDI Output Controller
 * Turns hand gestures into a universal wireless MIDI controller.
 * Sends Note-On / Note-Off messages to DAWs (Ableton, FL Studio, Logic, Reaper)
 * and hardware synths via browser Web MIDI API, plus Hand X/Y CC Modulation.
 */

class MidiController {
    constructor() {
        this.midiAccess = null;
        this.selectedOutput = null;
        this.midiChannel = 1; // 1 - 16
        this.isEnabled = false;
        this.velocity = 100;  // 1 - 127

        // CC Modulation Settings
        this.sendCC = true;
        this.modCC = 1;       // Hand Y -> CC#1 (Modulation Wheel) or CC#74 (Brightness)
        this.panCC = 10;      // Hand X -> CC#10 (Pan)
        this.lastCCY = -1;
        this.lastCCX = -1;

        // Currently active playing MIDI notes [midiNum, midiNum, ...]
        this.activeMidiNotes = [];

        // MIDI Pitch Conversion Table
        this.pitchMap = {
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

        // UI Activity Callback
        this.onMidiActivity = null; // (type, details) => {}
    }

    /**
     * Requests browser Web MIDI access
     */
    async initMidi() {
        if (!navigator.requestMIDIAccess) {
            console.warn("Web MIDI API is not supported in this browser.");
            return false;
        }

        try {
            this.midiAccess = await navigator.requestMIDIAccess({ sysex: false });
            this.isEnabled = true;
            console.log("Web MIDI API initialized successfully.");

            // Listen for device connects / disconnects
            this.midiAccess.onstatechange = (e) => {
                if (this.onDevicesChanged) this.onDevicesChanged();
            };

            return true;
        } catch (err) {
            console.warn("Web MIDI access denied or unavailable:", err);
            this.isEnabled = false;
            return false;
        }
    }

    /**
     * Returns list of available MIDI output devices
     */
    getOutputDevices() {
        if (!this.midiAccess) return [];
        const outputs = [];
        const iter = this.midiAccess.outputs.values();
        for (let out of iter) {
            outputs.push({
                id: out.id,
                name: out.name || `MIDI Output (${out.id})`,
                manufacturer: out.manufacturer || 'Generic'
            });
        }
        return outputs;
    }

    /**
     * Selects active MIDI output port by device id
     */
    setOutputDevice(deviceId) {
        if (!this.midiAccess) return;
        this.selectedOutput = this.midiAccess.outputs.get(deviceId) || null;
    }

    /**
     * Converts note string (e.g. "C4", "Eb4", "F#5") to MIDI note number (0 - 127)
     */
    noteToMidiNumber(noteStr, octaveShift = 0) {
        const match = noteStr.trim().toUpperCase().match(/^([A-G][#B]?)(\d)$/);
        if (!match) return 60; // Default C4

        const pitch = match[1];
        let octave = parseInt(match[2], 10) + octaveShift;
        octave = Math.max(0, Math.min(8, octave));

        const semi = this.pitchMap[pitch];
        if (semi === undefined) return 60;

        return (octave + 1) * 12 + semi;
    }

    /**
     * Sends Note-On chord messages to DAW / Synth
     */
    playChord(notes, octaveShift = 0) {
        if (!this.selectedOutput || !notes || notes.length === 0) return;

        // Release previous notes before triggering new chord
        this.releaseChord();

        const channelByte = 0x90 | (this.midiChannel - 1); // Note-On status byte

        notes.forEach(noteStr => {
            const midiNum = this.noteToMidiNumber(noteStr, octaveShift);
            if (midiNum >= 0 && midiNum <= 127) {
                // Send [0x90 + channel, noteNumber, velocity]
                this.selectedOutput.send([channelByte, midiNum, this.velocity]);
                this.activeMidiNotes.push(midiNum);
            }
        });

        if (this.onMidiActivity) {
            this.onMidiActivity('note_on', { notes: this.activeMidiNotes, channel: this.midiChannel });
        }
    }

    /**
     * Sends single Note-On message (for arpeggiator / strummer)
     */
    playNote(noteStr, octaveShift = 0, durationMs = 200) {
        if (!this.selectedOutput) return;

        const channelByte = 0x90 | (this.midiChannel - 1);
        const midiNum = this.noteToMidiNumber(noteStr, octaveShift);

        this.selectedOutput.send([channelByte, midiNum, this.velocity]);
        if (!this.activeMidiNotes.includes(midiNum)) {
            this.activeMidiNotes.push(midiNum);
        }

        if (this.onMidiActivity) {
            this.onMidiActivity('note_on', { notes: [midiNum], channel: this.midiChannel });
        }

        setTimeout(() => {
            this.releaseNote(midiNum);
        }, durationMs);
    }

    /**
     * Sends single Note-Off message
     */
    releaseNote(midiNum) {
        if (!this.selectedOutput) return;
        const channelByte = 0x80 | (this.midiChannel - 1);
        this.selectedOutput.send([channelByte, midiNum, 0]);
        this.activeMidiNotes = this.activeMidiNotes.filter(n => n !== midiNum);
    }

    /**
     * Sends Note-Off for all currently active chord notes
     */
    releaseChord() {
        if (!this.selectedOutput || this.activeMidiNotes.length === 0) return;

        const channelByte = 0x80 | (this.midiChannel - 1); // Note-Off status byte

        this.activeMidiNotes.forEach(midiNum => {
            this.selectedOutput.send([channelByte, midiNum, 0]);
        });

        this.activeMidiNotes = [];

        if (this.onMidiActivity) {
            this.onMidiActivity('note_off', { channel: this.midiChannel });
        }
    }

    /**
     * Transmits Hand X/Y coordinates as MIDI Continuous Controllers (CC)
     * Hand Y -> CC#1 (Mod Wheel / Filter Cutoff)
     * Hand X -> CC#10 (Stereo Pan)
     */
    sendHandCC(normX, normY) {
        if (!this.selectedOutput || !this.sendCC) return;

        // Invert Y so raising hand increases CC value (0 - 127)
        const ccYVal = Math.max(0, Math.min(127, Math.round((1 - normY) * 127)));
        const ccXVal = Math.max(0, Math.min(127, Math.round(normX * 127)));

        const ccStatus = 0xB0 | (this.midiChannel - 1);

        // Send CC Y (Modulation / Filter) if changed
        if (Math.abs(ccYVal - this.lastCCY) >= 2) {
            this.selectedOutput.send([ccStatus, this.modCC, ccYVal]);
            this.lastCCY = ccYVal;
        }

        // Send CC X (Pan) if changed
        if (Math.abs(ccXVal - this.lastCCX) >= 2) {
            this.selectedOutput.send([ccStatus, this.panCC, ccXVal]);
            this.lastCCX = ccXVal;
        }
    }

    /**
     * Panic: sends All Notes Off (CC#123)
     */
    allNotesOff() {
        if (!this.selectedOutput) return;
        const ccStatus = 0xB0 | (this.midiChannel - 1);
        this.selectedOutput.send([ccStatus, 123, 0]); // All Notes Off
        this.selectedOutput.send([ccStatus, 120, 0]); // All Sound Off
        this.activeMidiNotes = [];
    }
}

window.MidiController = MidiController;
