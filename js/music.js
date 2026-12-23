// Background music: an audio file looped (config.js names it), or a soft,
// original harp melody played by the browser itself (plucked strings
// synthesised with the Karplus-Strong method) when music is set to true.
(function () {
  "use strict";

  var AC = window.AudioContext || window.webkitAudioContext;

  // D major, 8 bars of eighth-note arpeggios with a slow melody on top.
  // Numbers are MIDI notes (60 = middle C).
  var BARS = [
    { arp: [50, 57, 62, 66, 69, 66, 62, 57], mel: [78, 76] }, // D
    { arp: [47, 54, 59, 62, 66, 62, 59, 54], mel: [74, 78] }, // Bm
    { arp: [43, 50, 55, 59, 62, 59, 55, 50], mel: [79, 78] }, // G
    { arp: [45, 52, 57, 61, 64, 61, 57, 52], mel: [76, 73] }, // A
    { arp: [50, 57, 62, 66, 69, 66, 62, 57], mel: [74, 78] }, // D
    { arp: [42, 49, 54, 57, 61, 57, 54, 49], mel: [81, 78] }, // F#m
    { arp: [43, 50, 55, 59, 62, 59, 55, 50], mel: [79, 76] }, // G
    { arp: [45, 52, 57, 61, 64, 61, 57, 52], mel: [76, 73] }, // A
  ];
  var EIGHTH = 0.42;   // seconds per note
  var VOLUME = 0.5;

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function createHarp() {
    if (!AC) return null;

    var ctx = null;
    var master = null;
    var reverb = null;
    var strings = {};
    var timer = null;
    var nextTime = 0;
    var step = 0;
    var playing = false;
    var stopToken = 0;

    // one plucked string, rendered once per note and reused
    function string(midi) {
      if (strings[midi]) return strings[midi];
      var sr = ctx.sampleRate;
      var period = Math.max(2, Math.round(sr / hz(midi)));
      var seconds = midi < 55 ? 4.5 : 3.2;
      var len = Math.floor(sr * seconds);
      var buffer = ctx.createBuffer(1, len, sr);
      var out = buffer.getChannelData(0);
      var ring = new Float32Array(period);
      var smooth = 0;
      for (var i = 0; i < period; i++) {
        smooth = smooth * 0.6 + (Math.random() * 2 - 1) * 0.4; // a soft finger, not a pick
        ring[i] = smooth;
      }
      var idx = 0;
      var fadeFrom = len - Math.floor(sr * 0.4);
      for (var n = 0; n < len; n++) {
        var cur = ring[idx];
        var next = ring[(idx + 1) % period];
        ring[idx] = 0.9986 * 0.5 * (cur + next);
        out[n] = n < fadeFrom ? cur : cur * (len - n) / (len - fadeFrom);
        idx = (idx + 1) % period;
      }
      // the loop above sounds at sr / (period + 0.5); playbackRate tunes it exactly
      strings[midi] = { buffer: buffer, rate: hz(midi) * (period + 0.5) / sr };
      return strings[midi];
    }

    function impulse(seconds) {
      var sr = ctx.sampleRate;
      var len = Math.floor(sr * seconds);
      var ir = ctx.createBuffer(2, len, sr);
      for (var ch = 0; ch < 2; ch++) {
        var data = ir.getChannelData(ch);
        for (var i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        }
      }
      return ir;
    }

    function build() {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      var tone = ctx.createBiquadFilter(); // round off the top a little
      tone.type = "lowpass";
      tone.frequency.value = 4200;
      master.connect(tone);
      tone.connect(ctx.destination);

      reverb = ctx.createConvolver();
      reverb.buffer = impulse(2.6);
      var wet = ctx.createGain();
      wet.gain.value = 0.32;
      reverb.connect(wet);
      wet.connect(master);
    }

    function pluck(midi, when, velocity) {
      var s = string(midi);
      var src = ctx.createBufferSource();
      src.buffer = s.buffer;
      src.playbackRate.value = s.rate;
      var g = ctx.createGain();
      g.gain.value = velocity;
      src.connect(g);
      g.connect(master);
      g.connect(reverb);
      src.start(when);
    }

    function schedule() {
      while (nextTime < ctx.currentTime + 1.2) {
        var bar = BARS[Math.floor(step / 8) % BARS.length];
        var i = step % 8;
        // a touch of rubato so it doesn't sound mechanical
        var t = nextTime + (Math.random() - 0.5) * 0.02;
        pluck(bar.arp[i], t, i === 0 ? 0.42 : 0.26);
        if (i === 0) pluck(bar.mel[0], t + 0.02, 0.34);
        if (i === 4) pluck(bar.mel[1], t + 0.02, 0.3);
        nextTime += EIGHTH;
        step++;
      }
    }

    var listeners = [];
    function changed() { listeners.forEach(function (fn) { fn(); }); }

    return {
      // resolves to true when sound is actually playing
      start: function () {
        if (playing) return Promise.resolve(true);
        if (!ctx) build();
        playing = true;
        stopToken++;
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(VOLUME, now + 2.5);
        nextTime = now + 0.15;
        schedule();
        timer = setInterval(schedule, 200);
        // resume() stays pending while the browser refuses sound, so look again shortly
        var resumed = ctx.resume() || Promise.resolve();
        var shortly = new Promise(function (done) { setTimeout(done, 300); });
        return Promise.race([resumed, shortly]).then(function () {
          if (ctx.state !== "running") {
            playing = false;
            clearInterval(timer);
          }
          changed();
          return playing;
        });
      },
      stop: function () {
        if (!playing) return;
        playing = false;
        clearInterval(timer);
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0, now + 0.8);
        var token = stopToken;
        setTimeout(function () {
          if (token === stopToken && !playing) ctx.suspend();
        }, 1000);
        changed();
      },
      isPlaying: function () { return playing; },
      onChange: function (fn) { listeners.push(fn); },
    };
  }

  // an audio file on a loop, faded in gently
  function createFilePlayer(src) {
    var VOL = 0.6;
    var audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.src = src;
    var fade = null;

    function fadeIn() {
      clearInterval(fade);
      audio.volume = 0;
      fade = setInterval(function () {
        var v = Math.min(VOL, audio.volume + VOL / 20);
        audio.volume = v;
        if (v >= VOL) clearInterval(fade);
      }, 80);
    }

    return {
      // resolves to true when sound is actually playing
      start: function () {
        if (!audio.paused) return Promise.resolve(true);
        fadeIn();
        var p = audio.play();
        if (!p) return Promise.resolve(!audio.paused);
        return p.then(function () { return true; }, function () { return false; });
      },
      stop: function () {
        clearInterval(fade);
        audio.pause();
      },
      isPlaying: function () { return !audio.paused; },
      onChange: function (fn) {
        audio.addEventListener("play", fn);
        audio.addEventListener("pause", fn);
      },
    };
  }

  // setting: true for the harp, a file path for an audio file, false for none
  window.createWeddingMusic = function (setting) {
    if (!setting) return null;
    if (typeof setting === "string") return createFilePlayer(setting);
    return createHarp();
  };
})();
