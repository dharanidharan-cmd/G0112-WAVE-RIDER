(function (global) {
  'use strict';

  const STORAGE_KEY = 'wave_rider_g0112_save_v1';
  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const SURFER_SCREEN_X = 330;

  const THEMES = {
    tropical: {
      skyTop: '#0ea5e9', skyBot: '#bae6fd', sunColor: '#fde047', sunY: 130,
      farWave: '#0284c7', midWave: '#0369a1', mainTop: '#22d3ee', mainBot: '#0c4a6e',
      island: '#0f766e', storm: false
    },
    sunny: {
      skyTop: '#0284c7', skyBot: '#e0f2fe', sunColor: '#fef08a', sunY: 115,
      farWave: '#0369a1', midWave: '#075985', mainTop: '#06b6d4', mainBot: '#082f49',
      island: '#115e59', storm: false
    },
    azure: {
      skyTop: '#0369a1', skyBot: '#7dd3fc', sunColor: '#fde047', sunY: 140,
      farWave: '#075985', midWave: '#0c4a6e', mainTop: '#38bdf8', mainBot: '#082f49',
      island: '#134e4a', storm: false
    },
    turquoise: {
      skyTop: '#0f766e', skyBot: '#99f6e4', sunColor: '#fef08a', sunY: 145,
      farWave: '#0e7490', midWave: '#155e75', mainTop: '#2dd4bf', mainBot: '#083344',
      island: '#065f46', storm: false
    },
    golden: {
      skyTop: '#1e3a8a', skyBot: '#fdba74', sunColor: '#fb923c', sunY: 225,
      farWave: '#1d4ed8', midWave: '#1e40af', mainTop: '#06b6d4', mainBot: '#172554',
      island: '#1e293b', storm: false
    },
    twilight: {
      skyTop: '#1e1b4b', skyBot: '#38bdf8', sunColor: '#fcd34d', sunY: 210,
      farWave: '#1e3a8a', midWave: '#172554', mainTop: '#0ea5e9', mainBot: '#090d24',
      island: '#0f172a', storm: false
    },
    storm: {
      skyTop: '#0f172a', skyBot: '#334155', sunColor: '#94a3b8', sunY: 130,
      farWave: '#1e293b', midWave: '#0f172a', mainTop: '#0284c7', mainBot: '#020617',
      island: '#090d16', storm: true
    },
    bioluminescent: {
      skyTop: '#042f2e', skyBot: '#0e7490', sunColor: '#67e8f9', sunY: 160,
      farWave: '#0f172a', midWave: '#083344', mainTop: '#22d3ee', mainBot: '#020617',
      island: '#042f2e', storm: false
    },
    crimson: {
      skyTop: '#450a0a', skyBot: '#fb7185', sunColor: '#fbbf24', sunY: 235,
      farWave: '#1e1b4b', midWave: '#0f172a', mainTop: '#06b6d4', mainBot: '#020617',
      island: '#1c1917', storm: true
    },
    sunset_storm: {
      skyTop: '#1e1b4b', skyBot: '#f97316', sunColor: '#fde047', sunY: 245,
      farWave: '#312e81', midWave: '#1e1b4b', mainTop: '#0ea5e9', mainBot: '#020617',
      island: '#090d16', storm: true
    }
  };

  class WaveRiderGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.bindDom();

      this.save = this.loadSave();
      this.applyAudioSettings();

      this.state = 'MENU'; // MENU, PLAYING, PAUSED, WIPEOUT, VICTORY, GAMEOVER, CHAMPION
      this.currentLevelNum = 1;
      this.level = null;
      this.time = 0;
      this.lastTimestamp = 0;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.lightningAlpha = 0;
      this.lightningCooldown = 3.5;

      this.keys = {};
      this.particles = [];
      this.popups = [];
      this.clouds = this.createClouds();
      this.islands = this.createIslands();
      this.rainDrops = this.createRain();
      this.fireworks = [];

      this.player = this.createEmptyPlayer();
      this.menuDemo = { worldX: 0, balance: 50 };
      this.demoLevelMenu = WaveLevels.getLevel(1);
      this.demoLevelChampion = WaveLevels.getLevel(10);

      this.bindEvents();
      this.refreshMenuSummary();
      this.showScreen('screen-menu');

      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindDom() {
      this.hud = document.getElementById('hud');
      this.hudLevelNum = document.getElementById('hud-level-num');
      this.hudLevelName = document.getElementById('hud-level-name');
      this.hudScore = document.getElementById('hud-score');
      this.hudTimerPill = document.getElementById('hud-timer-pill');
      this.hudTimer = document.getElementById('hud-timer');
      this.hudMarkers = document.getElementById('hud-markers');
      this.hudComboPill = document.getElementById('hud-combo-pill');
      this.hudCombo = document.getElementById('hud-combo');
      this.hudComboBar = document.getElementById('hud-combo-bar');
      this.courseFill = document.getElementById('course-fill');
      this.coursePin = document.getElementById('course-surfer-pin');
      this.hudBalanceState = document.getElementById('hud-balance-state');
      this.hudBalanceNeedle = document.getElementById('hud-balance-needle');
      this.hudEnergyCard = document.getElementById('hud-energy-card');
      this.hudEnergyVal = document.getElementById('hud-energy-val');
      this.hudEnergyFill = document.getElementById('hud-energy-fill');
      this.hudSwitchCard = document.getElementById('hud-switch-card');
      this.hudSwitchBadge = document.getElementById('hud-switch-badge');
      this.hudSwitchStatus = document.getElementById('hud-switch-status');
      this.hudBanner = document.getElementById('hud-banner');
      this.touchSwitchBtn = document.getElementById('touch-switch');
      this.touchCarveBtn = document.getElementById('touch-carve');
    }

    loadSave() {
      const prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      const defaults = {
        unlockedLevel: 1,
        bestScores: {},
        levelStats: {},
        audio: { volume: 70, sfx: true, ambient: true, screenShake: !prefersReducedMotion }
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(10, parsed.unlockedLevel || 1)),
          bestScores: parsed.bestScores || {},
          levelStats: parsed.levelStats || {},
          audio: { ...defaults.audio, ...(parsed.audio || {}) }
        };
      } catch (e) {
        return defaults;
      }
    }

    writeSave() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
      } catch (e) {
        // Ignore storage errors in restricted environments
      }
    }

    applyAudioSettings() {
      const { volume, sfx, ambient, screenShake } = this.save.audio;
      document.getElementById('opt-volume').value = volume;
      document.getElementById('opt-volume-val').textContent = `${volume}%`;
      document.getElementById('opt-sfx').checked = sfx;
      document.getElementById('opt-ambient').checked = ambient;
      const shakeInput = document.getElementById('opt-shake');
      if (shakeInput) shakeInput.checked = screenShake !== false;
      WaveAudio.setVolume(volume / 100);
      WaveAudio.setSfxEnabled(sfx);
      WaveAudio.setAmbientEnabled(ambient);
    }

    createEmptyPlayer() {
      return {
        worldX: 0,
        y: 440,
        lane: 0,
        laneSwitchCooldown: 0,
        jumpOffset: 0,
        jumpVel: 0,
        grounded: true,
        crouching: false,
        balance: 50,
        balanceVel: 0,
        energy: 100,
        maxEnergy: 100,
        energyZeroTimer: 0,
        score: 0,
        markersCollected: 0,
        combo: 1,
        maxCombo: 1,
        comboStreak: 0,
        comboTimer: 0,
        recoverCooldown: 0,
        recoverFlashTimer: 0,
        carveTimer: 0,
        invulnTimer: 0,
        tiltAngle: 0,
        wipeoutTimer: 0,
        lowEnergyWarnCooldown: 0,
        perfectTime: 0,
        switchesActivated: 0,
        activeSwitches: {
          intensity: 0,
          direction: 0,
          current: 0,
          saferoute: 0
        },
        finalSwitchActivated: false
      };
    }

    createClouds() {
      const arr = [];
      for (let i = 0; i < 8; i++) {
        arr.push({
          x: i * 210 + Math.random() * 90,
          y: 55 + Math.random() * 145,
          scale: 0.7 + Math.random() * 0.85,
          speed: 10 + Math.random() * 14
        });
      }
      return arr;
    }

    createIslands() {
      return [
        { x: 180, width: 250, height: 68, palms: 3 },
        { x: 640, width: 320, height: 86, palms: 4 },
        { x: 1150, width: 220, height: 62, palms: 2 }
      ];
    }

    createRain() {
      const drops = [];
      for (let i = 0; i < 95; i++) {
        drops.push({
          x: Math.random() * CANVAS_W,
          y: Math.random() * CANVAS_H,
          len: 14 + Math.random() * 16,
          speed: 620 + Math.random() * 240
        });
      }
      return drops;
    }

    bindEvents() {
      const unlockAudio = () => WaveAudio.init();
      window.addEventListener('pointerdown', unlockAudio, { once: true });
      window.addEventListener('keydown', (e) => {
        unlockAudio();
        this.handleKeyDown(e);
      });
      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });
      window.addEventListener('blur', () => {
        this.keys = {};
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          this.keys = {};
          if (this.state === 'PLAYING') {
            this.togglePause();
          }
        }
      });

      // Main menu buttons
      document.getElementById('btn-play').addEventListener('click', () => {
        this.startLevel(this.save.unlockedLevel);
      });
      document.getElementById('btn-level-select').addEventListener('click', () => {
        this.renderLevelSelect();
        this.showScreen('screen-levels');
      });
      document.getElementById('btn-how-to-play').addEventListener('click', () => {
        this.soundBackTarget = 'screen-menu';
        this.showScreen('screen-howto');
      });
      document.getElementById('btn-sound-settings').addEventListener('click', () => {
        this.soundBackTarget = 'screen-menu';
        this.showScreen('screen-sound');
      });

      // Back buttons
      document.getElementById('btn-levels-back').addEventListener('click', () => {
        this.disarmResetProgress();
        this.showScreen('screen-menu');
      });
      document.getElementById('btn-reset-progress').addEventListener('click', () => this.handleResetProgressClick());
      document.getElementById('btn-howto-back').addEventListener('click', () => this.showScreen('screen-menu'));
      document.getElementById('btn-sound-back').addEventListener('click', () => {
        this.showScreen(this.soundBackTarget || 'screen-menu');
      });

      // Sound controls
      document.getElementById('opt-volume').addEventListener('input', (e) => {
        const v = Number(e.target.value);
        this.save.audio.volume = v;
        document.getElementById('opt-volume-val').textContent = `${v}%`;
        WaveAudio.setVolume(v / 100);
        this.writeSave();
      });
      document.getElementById('opt-sfx').addEventListener('change', (e) => {
        this.save.audio.sfx = e.target.checked;
        WaveAudio.setSfxEnabled(e.target.checked);
        this.writeSave();
      });
      document.getElementById('opt-ambient').addEventListener('change', (e) => {
        this.save.audio.ambient = e.target.checked;
        WaveAudio.setAmbientEnabled(e.target.checked);
        this.writeSave();
      });
      const optShake = document.getElementById('opt-shake');
      if (optShake) {
        optShake.addEventListener('change', (e) => {
          this.save.audio.screenShake = e.target.checked;
          if (!e.target.checked) {
            this.shakeTime = 0;
            this.shakeMag = 0;
          }
          this.writeSave();
        });
      }
      document.getElementById('btn-test-sound').addEventListener('click', () => {
        WaveAudio.playMarker(3);
      });

      // HUD buttons
      document.getElementById('btn-hud-pause').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-hud-restart').addEventListener('click', () => this.startLevel(this.currentLevelNum));

      // Pause buttons
      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-pause-restart').addEventListener('click', () => this.startLevel(this.currentLevelNum));
      document.getElementById('btn-pause-sound').addEventListener('click', () => {
        this.soundBackTarget = 'screen-pause';
        this.showScreen('screen-sound');
      });
      document.getElementById('btn-pause-menu').addEventListener('click', () => this.returnToMenu());

      // Victory buttons
      document.getElementById('btn-next-level').addEventListener('click', () => {
        if (this.currentLevelNum < WaveLevels.count) {
          this.startLevel(this.currentLevelNum + 1);
        }
      });
      document.getElementById('btn-replay-level').addEventListener('click', () => this.startLevel(this.currentLevelNum));
      document.getElementById('btn-victory-menu').addEventListener('click', () => this.returnToMenu());

      // Game over buttons
      document.getElementById('btn-retry').addEventListener('click', () => this.startLevel(this.currentLevelNum));
      document.getElementById('btn-gameover-menu').addEventListener('click', () => this.returnToMenu());

      // Champion buttons
      document.getElementById('btn-play-again').addEventListener('click', () => this.startLevel(1));
      document.getElementById('btn-champ-menu').addEventListener('click', () => this.returnToMenu());

      this.bindTouchControls();
    }

    bindTouchControls() {
      const bindHold = (id, keyCode, onPress) => {
        const el = document.getElementById(id);
        if (!el) return;
        const press = (e) => {
          e.preventDefault();
          WaveAudio.init();
          this.keys[keyCode] = true;
          el.classList.add('active');
          if (onPress && this.state === 'PLAYING') onPress();
        };
        const release = (e) => {
          if (e) e.preventDefault();
          this.keys[keyCode] = false;
          el.classList.remove('active');
        };
        el.addEventListener('pointerdown', press);
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);
        el.addEventListener('pointerleave', release);
      };

      const bindTap = (id, handler) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          WaveAudio.init();
          el.classList.add('active');
          if (this.state === 'PLAYING') handler();
        });
        const clear = () => el.classList.remove('active');
        el.addEventListener('pointerup', clear);
        el.addEventListener('pointercancel', clear);
        el.addEventListener('pointerleave', clear);
      };

      bindHold('touch-left', 'ArrowLeft');
      bindHold('touch-right', 'ArrowRight');
      bindHold('touch-down', 'ArrowDown', () => this.triggerLaneDown());
      bindTap('touch-up', () => this.triggerJumpOrLaneUp());
      bindTap('touch-recover', () => this.triggerRecovery());
      bindTap('touch-switch', () => this.tryActivateNearbySwitch());
      bindTap('touch-carve', () => this.triggerPowerCarve());
    }

    handleKeyDown(e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      const wasPressed = !!this.keys[e.code];
      this.keys[e.code] = true;

      if (e.code === 'Escape') {
        if (this.activeScreen === 'screen-levels' || this.activeScreen === 'screen-howto') {
          this.disarmResetProgress();
          this.showScreen('screen-menu');
          return;
        }
        if (this.activeScreen === 'screen-sound') {
          this.showScreen(this.soundBackTarget || 'screen-menu');
          return;
        }
        if (this.state === 'PLAYING' || this.state === 'PAUSED') {
          this.togglePause();
        }
        return;
      }

      if (e.code === 'KeyP') {
        if (this.state === 'PLAYING' || this.state === 'PAUSED') {
          this.togglePause();
        }
        return;
      }

      if (e.code === 'KeyR' && !wasPressed) {
        if (['PLAYING', 'PAUSED', 'GAMEOVER', 'VICTORY'].includes(this.state)) {
          this.startLevel(this.currentLevelNum);
          return;
        }
      }

      if (e.code === 'Enter' && !wasPressed && !(e.target && e.target.tagName === 'BUTTON')) {
        if (this.state === 'MENU' && this.activeScreen === 'screen-menu') {
          this.startLevel(this.save.unlockedLevel);
          return;
        }
        if (this.state === 'VICTORY') {
          if (this.currentLevelNum < WaveLevels.count) {
            this.startLevel(this.currentLevelNum + 1);
          } else {
            this.startLevel(this.currentLevelNum);
          }
          return;
        }
        if (this.state === 'GAMEOVER') {
          this.startLevel(this.currentLevelNum);
          return;
        }
        if (this.state === 'CHAMPION') {
          this.startLevel(1);
          return;
        }
      }

      if (this.state !== 'PLAYING' || wasPressed) return;

      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.triggerJumpOrLaneUp();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.triggerLaneDown();
      } else if (e.code === 'Space') {
        this.triggerRecovery();
      } else if (e.code === 'KeyE') {
        this.tryActivateNearbySwitch();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.triggerPowerCarve();
      }
    }

    showScreen(idOrNull) {
      this.activeScreen = idOrNull;
      const screens = [
        'screen-menu', 'screen-levels', 'screen-howto', 'screen-sound',
        'screen-pause', 'screen-victory', 'screen-gameover', 'screen-champion'
      ];
      screens.forEach((sid) => {
        const el = document.getElementById(sid);
        if (el) el.classList.toggle('hidden', sid !== idOrNull);
      });
    }

    refreshMenuSummary() {
      const unlocked = this.save.unlockedLevel;
      const totalBest = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
      const totalStars = Object.values(this.save.levelStats).reduce((a, s) => a + (s && s.stars ? s.stars : 0), 0);
      document.getElementById('menu-progress-summary').textContent =
        `Unlocked: ${unlocked}/10 • Stars: ${totalStars}/30 ★ • Best Score: ${totalBest.toLocaleString()}`;
    }

    renderLevelSelect() {
      const grid = document.getElementById('levels-grid');
      grid.innerHTML = '';
      const summaries = WaveLevels.getAllSummaries();
      summaries.forEach((lvl) => {
        const unlocked = lvl.id <= this.save.unlockedLevel;
        const best = this.save.bestScores[lvl.id] || 0;
        const stats = this.save.levelStats[lvl.id];
        const stars = stats && stats.stars ? stats.stars : (best > 0 ? 1 : 0);
        const starsDisplay = unlocked
          ? `<span class="level-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`
          : '🔒';
        const tile = document.createElement('button');
        tile.className = `level-tile${unlocked ? '' : ' locked'}`;
        tile.disabled = !unlocked;
        tile.innerHTML = `
          <div class="level-tile-top">
            <span>LEVEL ${lvl.id}</span>
            <span>${starsDisplay}</span>
          </div>
          <div class="level-tile-name">${lvl.name}</div>
          <div class="level-tile-diff">${lvl.difficulty}</div>
          <div class="level-tile-score">${unlocked ? (best > 0 ? `Best: ${best.toLocaleString()}` : 'Ready to Surf') : 'Locked'}</div>
          ${unlocked && stats ? `<div class="level-tile-meta">${stats.time}s • x${stats.maxCombo} combo</div>` : ''}
        `;
        if (unlocked) {
          tile.addEventListener('click', () => this.startLevel(lvl.id));
        }
        grid.appendChild(tile);
      });
    }

    handleResetProgressClick() {
      const btn = document.getElementById('btn-reset-progress');
      if (!btn) return;
      if (!this.resetArmed) {
        this.resetArmed = true;
        btn.textContent = 'CONFIRM RESET?';
        btn.classList.add('armed');
        clearTimeout(this.resetArmTimer);
        this.resetArmTimer = setTimeout(() => this.disarmResetProgress(), 3500);
        return;
      }
      this.disarmResetProgress();
      this.save.unlockedLevel = 1;
      this.save.bestScores = {};
      this.save.levelStats = {};
      this.writeSave();
      this.renderLevelSelect();
      this.refreshMenuSummary();
    }

    disarmResetProgress() {
      this.resetArmed = false;
      clearTimeout(this.resetArmTimer);
      const btn = document.getElementById('btn-reset-progress');
      if (btn) {
        btn.textContent = 'RESET PROGRESS';
        btn.classList.remove('armed');
      }
    }

    startLevel(levelNum) {
      WaveAudio.init();
      this.currentLevelNum = levelNum;
      this.level = WaveLevels.getLevel(levelNum);
      this.player = this.createEmptyPlayer();
      this.player.maxEnergy = this.level.maxEnergy;
      this.player.energy = this.level.maxEnergy;
      this.timeRemaining = this.level.timeLimit;
      this.elapsedTime = 0;
      this.lastCountdownSec = null;
      WaveAudio.setPaused(false);
      this.particles = [];
      this.popups = [];
      this.fireworks = [];
      this.shakeTime = 0;
      this.lightningAlpha = 0;
      this.keys = {};
      this.state = 'PLAYING';

      this.showScreen(null);
      this.hud.classList.remove('hidden');
      this.hudLevelNum.textContent = `LEVEL ${this.level.id}/10`;
      this.hudLevelName.textContent = this.level.name;

      this.hudEnergyCard.classList.toggle('hidden', !this.level.hasEnergy);
      this.hudSwitchCard.classList.toggle('hidden', !this.level.hasEnergy);
      if (this.touchSwitchBtn) this.touchSwitchBtn.classList.toggle('hidden', !this.level.hasEnergy);
      if (this.touchCarveBtn) this.touchCarveBtn.classList.toggle('hidden', !this.level.hasEnergy);

      this.showBanner(this.level.tutorialHint, 4.8);
      this.updateHud();
    }

    returnToMenu() {
      this.state = 'MENU';
      this.keys = {};
      WaveAudio.setPaused(false);
      this.hud.classList.add('hidden');
      this.refreshMenuSummary();
      this.showScreen('screen-menu');
    }

    togglePause() {
      this.keys = {};
      if (this.state === 'PLAYING') {
        this.state = 'PAUSED';
        WaveAudio.setPaused(true);
        document.getElementById('pause-level-info').textContent =
          `Level ${this.level.id} — ${this.level.name}`;
        this.showScreen('screen-pause');
      } else if (this.state === 'PAUSED') {
        this.state = 'PLAYING';
        WaveAudio.setPaused(false);
        this.showScreen(null);
      }
    }

    showBanner(text, duration = 2.8) {
      this.bannerTimer = duration;
      this.hudBanner.textContent = text;
      this.hudBanner.classList.remove('hidden');
    }

    addPopup(x, y, text, color = '#fde047') {
      this.popups.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
    }

    spawnSplash(x, y, count = 14, color = '#ecfeff', speedScale = 1) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const spd = (90 + Math.random() * 190) * speedScale;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd - 40,
          vy: Math.sin(angle) * spd,
          radius: 2 + Math.random() * 3.5,
          color,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9
        });
      }
    }

    triggerShake(mag = 8, duration = 0.28) {
      if (this.save && this.save.audio && this.save.audio.screenShake === false) return;
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    // --- PLAYER ACTIONS ---
    triggerJumpOrLaneUp() {
      const p = this.player;
      if (this.level.dualLanes && p.lane === 1 && p.laneSwitchCooldown <= 0) {
        p.lane = 0;
        p.laneSwitchCooldown = 0.26;
        p.jumpVel = -260;
        p.jumpOffset = -12;
        p.grounded = false;
        WaveAudio.playJump();
        this.spawnSplash(SURFER_SCREEN_X, p.y, 12, '#67e8f9');
        this.addPopup(SURFER_SCREEN_X, p.y - 50, 'UPPER LANE!', '#67e8f9');
        return;
      }
      if (p.grounded) {
        p.jumpVel = -470;
        p.grounded = false;
        WaveAudio.playJump();
        this.spawnSplash(SURFER_SCREEN_X, p.y, 10, '#ffffff');
      }
    }

    triggerLaneDown() {
      const p = this.player;
      if (this.level.dualLanes && p.lane === 0 && p.laneSwitchCooldown <= 0) {
        p.lane = 1;
        p.laneSwitchCooldown = 0.26;
        p.jumpOffset = -20;
        p.jumpVel = 180;
        p.grounded = false;
        WaveAudio.playSplash();
        this.addPopup(SURFER_SCREEN_X, p.y - 40, 'LOWER LANE!', '#38bdf8');
      }
    }

    triggerRecovery() {
      const p = this.player;
      if (p.recoverCooldown > 0) return;
      if (this.level.hasEnergy) {
        const cost = 18;
        if (p.energy < cost) {
          if (p.lowEnergyWarnCooldown <= 0) {
            WaveAudio.playLowEnergy();
            this.addPopup(SURFER_SCREEN_X, p.y - 60, 'LOW ENERGY!', '#f87171');
            p.lowEnergyWarnCooldown = 0.8;
          }
          return;
        }
        p.energy -= cost;
      }
      p.balance = p.balance + (50 - p.balance) * 0.72;
      p.balanceVel *= 0.15;
      p.recoverCooldown = 0.9;
      p.recoverFlashTimer = 0.45;
      WaveAudio.playRecover();
      this.spawnSplash(SURFER_SCREEN_X, p.y - 20, 16, '#38bdf8', 0.9);
      this.addPopup(SURFER_SCREEN_X, p.y - 68, 'RECOVER!', '#67e8f9');
    }

    triggerPowerCarve() {
      const p = this.player;
      if (!this.level.hasEnergy || p.carveTimer > 0) return;
      const cost = 12;
      if (p.energy < cost) {
        WaveAudio.playLowEnergy();
        this.addPopup(SURFER_SCREEN_X, p.y - 60, 'NEED 12 ENERGY!', '#f87171');
        return;
      }
      p.energy -= cost;
      p.carveTimer = 2.4;
      WaveAudio.playCarve();
      this.addPopup(SURFER_SCREEN_X, p.y - 70, 'POWER CARVE!', '#22d3ee');
    }

    tryActivateNearbySwitch() {
      if (!this.level || !this.level.switches.length) return;
      const p = this.player;
      let target = null;
      let bestDist = 190;
      for (const sw of this.level.switches) {
        if (sw.activated) continue;
        const dist = Math.abs(sw.x - p.worldX);
        if (dist < bestDist) {
          bestDist = dist;
          target = sw;
        }
      }
      if (target) {
        this.activateSwitch(target);
      }
    }

    activateSwitch(sw) {
      if (sw.activated) return;
      const p = this.player;
      if (this.level.hasEnergy) {
        const cost = 15;
        if (p.energy < cost) {
          if (p.lowEnergyWarnCooldown <= 0) {
            WaveAudio.playLowEnergy();
            this.addPopup(SURFER_SCREEN_X, p.y - 65, 'NEED 15 ENERGY!', '#f87171');
            p.lowEnergyWarnCooldown = 0.8;
          }
          return;
        }
        p.energy -= cost;
      }
      sw.activated = true;
      p.switchesActivated += 1;
      p.score += 250;
      p.activeSwitches[sw.type] = Math.max(p.activeSwitches[sw.type], sw.duration || 9);
      if (sw.isFinalSwitch) {
        p.finalSwitchActivated = true;
      }
      WaveAudio.playSwitch();
      this.triggerShake(5, 0.2);
      const swY = this.getWaveY(sw.x, this.time, sw.lane || 0) + sw.yOffset;
      const sx = SURFER_SCREEN_X + (sw.x - p.worldX);
      this.spawnSplash(sx, swY, 24, '#fde047', 1.2);
      this.addPopup(SURFER_SCREEN_X, p.y - 78, `${sw.label} +250`, '#fde047');
      this.showBanner(`SWITCH ACTIVATED: ${sw.label}!`, 2.4);
    }

    // --- WAVE MATHEMATICS ---
    getActiveWaveParams(worldX, levelOverride = null) {
      const lvl = levelOverride || this.level;
      let type = lvl.wave.type;
      let amp = lvl.wave.amplitude;
      let wavelength = lvl.wave.wavelength;
      let speed = lvl.wave.speed;
      let secondaryAmp = lvl.wave.secondaryAmp;
      let turbulence = lvl.wave.turbulence;

      if (lvl.segments) {
        for (const seg of lvl.segments) {
          if (worldX >= seg.start && worldX <= seg.end) {
            type = seg.type || type;
            if (seg.ampMul) amp *= seg.ampMul;
            if (seg.speedMul) speed *= seg.speedMul;
            break;
          }
        }
      }

      const sw = (!levelOverride && this.player) ? this.player.activeSwitches : null;
      if (sw) {
        if (sw.intensity > 0) {
          amp *= 0.56;
          secondaryAmp *= 0.5;
          turbulence *= 0.4;
        }
        if (sw.direction > 0) {
          speed = -Math.abs(speed) * 0.72;
        }
      }

      return { type, amp, wavelength, speed, secondaryAmp, turbulence };
    }

    getWaveY(worldX, t, lane = 0, levelOverride = null) {
      const lvl = levelOverride || this.level;
      const baseLine = lvl.dualLanes
        ? (lane === 0 ? CANVAS_H * 0.46 : CANVAS_H * 0.69)
        : CANVAS_H * 0.62;

      const p = this.getActiveWaveParams(worldX, lvl);
      const k = (Math.PI * 2) / p.wavelength;
      const phase = t * p.speed;

      let y = Math.sin(k * worldX - phase) * p.amp;
      y += Math.sin(k * 1.72 * worldX + phase * 0.65) * p.secondaryAmp;

      if (p.type === 'breaking') {
        // Steep asymmetrical front wave face
        y += Math.sin(2 * (k * worldX - phase) + 0.55) * (p.amp * 0.25);
      }
      if (p.turbulence > 0) {
        y += p.amp * p.turbulence * (
          0.48 * Math.sin(0.029 * worldX + t * 4.1) +
          0.34 * Math.cos(0.053 * worldX - t * 2.9)
        );
      }

      return baseLine + y;
    }

    getWaveSlope(worldX, t, lane = 0, levelOverride = null) {
      const dx = 5;
      return (this.getWaveY(worldX + dx, t, lane, levelOverride) - this.getWaveY(worldX - dx, t, lane, levelOverride)) / (dx * 2);
    }

    // --- MAIN UPDATE ---
    loop(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - (this.lastTimestamp || ts)) / 1000));
      this.lastTimestamp = ts;
      this.time += dt;

      if (this.state === 'MENU') {
        this.updateMenuBackground(dt);
      } else if (this.state === 'PLAYING') {
        this.updatePlaying(dt);
      } else if (this.state === 'WIPEOUT') {
        this.updateWipeout(dt);
      } else if (this.state === 'CHAMPION') {
        this.updateChampion(dt);
      }

      this.render();
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }

    updateMenuBackground(dt) {
      this.menuDemo.worldX += 195 * dt;
      this.updateBackdropElements(dt, 195, this.demoLevelMenu);
    }

    updateBackdropElements(dt, scrollSpeed, levelOverride = null) {
      const activeLvl = levelOverride || this.level;
      for (const c of this.clouds) {
        c.x -= (c.speed + scrollSpeed * 0.04) * dt;
        if (c.x < -180) c.x = CANVAS_W + 180;
      }
      for (const isl of this.islands) {
        isl.x -= scrollSpeed * 0.09 * dt;
        if (isl.x + isl.width < -60) isl.x = CANVAS_W + 140;
      }
      if (activeLvl && THEMES[activeLvl.theme].storm) {
        for (const r of this.rainDrops) {
          r.x -= 160 * dt;
          r.y += r.speed * dt;
          if (r.y > CANVAS_H) {
            r.y = -20;
            r.x = Math.random() * (CANVAS_W + 120);
          }
        }
        this.lightningCooldown -= dt;
        if (this.lightningCooldown <= 0) {
          this.lightningAlpha = 0.72;
          this.lightningCooldown = 3.2 + Math.random() * 4.5;
        }
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.4);
      }
    }

    updatePlaying(dt) {
      const p = this.player;
      const lvl = this.level;

      // Timers
      this.timeRemaining -= dt;
      this.elapsedTime += dt;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.triggerGameOver('TIME EXPIRED!', 'The countdown hit zero before you reached the finish zone.');
        return;
      }
      const ceilSec = Math.ceil(this.timeRemaining);
      if (ceilSec <= 5 && ceilSec !== this.lastCountdownSec) {
        this.lastCountdownSec = ceilSec;
        WaveAudio.playCountdownTick(ceilSec <= 2);
      }

      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) this.hudBanner.classList.add('hidden');
      }
      if (this.shakeTime > 0) this.shakeTime -= dt;

      p.recoverCooldown = Math.max(0, p.recoverCooldown - dt);
      p.recoverFlashTimer = Math.max(0, p.recoverFlashTimer - dt);
      p.carveTimer = Math.max(0, p.carveTimer - dt);
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.laneSwitchCooldown = Math.max(0, p.laneSwitchCooldown - dt);
      p.lowEnergyWarnCooldown = Math.max(0, p.lowEnergyWarnCooldown - dt);

      for (const k of Object.keys(p.activeSwitches)) {
        p.activeSwitches[k] = Math.max(0, p.activeSwitches[k] - dt);
      }

      // Crouch state (S / Down arrow)
      p.crouching = !!(this.keys['ArrowDown'] || this.keys['KeyS']) && p.grounded;

      // Forward wave speed & slope modulation
      const slope = this.getWaveSlope(p.worldX, this.time, p.lane);
      const slopeSpeedBonus = Math.max(-65, Math.min(95, slope * 65)); // riding down wave face accelerates
      const carveBonus = p.carveTimer > 0 ? 78 : 0;
      const crouchPenalty = p.crouching ? -24 : 0;
      const currentBonus = p.activeSwitches.current > 0 ? 32 : 0;
      const forwardSpeed = Math.max(150, lvl.baseSpeed + slopeSpeedBonus + carveBonus + crouchPenalty + currentBonus);

      p.worldX += forwardSpeed * dt;
      this.updateBackdropElements(dt, forwardSpeed);

      // Vertical jump & wave surface tracking
      const surfaceY = this.getWaveY(p.worldX, this.time, p.lane);
      if (!p.grounded) {
        p.jumpVel += 1350 * dt;
        p.jumpOffset += p.jumpVel * dt;
        if (p.jumpOffset >= 0) {
          p.jumpOffset = 0;
          p.jumpVel = 0;
          p.grounded = true;
          WaveAudio.playSplash();
          this.spawnSplash(SURFER_SCREEN_X, surfaceY, 12, '#ecfeff');
          // Slight landing jostle on steep waves
          p.balanceVel += slope * 26;
        }
      }
      p.y = surfaceY + p.jumpOffset;

      // Board tilt
      const targetTilt = p.grounded ? Math.atan(slope) : Math.max(-0.45, Math.min(0.45, p.jumpVel * 0.0007));
      p.tiltAngle += (targetTilt - p.tiltAngle) * Math.min(1, dt * 12);

      // Dynamic Balance Physics
      const waveParams = this.getActiveWaveParams(p.worldX);
      let driftScale = lvl.balanceDriftScale;
      if (p.crouching) driftScale *= (1 - lvl.crouchDampen);
      if (p.carveTimer > 0) driftScale *= 0.45;
      if (p.activeSwitches.intensity > 0) driftScale *= 0.65;

      const waveTorque = Math.tanh(slope) * 185 * driftScale;
      const chopJitter = waveParams.turbulence > 0
        ? Math.sin(this.time * 5.7 + p.worldX * 0.015) * 38 * waveParams.turbulence * driftScale
        : 0;
      const offCenterPull = (p.balance - 50) * 0.42 * driftScale;

      let inputForce = 0;
      if (this.keys['ArrowLeft'] || this.keys['KeyA']) inputForce -= lvl.controlPower * 2.45;
      if (this.keys['ArrowRight'] || this.keys['KeyD']) inputForce += lvl.controlPower * 2.45;

      p.balanceVel += (waveTorque + chopJitter + offCenterPull + inputForce) * dt;
      p.balanceVel *= Math.pow(0.06, dt); // smooth damping
      p.balance += p.balanceVel * dt;

      // Ambient ocean sound modulation
      WaveAudio.modulateAmbience(Math.min(1, Math.abs(slope) * 1.4 + (waveParams.amp / 100) * 0.5));

      // Surf trail particles
      if (p.grounded && Math.random() < 0.7) {
        this.particles.push({
          x: SURFER_SCREEN_X - 24,
          y: p.y + 4,
          vx: -90 - Math.random() * 60,
          vy: -15 - Math.random() * 35,
          radius: 2 + Math.random() * 2.8,
          color: p.carveTimer > 0 ? '#67e8f9' : '#ffffff',
          life: 0.35,
          maxLife: 0.35
        });
      }

      // Check balance failure
      if (p.balance <= 0 || p.balance >= 100) {
        p.balance = Math.max(0, Math.min(100, p.balance));
        this.beginWipeout('LOST BALANCE!', 'Your surfboard tilted past the critical balance limit.');
        return;
      }

      // Perfect balance reward & combo duration extension
      const isPerfect = p.balance >= 40 && p.balance <= 60;
      if (isPerfect) {
        p.perfectTime += dt;
        p.score += 24 * dt;
      }
      if (p.combo > 1) {
        const decayRate = isPerfect ? 0.55 : 1.0;
        p.comboTimer -= dt * decayRate;
        if (p.comboTimer <= 0) {
          p.combo = 1;
          p.comboStreak = 0;
          p.comboTimer = 0;
        }
      }

      // Update moving obstacles
      for (const ob of lvl.obstacles) {
        if (ob.vx) {
          ob.x += ob.vx * dt;
        }
      }

      // Collisions: Markers
      for (const m of lvl.markers) {
        if (m.collected) continue;
        if (lvl.dualLanes && m.lane !== p.lane) continue;
        const mx = SURFER_SCREEN_X + (m.x - p.worldX);
        const my = this.getWaveY(m.x, this.time, m.lane) + m.yOffset + Math.sin(this.time * 4 + m.glowPhase) * 5;
        const dx = mx - SURFER_SCREEN_X;
        const dy = my - (p.y - 24);
        if (Math.hypot(dx, dy) < m.radius + 26) {
          m.collected = true;
          p.markersCollected += 1;
          p.comboStreak += 1;
          p.combo = Math.min(10, p.combo + 1);
          p.maxCombo = Math.max(p.maxCombo, p.combo);
          p.comboTimer = 4.4;
          const pts = 100 * p.combo;
          p.score += pts;
          WaveAudio.playMarker(p.combo);
          this.spawnSplash(mx, my, 14, '#fde047', 0.8);
          this.addPopup(mx, my - 18, `+${pts}${p.combo > 1 ? ` x${p.combo}` : ''}`, '#fde047');

          if (lvl.hasEnergy && p.comboStreak % 3 === 0) {
            p.energy = Math.min(p.maxEnergy, p.energy + 10);
            this.addPopup(SURFER_SCREEN_X, p.y - 68, '+10 ENERGY (COMBO)', '#67e8f9');
          }
        }
      }

      // Collisions: Energy Pickups
      for (const ep of lvl.energyPickups) {
        if (ep.collected) continue;
        if (lvl.dualLanes && ep.lane !== p.lane) continue;
        const ex = SURFER_SCREEN_X + (ep.x - p.worldX);
        const ey = this.getWaveY(ep.x, this.time, ep.lane || 0) + ep.yOffset;
        if (Math.hypot(ex - SURFER_SCREEN_X, ey - (p.y - 26)) < 44) {
          ep.collected = true;
          p.energy = Math.min(p.maxEnergy, p.energy + ep.amount);
          p.score += 120;
          WaveAudio.playEnergy();
          this.spawnSplash(ex, ey, 14, '#22d3ee', 0.85);
          this.addPopup(ex, ey - 16, `+${ep.amount} ENERGY`, '#22d3ee');
        }
      }

      // Checkpoints
      for (const cp of lvl.checkpoints) {
        if (!cp.reached && p.worldX >= cp.x) {
          cp.reached = true;
          p.energy = Math.min(p.maxEnergy, p.energy + 20);
          p.score += 200;
          WaveAudio.playCheckpoint();
          this.addPopup(SURFER_SCREEN_X, p.y - 75, 'CHECKPOINT +20 ENERGY!', '#4ade80');
        }
      }

      // Switches (touch activation)
      for (const sw of lvl.switches) {
        if (sw.activated) continue;
        const sx = SURFER_SCREEN_X + (sw.x - p.worldX);
        const sy = this.getWaveY(sw.x, this.time, sw.lane || 0) + sw.yOffset;
        if (Math.hypot(sx - SURFER_SCREEN_X, sy - (p.y - 22)) < 44) {
          this.activateSwitch(sw);
        }
      }

      // Collisions: Obstacles
      const safeRouteOn = p.activeSwitches.saferoute > 0;
      for (const ob of lvl.obstacles) {
        if ((ob.clearedBySafeRoute || ob.calmedBySafeRoute) && safeRouteOn) continue;
        if (lvl.dualLanes && ob.lane !== undefined && ob.lane !== p.lane) continue;

        const ox = SURFER_SCREEN_X + (ob.x - p.worldX);
        if (ox < -100 || ox > CANVAS_W + 100) continue;
        const oy = this.getWaveY(ob.x, this.time, ob.lane || 0) + ob.yOffset;

        if (ob.type === 'current') {
          if (Math.abs(ox - SURFER_SCREEN_X) < ob.radius + 18 && p.grounded) {
            if (p.activeSwitches.current <= 0) {
              const push = ob.currentPush || 22;
              p.balanceVel += push * 2.4 * dt;
              p.worldX -= 70 * dt;
              if (lvl.hasEnergy && p.energy <= 0) {
                p.energyZeroTimer += dt * 2.2;
              }
            }
          }
          continue;
        }

        if (p.invulnTimer > 0) continue;

        const surferHitY = p.y - 16;
        const dist = Math.hypot(ox - SURFER_SCREEN_X, oy - surferHitY);
        const hitDist = ob.radius + 15;
        if (dist < hitDist) {
          this.handleObstacleHit(ob, ox, oy);
          if (this.state !== 'PLAYING') return;
        }
      }

      // Energy depletion check (fair grace window when stuck at 0 in L6–10)
      if (lvl.hasEnergy) {
        if (p.energy <= 0) {
          p.energyZeroTimer += dt;
          if (p.energyZeroTimer >= 4.5) {
            this.triggerGameOver('ENERGY DEPLETED!', 'You ran out of surfing energy for too long. Grab cyan Energy Orbs!');
            return;
          }
        } else {
          p.energyZeroTimer = 0;
        }
      }

      // Particles & Popups
      this.updateParticles(dt);

      // Finish line check
      if (p.worldX >= lvl.length) {
        this.handleFinishLine();
        return;
      }

      this.updateHud();
    }

    handleObstacleHit(ob, ox, oy) {
      const p = this.player;
      p.invulnTimer = 0.85;
      p.combo = 1;
      p.comboStreak = 0;
      p.comboTimer = 0;

      const dir = p.balance >= 50 ? 1 : -1;
      let shock = 22;
      if (ob.type === 'buoy') shock = 18;
      else if (ob.type === 'debris') shock = 22;
      else if (ob.type === 'rock') shock = 30;
      else if (ob.type === 'breaker') shock = p.crouching ? 14 : 32;
      else if (ob.type === 'mine') shock = 48;

      WaveAudio.playHit();
      this.triggerShake(ob.type === 'mine' ? 14 : 8, 0.3);
      this.spawnSplash(ox, oy, 20, ob.type === 'mine' ? '#fb7185' : '#ffffff', 1.15);

      if (ob.type === 'mine' && (p.balance < 32 || p.balance > 68)) {
        this.beginWipeout('COURSE FAILED!', 'Struck a sea mine while unstable!');
        return;
      }

      p.balance += dir * shock;
      p.balanceVel += dir * shock * 1.4;
      this.addPopup(SURFER_SCREEN_X, p.y - 60, `${ob.type.toUpperCase()} HIT!`, '#f87171');

      if (p.balance <= 0 || p.balance >= 100) {
        p.balance = Math.max(0, Math.min(100, p.balance));
        this.beginWipeout('LOST BALANCE!', `Collision with ${ob.type} knocked you off the board!`);
      }
    }

    beginWipeout(reason, detail) {
      this.state = 'WIPEOUT';
      this.keys = {};
      this.wipeoutReason = reason;
      this.wipeoutDetail = detail;
      this.player.wipeoutTimer = 0.95;
      WaveAudio.playWipeout();
      this.triggerShake(13, 0.4);
      this.spawnSplash(SURFER_SCREEN_X, this.player.y, 32, '#ecfeff', 1.35);
      this.updateHud();
    }

    updateWipeout(dt) {
      this.player.wipeoutTimer -= dt;
      this.updateParticles(dt);
      if (this.shakeTime > 0) this.shakeTime -= dt;
      if (this.player.wipeoutTimer <= 0) {
        this.triggerGameOver(this.wipeoutReason, this.wipeoutDetail);
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 420 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 42 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    handleFinishLine() {
      const p = this.player;
      const lvl = this.level;

      if (p.markersCollected < lvl.requiredMarkers) {
        this.triggerGameOver(
          'COURSE FAILED!',
          `Collected ${p.markersCollected}/${lvl.requiredMarkers} required markers before the finish!`
        );
        return;
      }
      if (lvl.requireEnergyRemaining && p.energy <= 0) {
        this.triggerGameOver('ENERGY DEPLETED!', 'Extreme Surf requires reaching the finish with remaining Energy!');
        return;
      }
      if (lvl.requireFinalSwitch && !p.finalSwitchActivated) {
        this.triggerGameOver('COURSE FAILED!', 'You must activate the FINAL TIDE GATE switch before finishing!');
        return;
      }

      // Compute final level bonuses
      const timeBonus = Math.round(this.timeRemaining * 35);
      const stabilityPct = Math.round(Math.max(0, 100 - Math.abs(p.balance - 50) * 2));
      const stabilityBonus = Math.round(stabilityPct * 4);
      const energyBonus = lvl.hasEnergy ? Math.round(p.energy * 6) : 0;
      const finalScore = Math.round(p.score) + timeBonus + stabilityBonus + energyBonus;

      // Compute 1-3 star rating
      const allMarkers = p.markersCollected >= lvl.markers.length;
      let stars = 1;
      if (allMarkers || (stabilityPct >= 75 && this.timeRemaining >= lvl.timeLimit * 0.2)) {
        stars = 2;
      }
      if (allMarkers && stabilityPct >= 75 && this.timeRemaining >= lvl.timeLimit * 0.2) {
        stars = 3;
      }

      // Save progress
      const prevBest = this.save.bestScores[lvl.id] || 0;
      const prevStats = this.save.levelStats[lvl.id] || {};
      const runTime = Number(this.elapsedTime.toFixed(1));
      if (finalScore > prevBest) {
        this.save.bestScores[lvl.id] = finalScore;
      }
      this.save.levelStats[lvl.id] = {
        score: Math.max(prevBest, finalScore),
        markers: Math.max(prevStats.markers || 0, p.markersCollected),
        maxCombo: Math.max(prevStats.maxCombo || 1, p.maxCombo),
        time: prevStats.time ? Math.min(prevStats.time, runTime) : runTime,
        stars: Math.max(prevStats.stars || 0, stars)
      };
      if (lvl.id >= this.save.unlockedLevel && lvl.id < WaveLevels.count) {
        this.save.unlockedLevel = lvl.id + 1;
      }
      this.writeSave();

      this.hud.classList.add('hidden');

      if (lvl.id === WaveLevels.count) {
        this.showChampionshipScreen();
      } else {
        this.state = 'VICTORY';
        WaveAudio.playVictory();
        document.getElementById('victory-level-name').textContent = `LEVEL ${lvl.id} — ${lvl.name}`;
        const starsEl = document.getElementById('vic-stars');
        if (starsEl) {
          starsEl.innerHTML = [1, 2, 3]
            .map((n) => `<span class="${n <= stars ? 'star-lit' : 'star-dim'}">★</span>`)
            .join('');
          starsEl.setAttribute('aria-label', `${stars} out of 3 stars`);
        }
        document.getElementById('vic-markers').textContent = `${p.markersCollected} / ${lvl.requiredMarkers}`;
        document.getElementById('vic-score').textContent = finalScore.toLocaleString();
        document.getElementById('vic-combo').textContent = `x${p.maxCombo}`;
        document.getElementById('vic-balance').textContent = `${stabilityPct}%`;
        document.getElementById('vic-energy').textContent = lvl.hasEnergy ? `${Math.round(p.energy)} / ${lvl.maxEnergy}` : 'N/A';
        document.getElementById('vic-time').textContent = `${this.elapsedTime.toFixed(1)}s`;
        this.showScreen('screen-victory');
      }
    }

    showChampionshipScreen() {
      this.state = 'CHAMPION';
      WaveAudio.playChampion();

      let totalScore = 0;
      let totalMarkers = 0;
      let highestCombo = 1;
      let totalTime = 0;
      for (let i = 1; i <= WaveLevels.count; i++) {
        const st = this.save.levelStats[i];
        if (st) {
          totalScore += st.score || 0;
          totalMarkers += st.markers || 0;
          highestCombo = Math.max(highestCombo, st.maxCombo || 1);
          totalTime += st.time || 0;
        }
      }

      document.getElementById('champ-score').textContent = totalScore.toLocaleString();
      document.getElementById('champ-markers').textContent = totalMarkers;
      document.getElementById('champ-combo').textContent = `x${highestCombo}`;
      document.getElementById('champ-time').textContent = `${totalTime.toFixed(1)}s`;
      this.showScreen('screen-champion');
    }

    updateChampion(dt) {
      this.menuDemo.worldX += 260 * dt;
      this.updateBackdropElements(dt, 260, this.demoLevelChampion);
      if (Math.random() < 0.08) {
        const fx = 180 + Math.random() * (CANVAS_W - 360);
        const fy = 100 + Math.random() * 200;
        const colors = ['#fde047', '#22d3ee', '#fb7185', '#4ade80'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < 22; i++) {
          const ang = (Math.PI * 2 * i) / 22;
          const spd = 80 + Math.random() * 140;
          this.fireworks.push({
            x: fx, y: fy,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            color: col, life: 1.0
          });
        }
      }
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        fw.vy += 120 * dt;
        fw.life -= dt;
        if (fw.life <= 0) this.fireworks.splice(i, 1);
      }
    }

    triggerGameOver(reason, detail) {
      this.state = 'GAMEOVER';
      this.keys = {};
      this.hud.classList.add('hidden');
      document.getElementById('gameover-reason').textContent = reason;
      document.getElementById('gameover-detail').textContent = detail;
      document.getElementById('go-level').textContent = `${this.level.id}/10`;
      document.getElementById('go-markers').textContent = `${this.player.markersCollected} / ${this.level.requiredMarkers}`;
      document.getElementById('go-score').textContent = Math.round(this.player.score).toLocaleString();
      document.getElementById('go-combo').textContent = `x${this.player.maxCombo}`;
      this.showScreen('screen-gameover');
    }

    // --- HUD UPDATES ---
    updateHud() {
      const p = this.player;
      const lvl = this.level;
      this.hudScore.textContent = Math.round(p.score).toLocaleString();
      this.hudTimer.textContent = `${this.timeRemaining.toFixed(1)}s`;
      this.hudTimerPill.classList.toggle('timer-warning', this.timeRemaining <= 10);

      this.hudMarkers.textContent = `${p.markersCollected} / ${lvl.requiredMarkers}`;
      this.hudCombo.textContent = `x${p.combo}`;
      this.hudComboPill.classList.toggle('combo-hot', p.combo >= 3);
      this.hudComboBar.style.width = `${p.combo > 1 ? Math.max(0, (p.comboTimer / 4.4) * 100) : 0}%`;

      const pct = Math.max(0, Math.min(100, (p.worldX / lvl.length) * 100));
      this.courseFill.style.width = `${pct}%`;
      this.coursePin.style.left = `${pct}%`;

      // Balance needle & badge
      const bal = Math.round(p.balance);
      this.hudBalanceNeedle.style.left = `${p.balance}%`;
      let stateText = `PERFECT (${bal})`;
      let stateClass = 'state-green';
      if (bal < 15 || bal > 85) {
        stateText = `CRITICAL (${bal})`;
        stateClass = 'state-red';
      } else if (bal < 26 || bal > 74) {
        stateText = `DANGEROUS (${bal})`;
        stateClass = 'state-orange';
      } else if (bal < 40 || bal > 60) {
        stateText = `UNSTABLE (${bal})`;
        stateClass = 'state-yellow';
      }
      this.hudBalanceState.textContent = stateText;
      this.hudBalanceState.className = `balance-badge ${stateClass}`;

      if (lvl.hasEnergy) {
        this.hudEnergyVal.textContent = `${Math.round(p.energy)} / ${p.maxEnergy}`;
        this.hudEnergyFill.style.width = `${(p.energy / p.maxEnergy) * 100}%`;
        this.hudEnergyCard.classList.toggle('energy-low', p.energy < 20);

        const activeNames = [];
        if (p.activeSwitches.intensity > 0) activeNames.push(`CALM ${p.activeSwitches.intensity.toFixed(0)}s`);
        if (p.activeSwitches.direction > 0) activeNames.push(`FLIP ${p.activeSwitches.direction.toFixed(0)}s`);
        if (p.activeSwitches.current > 0) activeNames.push(`JET ${p.activeSwitches.current.toFixed(0)}s`);
        if (p.activeSwitches.saferoute > 0) activeNames.push(`SAFE ${p.activeSwitches.saferoute.toFixed(0)}s`);

        if (activeNames.length > 0) {
          this.hudSwitchBadge.textContent = 'ACTIVE';
          this.hudSwitchStatus.textContent = activeNames.join(' • ');
        } else {
          this.hudSwitchBadge.textContent = 'READY';
          const nextSw = lvl.switches.find((s) => !s.activated && s.x > p.worldX - 80);
          const laneTag = nextSw && lvl.dualLanes ? (nextSw.lane === 1 ? ' [LOWER]' : ' [UPPER]') : '';
          this.hudSwitchStatus.textContent = nextSw
            ? `Next: ${nextSw.label}${laneTag} (${Math.max(0, Math.round((nextSw.x - p.worldX) / 10))}m)`
            : 'All course switches handled.';
        }
      }
    }

    // --- RENDERING ---
    render() {
      const ctx = this.ctx;
      ctx.save();

      if (this.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * this.shakeMag;
        const sy = (Math.random() - 0.5) * this.shakeMag;
        ctx.translate(sx, sy);
      }

      const activeLevel = this.state === 'MENU'
        ? this.demoLevelMenu
        : (this.state === 'CHAMPION' ? this.demoLevelChampion : (this.level || this.demoLevelMenu));

      const theme = THEMES[activeLevel.theme] || THEMES.tropical;

      this.drawSkyAndAtmosphere(ctx, theme);
      this.drawIslands(ctx, theme);

      if (this.state === 'MENU' || this.state === 'CHAMPION') {
        this.drawDemoOceanAndSurfer(ctx, theme, activeLevel);
        if (this.state === 'CHAMPION') this.drawFireworks(ctx);
      } else if (this.level) {
        this.drawGameplayScene(ctx, theme);
      }

      ctx.restore();
    }

    drawSkyAndAtmosphere(ctx, theme) {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.68);
      grad.addColorStop(0, theme.skyTop);
      grad.addColorStop(1, theme.skyBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Sun / Moon glow
      const sunX = CANVAS_W * 0.78;
      const sunY = theme.sunY;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 140);
      sunGlow.addColorStop(0, theme.sunColor);
      sunGlow.addColorStop(0.35, theme.sunColor + '88');
      sunGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.sunColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      ctx.fillStyle = theme.storm ? 'rgba(148, 163, 184, 0.35)' : 'rgba(255, 255, 255, 0.72)';
      for (const c of this.clouds) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.scale, c.scale);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.arc(26, -8, 32, 0, Math.PI * 2);
        ctx.arc(58, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Storm lightning flash
      if (theme.storm && this.lightningAlpha > 0) {
        ctx.fillStyle = `rgba(224, 242, 254, ${this.lightningAlpha * 0.45})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
    }

    drawIslands(ctx, theme) {
      const horizonY = CANVAS_H * 0.56;
      for (const isl of this.islands) {
        ctx.fillStyle = theme.island;
        ctx.beginPath();
        ctx.moveTo(isl.x, horizonY);
        ctx.quadraticCurveTo(isl.x + isl.width * 0.5, horizonY - isl.height, isl.x + isl.width, horizonY);
        ctx.closePath();
        ctx.fill();

        // Palm trees on islands
        for (let i = 0; i < isl.palms; i++) {
          const px = isl.x + isl.width * (0.28 + i * 0.18);
          const py = horizonY - isl.height * 0.52;
          this.drawPalmTree(ctx, px, py, 0.55);
        }
      }
    }

    drawPalmTree(ctx, x, y, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const sway = Math.sin(this.time * 2 + x * 0.02) * 5;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6 + sway * 0.4, -26, 12 + sway, -48);
      ctx.stroke();

      const tx = 12 + sway;
      const ty = -48;
      ctx.fillStyle = '#15803d';
      const angles = [-2.4, -1.6, -0.7, 0.3, 1.1];
      for (const a of angles) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(16, 0, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    drawWaveLayer(ctx, yBase, amp, wavelength, speed, color, phaseOffset = 0) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H);
      for (let x = 0; x <= CANVAS_W; x += 24) {
        const y = yBase + Math.sin((x + (this.player ? this.player.worldX * 0.35 : this.menuDemo.worldX * 0.35)) * (Math.PI * 2 / wavelength) - this.time * speed + phaseOffset) * amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.closePath();
      ctx.fill();
    }

    drawDemoOceanAndSurfer(ctx, theme, demoLevel) {
      this.drawWaveLayer(ctx, CANVAS_H * 0.57, 16, 480, 1.2, theme.farWave, 0.8);
      this.drawWaveLayer(ctx, CANVAS_H * 0.61, 22, 390, 1.6, theme.midWave, 2.1);

      const wx = this.menuDemo.worldX;
      this.drawPlayableWave(ctx, theme, wx, 0, 1, demoLevel);

      const sy = this.getWaveY(wx, this.time, 0, demoLevel);
      const slope = this.getWaveSlope(wx, this.time, 0, demoLevel);
      this.drawSurfer(ctx, SURFER_SCREEN_X, sy, Math.atan(slope), 50, false, false, false);
    }

    drawFireworks(ctx) {
      for (const fw of this.fireworks) {
        ctx.globalAlpha = Math.max(0, fw.life);
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    drawGameplayScene(ctx, theme) {
      const p = this.player;
      const lvl = this.level;

      // Far & mid parallax ocean layers
      this.drawWaveLayer(ctx, CANVAS_H * 0.55, 16, 480, 1.3, theme.farWave, 0.5);
      this.drawWaveLayer(ctx, CANVAS_H * 0.59, 22, 380, 1.8, theme.midWave, 1.7);

      if (lvl.dualLanes) {
        this.drawPlayableWave(ctx, theme, p.worldX, 0, 0.85);
        this.drawPlayableWave(ctx, theme, p.worldX, 1, 1.0);
        ctx.save();
        ctx.font = '800 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = p.lane === 0 ? '#fde047' : 'rgba(224,242,254,0.7)';
        ctx.fillText(p.lane === 0 ? '▶ UPPER CREST LANE [S/▼ DOWN]' : '  UPPER CREST LANE [W/▲ UP]', 22, CANVAS_H * 0.41);
        ctx.fillStyle = p.lane === 1 ? '#fde047' : 'rgba(224,242,254,0.7)';
        ctx.fillText(p.lane === 1 ? '▶ LOWER CHANNEL LANE [W/▲ UP]' : '  LOWER CHANNEL LANE [S/▼ DOWN]', 22, CANVAS_H * 0.64);
        ctx.restore();
      } else {
        this.drawPlayableWave(ctx, theme, p.worldX, 0, 1.0);
      }

      // Checkpoints
      for (const cp of lvl.checkpoints) {
        const cx = SURFER_SCREEN_X + (cp.x - p.worldX);
        if (cx < -80 || cx > CANVAS_W + 80) continue;
        const cy = this.getWaveY(cp.x, this.time, 0);
        this.drawCheckpointGate(ctx, cx, cy, cp.reached);
      }

      // Finish Zone
      const finishScreenX = SURFER_SCREEN_X + (lvl.length - p.worldX);
      if (finishScreenX < CANVAS_W + 200) {
        this.drawFinishZone(ctx, finishScreenX);
      }

      // Switches
      for (const sw of lvl.switches) {
        const sx = SURFER_SCREEN_X + (sw.x - p.worldX);
        if (sx < -100 || sx > CANVAS_W + 100) continue;
        const offLane = lvl.dualLanes && (sw.lane || 0) !== p.lane;
        const sy = this.getWaveY(sw.x, this.time, sw.lane || 0) + sw.yOffset;
        ctx.save();
        if (offLane) ctx.globalAlpha = 0.42;
        this.drawSwitchBeacon(ctx, sx, sy, sw, !offLane && Math.abs(sw.x - p.worldX) < 190);
        ctx.restore();
      }

      // Energy Pickups
      for (const ep of lvl.energyPickups) {
        if (ep.collected) continue;
        const ex = SURFER_SCREEN_X + (ep.x - p.worldX);
        if (ex < -60 || ex > CANVAS_W + 60) continue;
        const offLane = lvl.dualLanes && (ep.lane || 0) !== p.lane;
        const ey = this.getWaveY(ep.x, this.time, ep.lane || 0) + ep.yOffset + Math.sin(this.time * 5 + ep.x) * 5;
        ctx.save();
        if (offLane) ctx.globalAlpha = 0.38;
        this.drawEnergyOrb(ctx, ex, ey);
        ctx.restore();
      }

      // Markers
      for (const m of lvl.markers) {
        if (m.collected) continue;
        const mx = SURFER_SCREEN_X + (m.x - p.worldX);
        if (mx < -60 || mx > CANVAS_W + 60) continue;
        const offLane = lvl.dualLanes && (m.lane || 0) !== p.lane;
        const my = this.getWaveY(m.x, this.time, m.lane || 0) + m.yOffset + Math.sin(this.time * 4 + m.glowPhase) * 5;
        ctx.save();
        if (offLane) ctx.globalAlpha = 0.38;
        this.drawMarker(ctx, mx, my, m.isFinalPath);
        ctx.restore();
      }

      // Obstacles
      const safeRouteOn = p.activeSwitches.saferoute > 0;
      for (const ob of lvl.obstacles) {
        const ox = SURFER_SCREEN_X + (ob.x - p.worldX);
        if (ox < -100 || ox > CANVAS_W + 100) continue;
        const offLane = lvl.dualLanes && ob.lane !== undefined && ob.lane !== p.lane;
        const oy = this.getWaveY(ob.x, this.time, ob.lane || 0) + ob.yOffset;
        const faded = (ob.clearedBySafeRoute || ob.calmedBySafeRoute) && safeRouteOn;
        ctx.save();
        if (offLane && !faded) ctx.globalAlpha = 0.35;
        this.drawObstacle(ctx, ox, oy, ob, faded);
        ctx.restore();
      }

      // Surfer
      if (p.recoverFlashTimer > 0) {
        const prog = 1 - p.recoverFlashTimer / 0.45;
        ctx.save();
        ctx.strokeStyle = `rgba(103, 232, 249, ${(1 - prog) * 0.9})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(SURFER_SCREEN_X, p.y - 22, 24 + prog * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const blinkSkip = p.invulnTimer > 0 && Math.floor(this.time * 16) % 2 === 0;
      if (!blinkSkip) {
        this.drawSurfer(
          ctx,
          SURFER_SCREEN_X,
          p.y,
          p.tiltAngle,
          p.balance,
          p.crouching,
          p.carveTimer > 0,
          this.state === 'WIPEOUT'
        );
      }

      // Water particles
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Storm rain
      if (theme.storm) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (const r of this.rainDrops) {
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 5, r.y + r.len);
        }
        ctx.stroke();
      }

      // Score popups
      ctx.textAlign = 'center';
      ctx.font = '800 18px "Segoe UI", sans-serif';
      for (const pop of this.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = '#020617';
        ctx.fillText(pop.text, pop.x + 1.5, pop.y + 1.5);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // Low-energy depletion warning vignette
      if (lvl.hasEnergy && p.energy <= 0 && this.state === 'PLAYING') {
        const pulse = 0.25 + 0.18 * Math.sin(this.time * 10);
        const vig = ctx.createRadialGradient(
          CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.25,
          CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.65
        );
        vig.addColorStop(0, 'rgba(239, 68, 68, 0)');
        vig.addColorStop(1, `rgba(220, 38, 38, ${pulse})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const graceLeft = Math.max(0, 4.5 - p.energyZeroTimer).toFixed(1);
        ctx.fillStyle = '#fecaca';
        ctx.font = '900 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`ENERGY DEPLETED! RECHARGE IN ${graceLeft}s`, CANVAS_W * 0.5, 160);
      }
    }

    drawPlayableWave(ctx, theme, refWorldX, lane = 0, alpha = 1, levelOverride = null) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const points = [];
      for (let sx = 0; sx <= CANVAS_W; sx += 14) {
        const wx = refWorldX + (sx - SURFER_SCREEN_X);
        const wy = this.getWaveY(wx, this.time, lane, levelOverride);
        points.push({ sx, wy });
      }

      const topY = lane === 0 ? CANVAS_H * 0.38 : CANVAS_H * 0.58;
      const grad = ctx.createLinearGradient(0, topY, 0, CANVAS_H);
      grad.addColorStop(0, lane === 0 ? theme.mainTop : '#0ea5e9');
      grad.addColorStop(1, theme.mainBot);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_H);
      for (const pt of points) ctx.lineTo(pt.sx, pt.wy);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      // White foam crest line
      ctx.strokeStyle = 'rgba(236, 254, 255, 0.9)';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.sx, pt.wy);
        else ctx.lineTo(pt.sx, pt.wy);
      });
      ctx.stroke();

      // Inner cyan highlight
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.sx, pt.wy + 9);
        else ctx.lineTo(pt.sx, pt.wy + 9);
      });
      ctx.stroke();
      ctx.restore();
    }

    drawSurfer(ctx, x, y, tilt, balance, crouching, carving, wipingOut) {
      ctx.save();
      ctx.translate(x, y);

      if (wipingOut) {
        ctx.rotate(this.time * 12);
        ctx.translate(0, 12);
      } else {
        const balanceLean = ((balance - 50) / 50) * 0.28;
        ctx.rotate(tilt + balanceLean * 0.45);
      }

      // Power carve aura
      if (carving) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, -18, 42, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Surfboard
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(0, -9, 38, -2);
      ctx.quadraticCurveTo(0, 8, -36, 0);
      ctx.fill();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(28, -1);
      ctx.stroke();

      // Surfer character
      const kneeBend = crouching ? 10 : 0;
      const leanX = ((balance - 50) / 50) * 14;

      // Legs
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(-4 + leanX * 0.3, -15 + kneeBend * 0.5);
      ctx.lineTo(leanX * 0.5, -24 + kneeBend);
      ctx.moveTo(10, -2);
      ctx.lineTo(6 + leanX * 0.3, -15 + kneeBend * 0.5);
      ctx.lineTo(leanX * 0.5, -24 + kneeBend);
      ctx.stroke();

      // Torso (rashguard)
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(leanX * 0.5, -24 + kneeBend);
      ctx.lineTo(leanX, -42 + kneeBend);
      ctx.stroke();

      // Arms balancing dynamically
      const armTilt = ((balance - 50) / 50) * 10;
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(leanX, -39 + kneeBend);
      ctx.lineTo(leanX - 18, -36 + armTilt + kneeBend);
      ctx.moveTo(leanX, -39 + kneeBend);
      ctx.lineTo(leanX + 18, -36 - armTilt + kneeBend);
      ctx.stroke();

      // Head & hair
      ctx.fillStyle = '#fdba74';
      ctx.beginPath();
      ctx.arc(leanX + 2, -51 + kneeBend, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(leanX, -53 + kneeBend, 7, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawMarker(ctx, x, y, isFinalPath) {
      ctx.save();
      ctx.translate(x, y);
      const pulse = 1 + Math.sin(this.time * 6) * 0.12;
      ctx.scale(pulse, pulse);

      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
      glow.addColorStop(0, isFinalPath ? 'rgba(250, 204, 21, 0.95)' : 'rgba(103, 232, 249, 0.9)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isFinalPath ? '#fde047' : '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawEnergyOrb(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.95)');
      glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      ctx.moveTo(3, -12);
      ctx.lineTo(-7, 2);
      ctx.lineTo(0, 2);
      ctx.lineTo(-3, 12);
      ctx.lineTo(7, -2);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawSwitchBeacon(ctx, x, y, sw, isNear) {
      ctx.save();
      ctx.translate(x, y);
      const active = sw.activated;
      ctx.strokeStyle = active ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + Math.sin(this.time * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = active ? '#22c55e' : '#0284c7';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(active ? 'ON' : 'SW', 0, 4);

      if (!active) {
        ctx.fillStyle = isNear ? '#fde047' : '#bae6fd';
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.fillText(isNear ? `[E] ${sw.label}` : sw.label, 0, -30);
      }
      ctx.restore();
    }

    drawCheckpointGate(ctx, x, y, reached) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = reached ? '#4ade80' : '#facc15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, -90);
      ctx.stroke();

      ctx.fillStyle = reached ? '#22c55e' : '#eab308';
      ctx.beginPath();
      ctx.moveTo(0, -90);
      ctx.lineTo(36, -77);
      ctx.lineTo(0, -64);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawFinishZone(ctx, x) {
      const y = this.getWaveY(this.level.length, this.time, 0);
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.lineTo(0, -145);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-48, -172, 96, 30);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FINISH', 0, -152);
      if (this.player && x > SURFER_SCREEN_X) {
        const metersLeft = Math.max(0, Math.round((this.level.length - this.player.worldX) / 10));
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.fillText(`${metersLeft}m`, 0, -182);
      }
      ctx.restore();
    }

    drawObstacle(ctx, x, y, ob, faded) {
      ctx.save();
      ctx.translate(x, y);
      if (faded) ctx.globalAlpha = 0.22;

      if (ob.type === 'rock') {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(-24, 14);
        ctx.lineTo(-16, -18);
        ctx.lineTo(2, -24);
        ctx.lineTo(18, -12);
        ctx.lineTo(25, 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(-10, -16);
        ctx.lineTo(2, -24);
        ctx.lineTo(8, 0);
        ctx.closePath();
        ctx.fill();
      } else if (ob.type === 'buoy') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-10, -24, 20, 28);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -12, 20, 7);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -26, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === 'debris') {
        ctx.rotate(-0.15);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-24, -8, 48, 14);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.strokeRect(-24, -8, 48, 14);
      } else if (ob.type === 'mine') {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8 + this.time;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
          ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
          ctx.stroke();
        }
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === 'breaker') {
        ctx.fillStyle = 'rgba(236, 254, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(0, 0, 28, Math.PI * 0.9, Math.PI * 2.1);
        ctx.lineTo(18, 22);
        ctx.lineTo(-24, 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (ob.type === 'current') {
        const neutralized = this.player && this.player.activeSwitches.current > 0;
        ctx.strokeStyle = neutralized ? '#4ade80' : '#f43f5e';
        ctx.lineWidth = 3;
        for (let r = 14; r <= 34; r += 10) {
          ctx.beginPath();
          ctx.arc(0, 0, r, this.time * 4, this.time * 4 + Math.PI * 1.4);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    global.WaveRider = new WaveRiderGame();
  });
})(window);
