'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const WaveLevels = require('../levels.js');

test('exposes all 10 playable levels with sequential IDs', () => {
  assert.equal(WaveLevels.count, 10);
  const summaries = WaveLevels.getAllSummaries();
  assert.equal(summaries.length, 10);
  summaries.forEach((s, idx) => {
    assert.equal(s.id, idx + 1);
    assert.ok(s.name.length > 0);
    assert.ok(s.requiredMarkers <= s.totalMarkers);
  });
});

test('passes level integrity validation across all 10 stages', () => {
  const errors = WaveLevels.validateAll();
  assert.deepEqual(errors, []);
});

test('getLevel returns fresh isolated level objects and clamps out-of-range indices', () => {
  const lvl1 = WaveLevels.getLevel(1);
  lvl1.markers[0].collected = true;
  const lvl1Fresh = WaveLevels.getLevel(1);
  assert.equal(lvl1Fresh.markers[0].collected, false);

  assert.equal(WaveLevels.getLevel(0).id, 1);
  assert.equal(WaveLevels.getLevel(99).id, 10);
});

test('levels 1-5 disable energy while levels 6-10 enable energy and switches', () => {
  for (let i = 1; i <= 5; i++) {
    const lvl = WaveLevels.getLevel(i);
    assert.equal(lvl.hasEnergy, false, `Level ${i} should not use energy`);
  }
  for (let i = 6; i <= 10; i++) {
    const lvl = WaveLevels.getLevel(i);
    assert.equal(lvl.hasEnergy, true, `Level ${i} should use energy`);
    assert.ok(lvl.switches.length >= 3, `Level ${i} should include environmental switches`);
    assert.ok(lvl.energyPickups.length >= 3, `Level ${i} should include energy pickups`);
  }
});

test('level 8 uses dual lanes with valid lane indices', () => {
  const lvl8 = WaveLevels.getLevel(8);
  assert.equal(lvl8.dualLanes, true);
  assert.ok(lvl8.markers.some((m) => m.lane === 0));
  assert.ok(lvl8.markers.some((m) => m.lane === 1));
  for (const m of lvl8.markers) {
    assert.ok(m.lane === 0 || m.lane === 1);
  }
});

test('level 9 requires remaining energy and level 10 requires final tide gate switch', () => {
  const lvl9 = WaveLevels.getLevel(9);
  assert.equal(lvl9.requireEnergyRemaining, true);

  const lvl10 = WaveLevels.getLevel(10);
  assert.equal(lvl10.requireFinalSwitch, true);
  assert.ok(lvl10.switches.some((s) => s.isFinalSwitch));
  assert.ok(lvl10.markers.some((m) => m.isFinalPath));
});
