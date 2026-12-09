(function (global) {
  'use strict';

  /**
   * Level definitions for all 10 playable WAVE RIDER stages.
   * Each level defines wave physics parameters, visual atmosphere,
   * resource limits, required objectives, switches, checkpoints,
   * markers, energy orbs, and obstacles.
   */

  function buildMarkersFromSpecs(specs) {
    return specs.map((s, idx) => ({
      id: idx,
      x: s.x,
      yOffset: s.yOffset ?? -36, // offset above wave surface
      lane: s.lane ?? 0, // 0 = main/upper, 1 = lower lane (Level 8)
      radius: 17,
      collected: false,
      glowPhase: idx * 0.7,
      isFinalPath: !!s.isFinalPath
    }));
  }

  function buildLevel1() {
    const length = 5400;
    const markers = buildMarkersFromSpecs([
      { x: 950, yOffset: -36 },
      { x: 1850, yOffset: -42 },
      { x: 2750, yOffset: -36 },
      { x: 3650, yOffset: -44 },
      { x: 4550, yOffset: -36 }
    ]);
    return {
      id: 1,
      name: 'FIRST RIDE',
      difficulty: 'Very Easy',
      theme: 'tropical',
      length,
      timeLimit: 50,
      baseSpeed: 215,
      wave: {
        type: 'calm',
        amplitude: 26,
        wavelength: 440,
        speed: 1.4,
        secondaryAmp: 6,
        turbulence: 0
      },
      balanceDriftScale: 0.42,
      controlPower: 135,
      crouchDampen: 0.35,
      hasEnergy: false,
      maxEnergy: 100,
      requiredMarkers: 5,
      tutorialHint: 'Use A/D or ◀/▶ to stay centered in Green (40–60). Collect all 5 glowing markers!',
      markers,
      obstacles: [],
      switches: [],
      energyPickups: [],
      checkpoints: []
    };
  }

  function buildLevel2() {
    const length = 6400;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -38 },
      { x: 1650, yOffset: -42 },
      { x: 2450, yOffset: -58 },
      { x: 3250, yOffset: -38 },
      { x: 4050, yOffset: -42 },
      { x: 4850, yOffset: -56 },
      { x: 5600, yOffset: -38 }
    ]);
    const obstacles = [
      { type: 'buoy', x: 1300, yOffset: -8, radius: 22 },
      { type: 'buoy', x: 2900, yOffset: -8, radius: 22 },
      { type: 'buoy', x: 4450, yOffset: -8, radius: 22 }
    ];
    return {
      id: 2,
      name: 'FIND YOUR BALANCE',
      difficulty: 'Easy',
      theme: 'sunny',
      length,
      timeLimit: 52,
      baseSpeed: 240,
      wave: {
        type: 'calm',
        amplitude: 38,
        wavelength: 390,
        speed: 1.85,
        secondaryAmp: 10,
        turbulence: 0.05
      },
      balanceDriftScale: 0.62,
      controlPower: 130,
      crouchDampen: 0.38,
      hasEnergy: false,
      maxEnergy: 100,
      requiredMarkers: 6,
      tutorialHint: 'Press W/▲ to jump over buoys! Press SPACE to recover balance!',
      markers,
      obstacles,
      switches: [],
      energyPickups: [],
      checkpoints: []
    };
  }

  function buildLevel3() {
    const length = 7400;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -38 },
      { x: 1650, yOffset: -64 },
      { x: 2450, yOffset: -38 },
      { x: 3250, yOffset: -46 },
      { x: 4100, yOffset: -62 },
      { x: 4950, yOffset: -38 },
      { x: 5800, yOffset: -48 },
      { x: 6600, yOffset: -38 }
    ]);
    const obstacles = [
      { type: 'buoy', x: 1250, yOffset: -8, radius: 22 },
      { type: 'rock', x: 2050, yOffset: -6, radius: 25 },
      { type: 'buoy', x: 2850, yOffset: -8, radius: 22 },
      { type: 'rock', x: 3700, yOffset: -6, radius: 26 },
      { type: 'rock', x: 4550, yOffset: -6, radius: 25 },
      { type: 'buoy', x: 5400, yOffset: -8, radius: 22 },
      { type: 'rock', x: 6200, yOffset: -6, radius: 26 }
    ];
    return {
      id: 3,
      name: 'BLUE CURRENT',
      difficulty: 'Easy-Medium',
      theme: 'azure',
      length,
      timeLimit: 54,
      baseSpeed: 268,
      wave: {
        type: 'medium',
        amplitude: 50,
        wavelength: 350,
        speed: 2.2,
        secondaryAmp: 15,
        turbulence: 0.1
      },
      segments: [
        { start: 0, end: 3600, type: 'medium', ampMul: 1.0 },
        { start: 3600, end: 7400, type: 'medium', ampMul: 1.18, speedMul: 1.15 }
      ],
      balanceDriftScale: 0.78,
      controlPower: 128,
      crouchDampen: 0.4,
      hasEnergy: false,
      maxEnergy: 100,
      requiredMarkers: 7,
      tutorialHint: 'Watch out for jagged rocks! Hold S/▼ on steep slopes to stabilize.',
      markers,
      obstacles,
      switches: [],
      energyPickups: [],
      checkpoints: []
    };
  }

  function buildLevel4() {
    const length = 8400;
    const markers = buildMarkersFromSpecs([
      { x: 800, yOffset: -40 },
      { x: 1550, yOffset: -70 },
      { x: 2300, yOffset: -40 },
      { x: 3050, yOffset: -48 },
      { x: 3850, yOffset: -76 },
      { x: 4650, yOffset: -42 },
      { x: 5450, yOffset: -45 },
      { x: 6200, yOffset: -72 },
      { x: 7000, yOffset: -42 },
      { x: 7700, yOffset: -45 }
    ]);
    const obstacles = [
      { type: 'debris', x: 1180, yOffset: -6, radius: 24 },
      { type: 'rock', x: 1950, yOffset: -6, radius: 26 },
      { type: 'breaker', x: 2700, yOffset: -24, radius: 32 },
      { type: 'buoy', x: 3450, yOffset: -8, radius: 22 },
      { type: 'debris', x: 4250, yOffset: -6, radius: 24 },
      { type: 'breaker', x: 5050, yOffset: -26, radius: 34 },
      { type: 'rock', x: 5850, yOffset: -6, radius: 27 },
      { type: 'debris', x: 6600, yOffset: -6, radius: 24 },
      { type: 'breaker', x: 7350, yOffset: -26, radius: 34 }
    ];
    return {
      id: 4,
      name: 'WAVE MASTER',
      difficulty: 'Medium',
      theme: 'turquoise',
      length,
      timeLimit: 55,
      baseSpeed: 295,
      wave: {
        type: 'high',
        amplitude: 62,
        wavelength: 330,
        speed: 2.55,
        secondaryAmp: 18,
        turbulence: 0.16
      },
      segments: [
        { start: 0, end: 2500, type: 'medium', ampMul: 0.9 },
        { start: 2500, end: 5500, type: 'breaking', ampMul: 1.05 },
        { start: 5500, end: 8400, type: 'high', ampMul: 1.1 }
      ],
      balanceDriftScale: 0.94,
      controlPower: 132,
      crouchDampen: 0.42,
      hasEnergy: false,
      maxEnergy: 100,
      requiredMarkers: 8,
      tutorialHint: 'Breaking waves slam your balance! Jump crests or crouch with S/▼.',
      markers,
      obstacles,
      switches: [],
      energyPickups: [],
      checkpoints: []
    };
  }

  function buildLevel5() {
    const length = 9200;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -42 },
      { x: 1650, yOffset: -68 },
      { x: 2500, yOffset: -42 },
      { x: 3350, yOffset: -42 },
      { x: 4200, yOffset: -72 },
      { x: 5050, yOffset: -42 },
      { x: 5900, yOffset: -42 },
      { x: 6750, yOffset: -68 },
      { x: 7600, yOffset: -42 },
      { x: 8400, yOffset: -44 }
    ]);
    const obstacles = [
      { type: 'debris', x: 1250, yOffset: -6, radius: 24, vx: -45 },
      { type: 'current', x: 2050, yOffset: -10, radius: 36, currentPush: 18 },
      { type: 'buoy', x: 2920, yOffset: -8, radius: 22, vx: -35 },
      { type: 'rock', x: 3780, yOffset: -6, radius: 26 },
      { type: 'current', x: 4620, yOffset: -10, radius: 38, currentPush: -20 },
      { type: 'debris', x: 5480, yOffset: -6, radius: 24, vx: -55 },
      { type: 'breaker', x: 6320, yOffset: -26, radius: 34 },
      { type: 'buoy', x: 7180, yOffset: -8, radius: 22, vx: 35 },
      { type: 'current', x: 8000, yOffset: -10, radius: 36, currentPush: 22 }
    ];
    return {
      id: 5,
      name: 'TURBULENT WATERS',
      difficulty: 'Medium-Hard',
      theme: 'golden',
      length,
      timeLimit: 55,
      baseSpeed: 315,
      wave: {
        type: 'turbulent',
        amplitude: 64,
        wavelength: 310,
        speed: 2.85,
        secondaryAmp: 24,
        turbulence: 0.34
      },
      balanceDriftScale: 1.08,
      controlPower: 136,
      crouchDampen: 0.44,
      hasEnergy: false,
      maxEnergy: 100,
      requiredMarkers: 8,
      tutorialHint: 'Combo Challenge! Chain markers cleanly while dodging moving debris & currents.',
      markers,
      obstacles,
      switches: [],
      energyPickups: [],
      checkpoints: []
    };
  }

  function buildLevel6() {
    const length = 10200;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -42 },
      { x: 1650, yOffset: -42 },
      { x: 2550, yOffset: -70 },
      { x: 3400, yOffset: -42 },
      { x: 4250, yOffset: -44 },
      { x: 5100, yOffset: -68 },
      { x: 5950, yOffset: -42 },
      { x: 6800, yOffset: -42 },
      { x: 7650, yOffset: -70 },
      { x: 8450, yOffset: -42 },
      { x: 9100, yOffset: -48 },
      { x: 9650, yOffset: -42 }
    ]);
    const switches = [
      { id: 'sw6-1', type: 'intensity', label: 'CALM TIDE', x: 2100, yOffset: -55, duration: 10, activated: false },
      { id: 'sw6-2', type: 'direction', label: 'FLIP SWELL', x: 5500, yOffset: -55, duration: 10, activated: false },
      { id: 'sw6-3', type: 'saferoute', label: 'SAFE ROUTE', x: 7950, yOffset: -55, duration: 9, activated: false }
    ];
    const energyPickups = [
      { x: 1900, yOffset: -46, amount: 25, collected: false },
      { x: 4650, yOffset: -50, amount: 25, collected: false },
      { x: 7300, yOffset: -46, amount: 25, collected: false }
    ];
    const checkpoints = [
      { x: 5200, reached: false }
    ];
    const obstacles = [
      { type: 'rock', x: 1250, yOffset: -6, radius: 26 },
      { type: 'breaker', x: 2980, yOffset: -26, radius: 33, calmedBySafeRoute: true },
      { type: 'debris', x: 3820, yOffset: -6, radius: 24, vx: -40 },
      { type: 'current', x: 4700, yOffset: -10, radius: 36, currentPush: 20 },
      { type: 'rock', x: 6380, yOffset: -6, radius: 26 },
      { type: 'mine', x: 7220, yOffset: -14, radius: 22, clearedBySafeRoute: true },
      { type: 'mine', x: 8420, yOffset: -14, radius: 22, clearedBySafeRoute: true },
      { type: 'breaker', x: 8900, yOffset: -26, radius: 34, clearedBySafeRoute: true }
    ];
    return {
      id: 6,
      name: 'SWITCH THE TIDE',
      difficulty: 'Hard',
      theme: 'twilight',
      length,
      timeLimit: 58,
      baseSpeed: 325,
      wave: {
        type: 'high',
        amplitude: 68,
        wavelength: 305,
        speed: 3.0,
        secondaryAmp: 22,
        turbulence: 0.28
      },
      balanceDriftScale: 1.14,
      controlPower: 140,
      crouchDampen: 0.45,
      hasEnergy: true,
      maxEnergy: 100,
      requiredMarkers: 10,
      tutorialHint: 'Energy & Tide Switches active! Press [E] or touch beacons to tame waves & hazards.',
      markers,
      obstacles,
      switches,
      energyPickups,
      checkpoints
    };
  }

  function buildLevel7() {
    const length = 11000;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -44 },
      { x: 1700, yOffset: -72 },
      { x: 2600, yOffset: -44 },
      { x: 3500, yOffset: -44 },
      { x: 4400, yOffset: -76 },
      { x: 5300, yOffset: -44 },
      { x: 6200, yOffset: -46 },
      { x: 7100, yOffset: -74 },
      { x: 8000, yOffset: -44 },
      { x: 8850, yOffset: -44 },
      { x: 9650, yOffset: -70 },
      { x: 10350, yOffset: -44 }
    ]);
    const switches = [
      { id: 'sw7-1', type: 'intensity', label: 'CALM STORM', x: 2200, yOffset: -58, duration: 9, activated: false },
      { id: 'sw7-2', type: 'current', label: 'FLOW SHIFT', x: 5750, yOffset: -58, duration: 9, activated: false },
      { id: 'sw7-3', type: 'direction', label: 'INVERT SWELL', x: 8450, yOffset: -58, duration: 9, activated: false }
    ];
    const energyPickups = [
      { x: 2050, yOffset: -52, amount: 25, collected: false },
      { x: 4850, yOffset: -48, amount: 25, collected: false },
      { x: 7600, yOffset: -50, amount: 25, collected: false },
      { x: 9300, yOffset: -48, amount: 25, collected: false }
    ];
    const checkpoints = [
      { x: 5500, reached: false }
    ];
    const obstacles = [
      { type: 'rock', x: 1280, yOffset: -6, radius: 26 },
      { type: 'breaker', x: 3050, yOffset: -28, radius: 35 },
      { type: 'debris', x: 3950, yOffset: -6, radius: 24, vx: -60 },
      { type: 'mine', x: 4850, yOffset: -14, radius: 22 },
      { type: 'current', x: 6050, yOffset: -10, radius: 38, currentPush: -24 },
      { type: 'buoy', x: 6650, yOffset: -8, radius: 22, vx: -50 },
      { type: 'breaker', x: 7550, yOffset: -28, radius: 36 },
      { type: 'mine', x: 8850, yOffset: -14, radius: 22 },
      { type: 'rock', x: 9250, yOffset: -6, radius: 26 },
      { type: 'breaker', x: 10000, yOffset: -28, radius: 35 }
    ];
    return {
      id: 7,
      name: 'STORM CHASER',
      difficulty: 'Hard',
      theme: 'storm',
      length,
      timeLimit: 58,
      baseSpeed: 340,
      wave: {
        type: 'breaking',
        amplitude: 74,
        wavelength: 295,
        speed: 3.25,
        secondaryAmp: 26,
        turbulence: 0.36
      },
      balanceDriftScale: 1.24,
      controlPower: 144,
      crouchDampen: 0.46,
      hasEnergy: true,
      maxEnergy: 90,
      requiredMarkers: 10,
      tutorialHint: 'Storm Warning! Watch lightning surges, dodge mines, and conserve energy!',
      markers,
      obstacles,
      switches,
      energyPickups,
      checkpoints
    };
  }

  function buildLevel8() {
    const length = 11800;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -42, lane: 0 },
      { x: 1650, yOffset: -42, lane: 1 },
      { x: 2450, yOffset: -42, lane: 0 },
      { x: 3250, yOffset: -42, lane: 1 },
      { x: 4050, yOffset: -42, lane: 0 },
      { x: 4850, yOffset: -42, lane: 1 },
      { x: 5650, yOffset: -42, lane: 0 },
      { x: 6450, yOffset: -42, lane: 1 },
      { x: 7250, yOffset: -42, lane: 0 },
      { x: 8050, yOffset: -42, lane: 1 },
      { x: 8850, yOffset: -42, lane: 0 },
      { x: 9650, yOffset: -42, lane: 1 },
      { x: 10300, yOffset: -42, lane: 0 },
      { x: 10850, yOffset: -42, lane: 1 },
      { x: 11250, yOffset: -42, lane: 0 }
    ]);
    const switches = [
      { id: 'sw8-1', type: 'current', label: 'SPLIT CURRENT', x: 2850, yOffset: -54, lane: 0, duration: 9, activated: false },
      { id: 'sw8-2', type: 'saferoute', label: 'CLEAR LANE', x: 6050, yOffset: -54, lane: 1, duration: 9, activated: false },
      { id: 'sw8-3', type: 'intensity', label: 'STABILIZE', x: 9250, yOffset: -54, lane: 0, duration: 9, activated: false }
    ];
    const energyPickups = [
      { x: 2050, yOffset: -44, lane: 1, amount: 24, collected: false },
      { x: 4450, yOffset: -44, lane: 0, amount: 24, collected: false },
      { x: 6850, yOffset: -44, lane: 1, amount: 24, collected: false },
      { x: 9650, yOffset: -44, lane: 0, amount: 24, collected: false }
    ];
    const checkpoints = [
      { x: 4200, reached: false },
      { x: 8200, reached: false }
    ];
    const obstacles = [
      { type: 'rock', x: 1250, yOffset: -6, lane: 0, radius: 24 },
      { type: 'buoy', x: 1250, yOffset: -8, lane: 1, radius: 22 },
      { type: 'mine', x: 2450, yOffset: -14, lane: 1, radius: 22, clearedBySafeRoute: true },
      { type: 'current', x: 3650, yOffset: -10, lane: 0, radius: 34, currentPush: 24 },
      { type: 'debris', x: 4850, yOffset: -6, lane: 0, radius: 24, vx: -55 },
      { type: 'breaker', x: 5650, yOffset: -22, lane: 1, radius: 30 },
      { type: 'mine', x: 6850, yOffset: -14, lane: 0, radius: 22, clearedBySafeRoute: true },
      { type: 'current', x: 7650, yOffset: -10, lane: 1, radius: 34, currentPush: -24 },
      { type: 'rock', x: 8450, yOffset: -6, lane: 0, radius: 25 },
      { type: 'mine', x: 9250, yOffset: -14, lane: 1, radius: 22, clearedBySafeRoute: true },
      { type: 'breaker', x: 10050, yOffset: -22, lane: 0, radius: 30 }
    ];
    return {
      id: 8,
      name: 'THE SPLIT CURRENT',
      difficulty: 'Very Hard',
      theme: 'bioluminescent',
      dualLanes: true,
      length,
      timeLimit: 60,
      baseSpeed: 348,
      wave: {
        type: 'turbulent',
        amplitude: 48,
        wavelength: 300,
        speed: 3.3,
        secondaryAmp: 16,
        turbulence: 0.34
      },
      balanceDriftScale: 1.32,
      controlPower: 148,
      crouchDampen: 0.46,
      hasEnergy: true,
      maxEnergy: 85,
      requiredMarkers: 12,
      tutorialHint: 'TWO WAVE LANES! Press [W/▲] for Upper Crest Lane, [S/▼] to drop to Lower Current Lane!',
      markers,
      obstacles,
      switches,
      energyPickups,
      checkpoints
    };
  }

  function buildLevel9() {
    const length = 12600;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -46 },
      { x: 1650, yOffset: -78 },
      { x: 2450, yOffset: -46 },
      { x: 3250, yOffset: -74 },
      { x: 4050, yOffset: -46 },
      { x: 4850, yOffset: -76 },
      { x: 5650, yOffset: -46 },
      { x: 6450, yOffset: -78 },
      { x: 7250, yOffset: -46 },
      { x: 8050, yOffset: -74 },
      { x: 8850, yOffset: -46 },
      { x: 9650, yOffset: -76 },
      { x: 10450, yOffset: -46 },
      { x: 11250, yOffset: -74 },
      { x: 11900, yOffset: -46 }
    ]);
    const switches = [
      { id: 'sw9-1', type: 'intensity', label: 'TAME SWELL', x: 2850, yOffset: -60, duration: 8.5, activated: false },
      { id: 'sw9-2', type: 'saferoute', label: 'SAFE CHANNEL', x: 6850, yOffset: -60, duration: 8.5, activated: false },
      { id: 'sw9-3', type: 'direction', label: 'PHASE FLIP', x: 10050, yOffset: -60, duration: 8.5, activated: false }
    ];
    const energyPickups = [
      { x: 2050, yOffset: -52, amount: 22, collected: false },
      { x: 4450, yOffset: -52, amount: 22, collected: false },
      { x: 6050, yOffset: -52, amount: 22, collected: false },
      { x: 8450, yOffset: -52, amount: 22, collected: false },
      { x: 10850, yOffset: -52, amount: 22, collected: false }
    ];
    const checkpoints = [
      { x: 4200, reached: false },
      { x: 8400, reached: false }
    ];
    const obstacles = [
      { type: 'rock', x: 1250, yOffset: -6, radius: 26 },
      { type: 'mine', x: 2050, yOffset: -14, radius: 23, clearedBySafeRoute: true },
      { type: 'breaker', x: 3650, yOffset: -30, radius: 36 },
      { type: 'debris', x: 4450, yOffset: -6, radius: 24, vx: -68 },
      { type: 'mine', x: 5250, yOffset: -14, radius: 23, clearedBySafeRoute: true },
      { type: 'current', x: 6050, yOffset: -10, radius: 38, currentPush: 28 },
      { type: 'breaker', x: 7650, yOffset: -30, radius: 36 },
      { type: 'mine', x: 8450, yOffset: -14, radius: 23, clearedBySafeRoute: true },
      { type: 'rock', x: 9250, yOffset: -6, radius: 27 },
      { type: 'breaker', x: 10850, yOffset: -30, radius: 36 },
      { type: 'mine', x: 11680, yOffset: -14, radius: 23, clearedBySafeRoute: true }
    ];
    return {
      id: 9,
      name: 'EXTREME SURF',
      difficulty: 'Expert',
      theme: 'crimson',
      length,
      timeLimit: 54,
      baseSpeed: 372,
      wave: {
        type: 'high',
        amplitude: 86,
        wavelength: 285,
        speed: 3.6,
        secondaryAmp: 28,
        turbulence: 0.42
      },
      segments: [
        { start: 0, end: 4200, type: 'high', ampMul: 1.0 },
        { start: 4200, end: 8400, type: 'breaking', ampMul: 1.08 },
        { start: 8400, end: 12600, type: 'turbulent', ampMul: 1.1 }
      ],
      balanceDriftScale: 1.44,
      controlPower: 154,
      crouchDampen: 0.48,
      hasEnergy: true,
      maxEnergy: 75,
      requireEnergyRemaining: true,
      requiredMarkers: 12,
      tutorialHint: 'EXPERT TRIAL! Strict timer & low energy cap — finish with remaining Energy!',
      markers,
      obstacles,
      switches,
      energyPickups,
      checkpoints
    };
  }

  function buildLevel10() {
    const length = 14200;
    const markers = buildMarkersFromSpecs([
      { x: 850, yOffset: -46 },
      { x: 1650, yOffset: -78 },
      { x: 2450, yOffset: -46 },
      { x: 3250, yOffset: -76 },
      { x: 4050, yOffset: -46 },
      { x: 4850, yOffset: -78 },
      { x: 5650, yOffset: -46 },
      { x: 6450, yOffset: -76 },
      { x: 7250, yOffset: -46 },
      { x: 8050, yOffset: -76 },
      { x: 8850, yOffset: -46 },
      { x: 9650, yOffset: -78 },
      // Glowing final marker path
      { x: 11200, yOffset: -52, isFinalPath: true },
      { x: 11700, yOffset: -64, isFinalPath: true },
      { x: 12200, yOffset: -52, isFinalPath: true },
      { x: 12700, yOffset: -66, isFinalPath: true },
      { x: 13200, yOffset: -52, isFinalPath: true },
      { x: 13650, yOffset: -52, isFinalPath: true }
    ]);
    const switches = [
      { id: 'sw10-1', type: 'intensity', label: 'CALM SURGE', x: 2850, yOffset: -62, duration: 8, activated: false },
      { id: 'sw10-2', type: 'current', label: 'RIDE JET', x: 6050, yOffset: -62, duration: 8, activated: false },
      { id: 'sw10-3', type: 'direction', label: 'REVERSE TIDE', x: 8450, yOffset: -62, duration: 8, activated: false },
      { id: 'sw10-final', type: 'saferoute', label: 'FINAL TIDE GATE', x: 10650, yOffset: -62, duration: 14, activated: false, isFinalSwitch: true }
    ];
    const energyPickups = [
      { x: 2050, yOffset: -54, amount: 22, collected: false },
      { x: 4450, yOffset: -54, amount: 22, collected: false },
      { x: 6850, yOffset: -54, amount: 22, collected: false },
      { x: 9250, yOffset: -54, amount: 22, collected: false },
      { x: 10300, yOffset: -54, amount: 25, collected: false }
    ];
    const checkpoints = [
      { x: 4600, reached: false },
      { x: 9400, reached: false }
    ];
    const obstacles = [
      { type: 'rock', x: 1250, yOffset: -6, radius: 26 },
      { type: 'breaker', x: 2050, yOffset: -32, radius: 38 },
      { type: 'mine', x: 3650, yOffset: -14, radius: 23 },
      { type: 'debris', x: 4450, yOffset: -6, radius: 24, vx: -72 },
      { type: 'breaker', x: 5250, yOffset: -32, radius: 38 },
      { type: 'current', x: 6450, yOffset: -10, radius: 40, currentPush: -30 },
      { type: 'mine', x: 7650, yOffset: -14, radius: 23 },
      { type: 'breaker', x: 8850, yOffset: -32, radius: 38 },
      { type: 'rock', x: 9650, yOffset: -6, radius: 27 },
      { type: 'mine', x: 10100, yOffset: -14, radius: 23 },
      // Final gauntlet obstacles cleared when Final Tide Gate is activated!
      { type: 'mine', x: 11450, yOffset: -14, radius: 24, clearedBySafeRoute: true },
      { type: 'breaker', x: 12450, yOffset: -34, radius: 40, clearedBySafeRoute: true },
      { type: 'mine', x: 12950, yOffset: -14, radius: 24, clearedBySafeRoute: true }
    ];
    return {
      id: 10,
      name: 'THE ULTIMATE WAVE',
      difficulty: 'Final Challenge',
      theme: 'sunset_storm',
      length,
      timeLimit: 58,
      baseSpeed: 385,
      wave: {
        type: 'breaking',
        amplitude: 92,
        wavelength: 280,
        speed: 3.8,
        secondaryAmp: 30,
        turbulence: 0.46
      },
      segments: [
        { start: 0, end: 3500, type: 'high', ampMul: 1.0 },
        { start: 3500, end: 7000, type: 'breaking', ampMul: 1.08 },
        { start: 7000, end: 10500, type: 'turbulent', ampMul: 1.12 },
        { start: 10500, end: 14200, type: 'breaking', ampMul: 1.15 }
      ],
      balanceDriftScale: 1.52,
      controlPower: 162,
      crouchDampen: 0.5,
      hasEnergy: true,
      maxEnergy: 70,
      requireFinalSwitch: true,
      requiredMarkers: 15,
      tutorialHint: 'FINAL CHALLENGE! Activate the FINAL TIDE GATE switch & ride the glowing final path!',
      markers,
      obstacles,
      switches,
      energyPickups,
      checkpoints
    };
  }

  const BUILDERS = [
    buildLevel1,
    buildLevel2,
    buildLevel3,
    buildLevel4,
    buildLevel5,
    buildLevel6,
    buildLevel7,
    buildLevel8,
    buildLevel9,
    buildLevel10
  ];

  const VALID_THEMES = new Set([
    'tropical', 'sunny', 'azure', 'turquoise', 'golden',
    'twilight', 'storm', 'bioluminescent', 'crimson', 'sunset_storm'
  ]);

  function validateLevel(lvl) {
    const errors = [];
    if (!lvl || typeof lvl.id !== 'number') errors.push('Missing numeric level id');
    if (!lvl.name) errors.push(`Level ${lvl.id}: missing name`);
    if (!VALID_THEMES.has(lvl.theme)) errors.push(`Level ${lvl.id}: invalid theme ${lvl.theme}`);
    if (!(lvl.length > 0)) errors.push(`Level ${lvl.id}: length must be positive`);
    if (!(lvl.timeLimit > 0)) errors.push(`Level ${lvl.id}: timeLimit must be positive`);
    if (!(lvl.baseSpeed > 0)) errors.push(`Level ${lvl.id}: baseSpeed must be positive`);
    if (!lvl.wave || !(lvl.wave.amplitude > 0) || !(lvl.wave.wavelength > 0)) {
      errors.push(`Level ${lvl.id}: invalid wave physics`);
    }
    if (!Array.isArray(lvl.markers) || lvl.markers.length < lvl.requiredMarkers) {
      errors.push(`Level ${lvl.id}: requiredMarkers exceeds markers count`);
    }
    for (const m of lvl.markers || []) {
      if (m.x <= 0 || m.x >= lvl.length) errors.push(`Level ${lvl.id}: marker x=${m.x} out of bounds`);
    }
    for (const ob of lvl.obstacles || []) {
      if (ob.x <= 0 || ob.x >= lvl.length) errors.push(`Level ${lvl.id}: obstacle x=${ob.x} out of bounds`);
    }
    for (const sw of lvl.switches || []) {
      if (sw.x <= 0 || sw.x >= lvl.length) errors.push(`Level ${lvl.id}: switch x=${sw.x} out of bounds`);
    }
    for (const ep of lvl.energyPickups || []) {
      if (ep.x <= 0 || ep.x >= lvl.length) errors.push(`Level ${lvl.id}: pickup x=${ep.x} out of bounds`);
    }
    for (const cp of lvl.checkpoints || []) {
      if (cp.x <= 0 || cp.x >= lvl.length) errors.push(`Level ${lvl.id}: checkpoint x=${cp.x} out of bounds`);
    }
    return errors;
  }

  const WaveLevels = {
    count: BUILDERS.length,
    getLevel(levelNumber) {
      const idx = Math.max(0, Math.min(BUILDERS.length - 1, levelNumber - 1));
      return BUILDERS[idx]();
    },
    getAllSummaries() {
      return BUILDERS.map((fn) => {
        const lvl = fn();
        return {
          id: lvl.id,
          name: lvl.name,
          difficulty: lvl.difficulty,
          requiredMarkers: lvl.requiredMarkers,
          totalMarkers: lvl.markers.length,
          hasEnergy: lvl.hasEnergy
        };
      });
    },
    validateLevel,
    validateAll() {
      const allErrors = [];
      for (let i = 1; i <= BUILDERS.length; i++) {
        allErrors.push(...validateLevel(this.getLevel(i)));
      }
      return allErrors;
    }
  };

  global.WaveLevels = WaveLevels;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WaveLevels;
  }
})(typeof window !== 'undefined' ? window : globalThis);
