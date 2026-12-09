'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { SoundEngine, WaveAudio } = require('../audio.js');

test('WaveAudio initializes safely when AudioContext is unavailable', () => {
  assert.ok(WaveAudio instanceof SoundEngine);
  assert.doesNotThrow(() => {
    WaveAudio.init();
    WaveAudio.playMarker(2);
    WaveAudio.playJump();
    WaveAudio.playCarve();
    WaveAudio.playCountdownTick(true);
    WaveAudio.setPaused(true);
    WaveAudio.setPaused(false);
    WaveAudio.modulateAmbience(0.5);
  });
});

test('SoundEngine clamps volume and updates toggle flags', () => {
  const engine = new SoundEngine();
  engine.setVolume(1.8);
  assert.equal(engine.volume, 1);

  engine.setVolume(-0.5);
  assert.equal(engine.volume, 0);

  engine.setVolume(0.45);
  assert.equal(engine.volume, 0.45);

  engine.setSfxEnabled(false);
  assert.equal(engine.sfxEnabled, false);

  engine.setAmbientEnabled(false);
  assert.equal(engine.ambientEnabled, false);
});
