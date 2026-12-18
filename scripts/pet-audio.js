/* ==========================================================================
   Jinzhu Pet Procedural WebAudio Synthesizer (Pure ES5 for iOS 9 Safari)
   Generates purrs, meows, crunching, water drops, chimes without audio files.
   ========================================================================== */
(function (window) {
    var ctx = null;
    var muted = false;
    var unlocked = false;
    var lastPurrAt = 0;

    try {
        muted = window.localStorage.getItem("jinzhu_pet_muted_v1") === "1";
    } catch (e) {}

    function ensureContext() {
        if (muted) return null;
        if (!ctx) {
            var AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            try {
                ctx = new AudioCtx();
            } catch (e) {
                ctx = null;
                return null;
            }
        }
        if (ctx && ctx.state === "suspended" && typeof ctx.resume === "function") {
            try { ctx.resume(); } catch (e2) {}
        }
        return ctx;
    }

    function unlockOnTouch() {
        if (unlocked) return;
        var c = ensureContext();
        if (!c) return;
        try {
            var buffer = c.createBuffer(1, 1, 22050);
            var source = c.createBufferSource();
            source.buffer = buffer;
            source.connect(c.destination);
            if (source.start) source.start(0);
            else if (source.noteOn) source.noteOn(0);
            unlocked = true;
        } catch (e) {}
    }

    function playTone(freq, endFreq, duration, type, peakGain, delaySec) {
        var c = ensureContext();
        if (!c) return;
        try {
            var startAt = c.currentTime + (delaySec || 0);
            var osc = c.createOscillator();
            var gain = c.createGain();
            osc.type = type || "sine";
            osc.frequency.setValueAtTime(freq, startAt);
            if (endFreq && endFreq !== freq) {
                osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + duration);
            }
            gain.gain.setValueAtTime(0.001, startAt);
            gain.gain.linearRampToValueAtTime(peakGain || 0.14, startAt + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(startAt);
            osc.stop(startAt + duration + 0.02);
        } catch (e) {}
    }

    var JinzhuAudio = {
        unlock: unlockOnTouch,

        isMuted: function () {
            return muted;
        },

        toggleMute: function () {
            muted = !muted;
            try {
                window.localStorage.setItem("jinzhu_pet_muted_v1", muted ? "1" : "0");
            } catch (e) {}
            if (!muted) {
                unlockOnTouch();
                playTone(660, 880, 0.14, "sine", 0.12, 0);
            }
            return muted;
        },

        meow: function (mood) {
            if (muted) return;
            if (mood === "grumpy") {
                playTone(420, 250, 0.26, "triangle", 0.14, 0);
            } else if (mood === "happy") {
                playTone(580, 860, 0.16, "triangle", 0.13, 0);
                playTone(860, 680, 0.18, "sine", 0.12, 0.13);
            } else {
                playTone(540, 720, 0.14, "triangle", 0.12, 0);
                playTone(720, 490, 0.2, "sine", 0.11, 0.12);
            }
        },

        purr: function () {
            if (muted) return;
            var now = Date.now();
            if (now - lastPurrAt < 260) return;
            lastPurrAt = now;
            playTone(62, 54, 0.24, "sawtooth", 0.05, 0);
            playTone(94, 82, 0.22, "sine", 0.06, 0.03);
        },

        eat: function () {
            if (muted) return;
            playTone(300, 220, 0.07, "square", 0.06, 0);
            playTone(340, 250, 0.07, "square", 0.06, 0.13);
            playTone(320, 240, 0.07, "square", 0.06, 0.26);
        },

        drink: function () {
            if (muted) return;
            playTone(420, 760, 0.11, "sine", 0.11, 0);
            playTone(480, 860, 0.11, "sine", 0.11, 0.17);
        },

        clean: function () {
            if (muted) return;
            playTone(523, 659, 0.12, "sine", 0.11, 0);
            playTone(659, 784, 0.14, "sine", 0.12, 0.11);
            playTone(784, 1046, 0.2, "sine", 0.12, 0.22);
        },

        bounce: function () {
            if (muted) return;
            playTone(260, 420, 0.09, "sine", 0.1, 0);
        },

        chime: function () {
            if (muted) return;
            playTone(523.25, 523.25, 0.28, "sine", 0.16, 0);
            playTone(659.25, 659.25, 0.28, "sine", 0.16, 0.18);
            playTone(783.99, 783.99, 0.35, "sine", 0.16, 0.36);
            playTone(1046.5, 1046.5, 0.55, "sine", 0.18, 0.54);
        }
    };

    window.JinzhuAudio = JinzhuAudio;
})(window);
