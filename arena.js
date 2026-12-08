/* ==========================================================================
   Interactive Anime Battle Arena & Character Choreography
   Renders 4 iconic anime-inspired fighters, 3 battlegrounds, and
   theme-reactive signature powers across Pastel, Dark, and Solar themes.
   ========================================================================== */

(function (global) {
  "use strict";

  const THEME_PALETTES = {
    pastel: {
      bg: [0.97, 0.90, 0.95],
      fog: [0.97, 0.90, 0.95],
      fogDensity: 0.015,
      rim: [1.0, 0.68, 0.86],
      floorMain: [0.94, 0.86, 0.93],
      floorAccent: [0.92, 0.45, 0.72],
      pillar: [0.88, 0.82, 0.96],
      foliage: [0.55, 0.85, 0.76],
      trunk: [0.68, 0.82, 0.72],
      stone: [0.87, 0.83, 0.91],
      shrineAccent: [0.96, 0.50, 0.72],
      ambientA: [1.0, 0.72, 0.86],
      ambientB: [0.64, 0.84, 1.0],
      powers: {
        kamehameha: [1.0, 0.56, 0.78],
        hollowPurple: [0.76, 0.56, 0.98],
        rasenshuriken: [0.52, 0.86, 1.0],
        dragonSlash: [0.46, 0.92, 0.82]
      }
    },
    dark: {
      bg: [0.035, 0.04, 0.09],
      fog: [0.035, 0.04, 0.09],
      fogDensity: 0.021,
      rim: [0.66, 0.38, 1.0],
      floorMain: [0.10, 0.11, 0.20],
      floorAccent: [0.65, 0.33, 0.96],
      pillar: [0.14, 0.16, 0.29],
      foliage: [0.09, 0.34, 0.30],
      trunk: [0.12, 0.22, 0.24],
      stone: [0.15, 0.16, 0.26],
      shrineAccent: [0.96, 0.24, 0.42],
      ambientA: [0.66, 0.33, 0.97],
      ambientB: [0.13, 0.83, 0.93],
      powers: {
        kamehameha: [0.14, 0.84, 0.96],
        hollowPurple: [0.72, 0.25, 0.98],
        rasenshuriken: [0.22, 0.75, 0.98],
        dragonSlash: [0.98, 0.25, 0.45]
      }
    },
    solar: {
      bg: [0.08, 0.055, 0.035],
      fog: [0.08, 0.055, 0.035],
      fogDensity: 0.018,
      rim: [1.0, 0.76, 0.22],
      floorMain: [0.18, 0.14, 0.09],
      floorAccent: [0.96, 0.62, 0.08],
      pillar: [0.24, 0.18, 0.11],
      foliage: [0.14, 0.56, 0.32],
      trunk: [0.26, 0.38, 0.18],
      stone: [0.27, 0.21, 0.14],
      shrineAccent: [0.96, 0.55, 0.10],
      ambientA: [0.98, 0.72, 0.16],
      ambientB: [0.12, 0.78, 0.54],
      powers: {
        kamehameha: [1.0, 0.76, 0.14],
        hollowPurple: [0.95, 0.42, 0.62],
        rasenshuriken: [0.15, 0.88, 0.62],
        dragonSlash: [1.0, 0.45, 0.12]
      }
    }
  };

  const FIGHTER_SPECS = {
    goku: {
      name: "Son Goku",
      gi: [0.96, 0.43, 0.10],
      accent: [0.12, 0.34, 0.82],
      skin: [0.98, 0.82, 0.70],
      hair: [0.10, 0.10, 0.13],
      aura: [1.0, 0.74, 0.22],
      style: "spiky",
      prop: "ki"
    },
    gojo: {
      name: "Satoru Gojo",
      gi: [0.12, 0.13, 0.20],
      accent: [0.62, 0.36, 0.98],
      skin: [0.98, 0.88, 0.84],
      hair: [0.94, 0.96, 1.0],
      aura: [0.58, 0.38, 1.0],
      style: "crown",
      prop: "infinity"
    },
    naruto: {
      name: "Naruto Uzumaki",
      gi: [0.98, 0.48, 0.12],
      accent: [0.14, 0.14, 0.18],
      skin: [0.98, 0.83, 0.70],
      hair: [0.99, 0.82, 0.22],
      aura: [0.22, 0.78, 1.0],
      style: "spiky",
      prop: "rasengan"
    },
    tanjiro: {
      name: "Tanjiro Kamado",
      gi: [0.10, 0.58, 0.42],
      accent: [0.12, 0.12, 0.15],
      skin: [0.97, 0.84, 0.74],
      hair: [0.38, 0.10, 0.14],
      aura: [0.16, 0.86, 0.76],
      style: "swept",
      prop: "katana"
    }
  };

  class AnimeArena {
    constructor(canvas, audio) {
      this.engine = new global.StageEngine(canvas);
      this.audio = audio;
      this.theme = "pastel";
      this.arena = "stadium";
      this.leftId = "goku";
      this.rightId = "gojo";
      this.autoBattle = true;

      this.time = 0;
      this.lastTs = performance.now();
      this.nextAutoAt = 2.0;
      this.autoIndex = 0;

      // Camera orbit state
      this.yaw = 0.22;
      this.pitch = 0.26;
      this.distance = 11.4;
      this.targetYaw = 0.22;
      this.targetPitch = 0.26;
      this.targetDistance = 11.4;
      this.shake = 0;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;

      // Active power effect state
      this.activeEffect = null;

      // Particle pool
      this.maxParticles = 420;
      this.particles = [];
      this.pPos = new Float32Array(this.maxParticles * 3);
      this.pCol = new Float32Array(this.maxParticles * 3);
      this.pSize = new Float32Array(this.maxParticles);

      this._initAmbientParticles();
      this._initEnvironmentData();
      this._bindCameraInput(canvas);
      this.setTheme(this.theme);
    }

    _initAmbientParticles() {
      this.particles = [];
      for (let i = 0; i < 160; i++) {
        this.particles.push({
          x: (Math.random() - 0.5) * 22,
          y: Math.random() * 9,
          z: (Math.random() - 0.5) * 22,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.2 + Math.random() * 0.5,
          vz: (Math.random() - 0.5) * 0.4,
          life: Math.random() * 10,
          maxLife: 10,
          size: 0.14 + Math.random() * 0.24,
          ambient: true,
          tint: i % 2
        });
      }
    }

    _initEnvironmentData() {
      // Pre-compute deterministic bamboo & tree positions for Jungle
      this.jungleItems = [];
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + (i % 3) * 0.12;
        const rad = 6.2 + (i % 4) * 1.9;
        this.jungleItems.push({
          x: Math.cos(ang) * rad,
          z: Math.sin(ang) * rad,
          h: 4.5 + (i % 5) * 1.15,
          isTree: i % 3 === 0,
          phase: i * 0.7
        });
      }
      // Floating shrine rocks
      this.shrineRocks = [];
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const rad = 5.6 + (i % 3) * 1.7;
        this.shrineRocks.push({
          x: Math.cos(ang) * rad,
          y: 0.7 + (i % 4) * 0.85,
          z: Math.sin(ang) * rad,
          s: 0.55 + (i % 3) * 0.35,
          phase: i * 0.9
        });
      }
    }

    _bindCameraInput(canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });
      window.addEventListener("pointermove", (e) => {
        if (!this.dragging) {
          // Subtle parallax tilt
          const nx = (e.clientX / window.innerWidth - 0.5) * 0.18;
          const ny = (e.clientY / window.innerHeight - 0.5) * 0.08;
          this.targetYaw = 0.22 + nx;
          this.targetPitch = 0.26 + ny;
          return;
        }
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.targetYaw -= dx * 0.006;
        this.targetPitch = Math.max(0.08, Math.min(0.85, this.targetPitch + dy * 0.005));
      });
      window.addEventListener("pointerup", () => {
        this.dragging = false;
      });
      canvas.addEventListener("wheel", (e) => {
        this.targetDistance = Math.max(7.2, Math.min(16.5, this.targetDistance + e.deltaY * 0.006));
      }, { passive: true });
    }

    setTheme(theme) {
      this.theme = THEME_PALETTES[theme] ? theme : "pastel";
      const p = THEME_PALETTES[this.theme];
      if (this.engine.ok) {
        this.engine.bgColor = p.bg;
        this.engine.fogColor = p.fog;
        this.engine.fogDensity = p.fogDensity;
      }
      this._burstParticles([0, 1.5, 0], p.ambientA, p.ambientB, 36, 4.5);
    }

    setArena(arena) {
      this.arena = arena;
      const p = THEME_PALETTES[this.theme];
      this._burstParticles([0, 0.8, 0], p.ambientB, p.ambientA, 42, 5.2);
    }

    setDuelist(charId) {
      if (!FIGHTER_SPECS[charId]) return;
      if (charId === this.leftId || charId === this.rightId) return;
      this.rightId = this.leftId;
      this.leftId = charId;
      const p = THEME_PALETTES[this.theme];
      this._burstParticles([-2.4, 1.4, 0], FIGHTER_SPECS[charId].aura, p.rim, 28, 3.5);
    }

    triggerPower(powerType, fromUser = true) {
      const p = THEME_PALETTES[this.theme];
      if (fromUser && this.audio) this.audio.playPower(powerType);

      if (powerType === "kamehameha" && this.leftId !== "goku" && this.rightId !== "goku") {
        this.leftId = "goku";
      } else if (powerType === "hollowPurple" && this.leftId !== "gojo" && this.rightId !== "gojo") {
        this.rightId = "gojo";
      } else if (powerType === "rasenshuriken" && this.leftId !== "naruto" && this.rightId !== "naruto") {
        this.leftId = "naruto";
      } else if (powerType === "dragonSlash" && this.leftId !== "tanjiro" && this.rightId !== "tanjiro") {
        this.rightId = "tanjiro";
      }

      const side = (powerType === "hollowPurple" || powerType === "dragonSlash") ? 1 : -1;
      this.activeEffect = {
        type: powerType,
        age: 0,
        duration: powerType === "clash" ? 2.4 : 1.75,
        side,
        color: p.powers[powerType] || p.ambientA,
        colorB: p.powers.hollowPurple
      };

      this.shake = powerType === "clash" ? 0.34 : 0.2;
      const origin = powerType === "clash" ? [0, 1.4, 0] : [side * 2.4, 1.4, 0];
      this._burstParticles(origin, this.activeEffect.color, p.rim, 48, 5.8);
    }

    _burstParticles(origin, colA, colB, count, speed) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length >= this.maxParticles) {
          // Replace oldest non-ambient particle
          const idx = this.particles.findIndex((pt) => !pt.ambient);
          if (idx >= 0) this.particles.splice(idx, 1);
          else break;
        }
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sp = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          x: origin[0],
          y: origin[1],
          z: origin[2],
          vx: Math.sin(phi) * Math.cos(theta) * sp,
          vy: Math.cos(phi) * sp * 0.75 + 0.8,
          vz: Math.sin(phi) * Math.sin(theta) * sp,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.8,
          size: 0.2 + Math.random() * 0.32,
          ambient: false,
          col: i % 2 === 0 ? colA : colB
        });
      }
    }

    start() {
      if (!this.engine.ok) return;
      const tick = (now) => {
        const dt = Math.min(0.05, (now - this.lastTs) / 1000);
        this.lastTs = now;
        this.update(dt);
        this.render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    update(dt) {
      this.time += dt;
      this.yaw += (this.targetYaw - this.yaw) * 0.08;
      this.pitch += (this.targetPitch - this.pitch) * 0.08;
      this.distance += (this.targetDistance - this.distance) * 0.08;
      this.shake = Math.max(0, this.shake - dt * 0.55);

      if (this.autoBattle && !this.activeEffect && this.time >= this.nextAutoAt) {
        const seq = ["kamehameha", "hollowPurple", "rasenshuriken", "dragonSlash", "clash"];
        const nextPower = seq[this.autoIndex % seq.length];
        this.autoIndex++;
        this.triggerPower(nextPower, false);
        this.nextAutoAt = this.time + 3.8;
      }

      if (this.activeEffect) {
        this.activeEffect.age += dt;
        if (this.activeEffect.age >= this.activeEffect.duration) {
          this.activeEffect = null;
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z += pt.vz * dt;
        if (pt.ambient) {
          if (this.theme === "pastel") {
            // Sakura petals drift downward gently & swirl
            pt.y -= 0.85 * dt;
            pt.x += Math.sin(this.time * 1.4 + i) * 0.45 * dt;
            if (pt.y < 0.1) pt.y = 8.8;
          } else {
            // Rising embers / energy motes
            if (pt.y > 9.0) {
              pt.y = 0.2;
              pt.x = (Math.random() - 0.5) * 20;
              pt.z = (Math.random() - 0.5) * 20;
            }
          }
        } else {
          pt.life += dt;
          pt.vx *= 0.96;
          pt.vy *= 0.96;
          pt.vz *= 0.96;
          if (pt.life >= pt.maxLife) {
            this.particles.splice(i, 1);
          }
        }
      }
    }

    _matTransform(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      const m = this.engine.tmpMat;
      global.Mat4.identity(m);
      global.Mat4.translate(m, m, [tx, ty, tz]);
      if (ry) global.Mat4.rotateY(m, m, ry);
      if (rx) global.Mat4.rotateX(m, m, rx);
      if (rz) global.Mat4.rotateZ(m, m, rz);
      global.Mat4.scale(m, m, [sx, sy, sz]);
      return m;
    }

    render() {
      const e = this.engine;
      const p = THEME_PALETTES[this.theme];
      const slowOrbit = this.dragging ? 0 : Math.sin(this.time * 0.22) * 0.24;
      const yaw = this.yaw + slowOrbit;

      const shakeX = (Math.random() - 0.5) * this.shake;
      const shakeY = (Math.random() - 0.5) * this.shake;

      const eye = [
        Math.sin(yaw) * Math.cos(this.pitch) * this.distance + shakeX,
        Math.sin(this.pitch) * this.distance + 1.1 + shakeY,
        Math.cos(yaw) * Math.cos(this.pitch) * this.distance
      ];
      e.beginFrame(eye, [0, 1.35, 0]);

      // 1. Render Selected Battleground
      if (this.arena === "stadium") this._drawStadium(p);
      else if (this.arena === "jungle") this._drawJungle(p);
      else this._drawShrine(p);

      // 2. Render Left & Right Anime Fighters
      const bobL = Math.sin(this.time * 3.1) * 0.08;
      const bobR = Math.sin(this.time * 3.1 + 1.8) * 0.08;
      const leapL = (this.activeEffect && (this.activeEffect.side === -1 || this.activeEffect.type === "clash"))
        ? Math.sin(Math.min(1, this.activeEffect.age * 2.2) * Math.PI) * 0.45 : 0;
      const leapR = (this.activeEffect && (this.activeEffect.side === 1 || this.activeEffect.type === "clash"))
        ? Math.sin(Math.min(1, this.activeEffect.age * 2.2) * Math.PI) * 0.45 : 0;

      this._drawFighter(this.leftId, -2.5, 0.25 + bobL + leapL, 0.2, 1, p);
      this._drawFighter(this.rightId, 2.5, 0.25 + bobR + leapR, -0.2, -1, p);

      // 3. Render Active Signature Power VFX
      if (this.activeEffect) this._drawPowerFX(p);

      // 4. Render Additive Particles
      const count = Math.min(this.maxParticles, this.particles.length);
      for (let i = 0; i < count; i++) {
        const pt = this.particles[i];
        this.pPos[i * 3] = pt.x;
        this.pPos[i * 3 + 1] = pt.y;
        this.pPos[i * 3 + 2] = pt.z;
        const c = pt.ambient ? (pt.tint ? p.ambientA : p.ambientB) : pt.col;
        const fade = pt.ambient ? 0.85 : Math.max(0, 1 - pt.life / pt.maxLife);
        this.pCol[i * 3] = c[0] * fade;
        this.pCol[i * 3 + 1] = c[1] * fade;
        this.pCol[i * 3 + 2] = c[2] * fade;
        this.pSize[i] = pt.size * (pt.ambient ? 1 : 0.7 + fade * 0.9);
      }
      e.drawParticles(this.pPos, this.pCol, this.pSize, count);
    }

    _drawStadium(p) {
      const e = this.engine;
      // Main fighting ring platform
      e.drawMesh("cylinder", this._matTransform(0, -0.25, 0, 0, 0, 0, 10.6, 0.5, 10.6), p.floorMain, p.rim, 0.05);
      // Glowing outer energy ring
      e.drawMesh("torus", this._matTransform(0, 0.04, 0, 0, this.time * 0.2, 0, 9.6, 0.6, 9.6), p.floorAccent, p.rim, 0.65);
      e.drawMesh("torus", this._matTransform(0, 0.03, 0, 0, -this.time * 0.35, 0, 5.2, 0.45, 5.2), p.ambientB, p.rim, 0.55);

      // 8 Stadium Pillars & Tiered Bleachers
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const px = Math.cos(a) * 6.8;
        const pz = Math.sin(a) * 6.8;
        e.drawMesh("cylinder", this._matTransform(px, 1.9, pz, 0, 0, 0, 0.55, 3.8, 0.55), p.pillar, p.rim, 0.08);
        e.drawMesh("sphere", this._matTransform(px, 4.05, pz, 0, 0, 0, 0.75, 0.75, 0.75), p.floorAccent, p.rim, 0.75);
        // Spotlight beam cone
        e.drawMesh("cone", this._matTransform(px * 0.84, 2.3, pz * 0.84, 0.35, -a, 0, 1.4, 3.6, 1.4), p.ambientB, p.rim, 0.5, 0.14);
      }

      // Colosseum outer wall blocks
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const bx = Math.cos(a) * 8.9;
        const bz = Math.sin(a) * 8.9;
        e.drawMesh("box", this._matTransform(bx, 0.75, bz, 0, -a, 0, 1.3, 1.8, 2.8), p.stone, p.rim, 0.04);
      }
    }

    _drawJungle(p) {
      const e = this.engine;
      // Mossy earth ground & stone battle clearing
      e.drawMesh("cylinder", this._matTransform(0, -0.3, 0, 0, 0, 0, 22, 0.6, 22), p.foliage, p.rim, 0.02);
      e.drawMesh("cylinder", this._matTransform(0, -0.02, 0, 0, 0, 0, 8.6, 0.25, 8.6), p.stone, p.rim, 0.04);
      e.drawMesh("torus", this._matTransform(0, 0.12, 0, 0, this.time * 0.25, 0, 6.4, 0.35, 6.4), p.ambientB, p.rim, 0.45);

      // Bamboo stalks & towering jungle trees
      for (let i = 0; i < this.jungleItems.length; i++) {
        const item = this.jungleItems[i];
        const sway = Math.sin(this.time * 1.3 + item.phase) * 0.05;
        if (item.isTree) {
          e.drawMesh("cylinder", this._matTransform(item.x, item.h * 0.42, item.z, sway, 0, 0, 0.7, item.h * 0.85, 0.7), p.trunk, p.rim, 0.02);
          e.drawMesh("cone", this._matTransform(item.x, item.h * 0.82, item.z, sway, 0, 0, 3.2, 2.4, 3.2), p.foliage, p.rim, 0.1);
          e.drawMesh("cone", this._matTransform(item.x, item.h * 1.05, item.z, sway, 0, 0, 2.3, 2.0, 2.3), p.foliage, p.rim, 0.14);
        } else {
          // Segmented bamboo stalk
          e.drawMesh("cylinder", this._matTransform(item.x, item.h * 0.5, item.z, sway, 0, sway * 0.8, 0.26, item.h, 0.26), p.trunk, p.rim, 0.06);
          e.drawMesh("sphere", this._matTransform(item.x, item.h * 0.96, item.z, 0, 0, 0, 1.3, 0.75, 1.3), p.foliage, p.rim, 0.12);
        }
      }

      // Ancient mossy stone monoliths
      e.drawMesh("box", this._matTransform(-4.6, 1.1, -3.8, 0.08, 0.4, 0, 1.1, 2.4, 0.9), p.stone, p.rim, 0.05);
      e.drawMesh("box", this._matTransform(4.8, 0.95, -3.5, -0.06, -0.5, 0, 1.2, 2.0, 0.9), p.stone, p.rim, 0.05);
    }

    _drawShrine(p) {
      const e = this.engine;
      // Floating stone platform
      e.drawMesh("cylinder", this._matTransform(0, -0.2, 0, 0, 0, 0, 9.5, 0.45, 9.5), p.stone, p.rim, 0.05);
      e.drawMesh("torus", this._matTransform(0, 0.06, 0, 0, this.time * 0.3, 0, 8.2, 0.45, 8.2), p.shrineAccent, p.rim, 0.65);

      // Torii Gate in background
      e.drawMesh("cylinder", this._matTransform(-2.1, 2.2, -4.4, 0, 0, 0, 0.36, 4.4, 0.36), p.shrineAccent, p.rim, 0.28);
      e.drawMesh("cylinder", this._matTransform(2.1, 2.2, -4.4, 0, 0, 0, 0.36, 4.4, 0.36), p.shrineAccent, p.rim, 0.28);
      e.drawMesh("box", this._matTransform(0, 4.25, -4.4, 0, 0, 0, 5.8, 0.38, 0.5), p.shrineAccent, p.rim, 0.35);
      e.drawMesh("box", this._matTransform(0, 3.55, -4.4, 0, 0, 0, 4.7, 0.24, 0.35), p.floorAccent, p.rim, 0.35);

      // Orbiting celestial halo overhead
      e.drawMesh("torus", this._matTransform(0, 5.4, -1.5, 0.65, this.time * 0.45, 0.2, 4.8, 0.25, 4.8), p.ambientB, p.rim, 0.8);

      // Floating rocks
      for (const rk of this.shrineRocks) {
        const hover = Math.sin(this.time * 1.4 + rk.phase) * 0.32;
        e.drawMesh("box", this._matTransform(rk.x, rk.y + hover, rk.z, rk.phase, this.time * 0.3, 0, rk.s, rk.s * 1.2, rk.s), p.stone, p.rim, 0.08);
      }
    }

    _drawFighter(charId, x, y, z, facing, p) {
      const e = this.engine;
      const spec = FIGHTER_SPECS[charId] || FIGHTER_SPECS.goku;
      const yaw = facing > 0 ? 1.35 : -1.35;
      const isCharging = this.activeEffect && (
        this.activeEffect.type === "clash" ||
        (this.activeEffect.side === facing)
      );
      const armRaise = isCharging ? 0.95 : Math.sin(this.time * 3.1 + facing) * 0.15;

      // Ground Ki Aura Ring
      const auraPulse = 1.45 + Math.sin(this.time * 6) * 0.18 + (isCharging ? 0.5 : 0);
      e.drawMesh("torus", this._matTransform(x, 0.08, z, 0, this.time * 2.4 * facing, 0, auraPulse, 0.55, auraPulse), spec.aura, p.rim, 0.85, 0.72);

      // Legs
      e.drawMesh("cylinder", this._matTransform(x - 0.18 * facing, y + 0.45, z + 0.15, 0.12, yaw, 0, 0.24, 0.85, 0.24), spec.accent, p.rim);
      e.drawMesh("cylinder", this._matTransform(x + 0.18 * facing, y + 0.45, z - 0.15, -0.12, yaw, 0, 0.24, 0.85, 0.24), spec.accent, p.rim);

      // Torso
      e.drawMesh("cylinder", this._matTransform(x, y + 1.18, z, 0, yaw, 0, 0.56, 0.86, 0.38), spec.gi, p.rim, 0.06);
      // Belt / Sash
      e.drawMesh("cylinder", this._matTransform(x, y + 0.86, z, 0, yaw, 0, 0.58, 0.18, 0.40), spec.accent, p.rim, 0.12);

      // Arms (extending forward when casting powers!)
      const reach = isCharging ? 0.48 : 0.12;
      e.drawMesh("cylinder", this._matTransform(x + facing * (0.25 + reach), y + 1.28 + armRaise * 0.18, z + 0.28, 0, yaw, -1.2 + armRaise, 0.19, 0.68, 0.19), spec.skin, p.rim);
      e.drawMesh("cylinder", this._matTransform(x + facing * (0.25 + reach), y + 1.28 + armRaise * 0.18, z - 0.28, 0, yaw, -1.2 + armRaise, 0.19, 0.68, 0.19), spec.skin, p.rim);

      // Head
      e.drawMesh("sphere", this._matTransform(x, y + 1.85, z, 0, yaw, 0, 0.48, 0.52, 0.46), spec.skin, p.rim);

      // Anime Signature Hair & Features
      const hairCol = (this.theme === "pastel" && charId === "goku") ? [1.0, 0.62, 0.82] : spec.hair;
      if (spec.style === "spiky") {
        for (let s = 0; s < 5; s++) {
          const ang = -0.7 + s * 0.35;
          e.drawMesh("cone", this._matTransform(x - facing * 0.08, y + 2.15, z + (s - 2) * 0.11, ang, 0, facing * 0.45, 0.24, 0.48, 0.24), hairCol, p.rim, charId === "goku" && this.theme === "pastel" ? 0.3 : 0.05);
        }
      } else if (spec.style === "crown") {
        // Gojo blindfold + spiky white crown
        e.drawMesh("cylinder", this._matTransform(x + facing * 0.04, y + 1.88, z, 0, yaw, 0, 0.49, 0.16, 0.47), [0.06, 0.06, 0.09], p.rim);
        for (let s = 0; s < 5; s++) {
          e.drawMesh("cone", this._matTransform(x, y + 2.18, z + (s - 2) * 0.1, (s - 2) * 0.25, 0, 0, 0.22, 0.42, 0.22), hairCol, p.rim, 0.15);
        }
      } else {
        // Tanjiro swept hair + checkered haori shoulder accents
        e.drawMesh("sphere", this._matTransform(x - facing * 0.06, y + 1.96, z, 0, yaw, 0, 0.50, 0.42, 0.48), hairCol, p.rim);
        e.drawMesh("box", this._matTransform(x, y + 1.24, z, 0, yaw, 0, 0.66, 0.62, 0.52), spec.gi, p.rim, 0.06);
      }

      // Character Signature Props
      if (spec.prop === "infinity") {
        const orbA = this.time * 2.6;
        e.drawMesh("sphere", this._matTransform(x + Math.cos(orbA) * 0.75, y + 1.65, z + Math.sin(orbA) * 0.75, 0, 0, 0, 0.24, 0.24, 0.24), [0.18, 0.76, 1.0], p.rim, 0.9);
        e.drawMesh("sphere", this._matTransform(x - Math.cos(orbA) * 0.75, y + 1.65, z - Math.sin(orbA) * 0.75, 0, 0, 0, 0.24, 0.24, 0.24), [0.98, 0.24, 0.46], p.rim, 0.9);
      } else if (spec.prop === "rasengan") {
        e.drawMesh("sphere", this._matTransform(x + facing * 0.72, y + 1.32, z + 0.22, 0, 0, 0, 0.34, 0.34, 0.34), p.powers.rasenshuriken, p.rim, 0.95);
      } else if (spec.prop === "katana") {
        const slashSpin = isCharging ? Math.sin(this.time * 18) * 0.9 : 0.25;
        e.drawMesh("box", this._matTransform(x + facing * 0.85, y + 1.38, z + 0.24, slashSpin, 0, -0.55 * facing, 1.45, 0.07, 0.05), p.powers.dragonSlash, p.rim, 0.88);
      }
    }

    _drawPowerFX(p) {
      const e = this.engine;
      const fx = this.activeEffect;
      const t = fx.age / fx.duration;
      const col = fx.color;

      if (fx.type === "kamehameha") {
        const dir = fx.side;
        const beamLen = Math.min(1, t * 2.6) * 7.2;
        const pulse = 0.65 + Math.sin(this.time * 28) * 0.14;
        const cx = dir * 1.9 - dir * (beamLen * 0.5);
        // Core energy beam + outer glow beam
        e.drawMesh("cylinder", this._matTransform(cx, 1.38, 0, 0, 0, Math.PI / 2, pulse * 0.55, beamLen, pulse * 0.55), [1, 1, 1], col, 1.0);
        e.drawMesh("cylinder", this._matTransform(cx, 1.38, 0, 0, 0, Math.PI / 2, pulse * 1.25, beamLen, pulse * 1.25), col, p.rim, 0.85, 0.48);
        // Shockwave rings traveling along beam
        for (let r = 0; r < 3; r++) {
          const rx = dir * 1.7 - dir * (((t * 2.2 + r * 0.33) % 1) * beamLen);
          e.drawMesh("torus", this._matTransform(rx, 1.38, 0, 0, 0, Math.PI / 2, 1.4 + r * 0.35, 0.6, 1.4 + r * 0.35), col, p.rim, 0.9, 0.65);
        }
      } else if (fx.type === "hollowPurple") {
        const px = fx.side * (1.8 - t * 4.2);
        const radius = 0.7 + Math.sin(t * Math.PI) * 1.35;
        e.drawMesh("sphere", this._matTransform(px, 1.55, 0, 0, 0, 0, radius, radius, radius), col, p.rim, 0.95);
        e.drawMesh("torus", this._matTransform(px, 1.55, 0, this.time * 4, this.time * 3, 0, radius * 1.9, 0.7, radius * 1.9), p.ambientB, p.rim, 0.9, 0.72);
        e.drawMesh("torus", this._matTransform(px, 1.55, 0, -this.time * 3, 0, this.time * 4, radius * 2.3, 0.6, radius * 2.3), col, p.rim, 0.85, 0.52);
      } else if (fx.type === "rasenshuriken") {
        const px = fx.side * (1.7 - t * 4.1);
        const spin = this.time * 24;
        e.drawMesh("sphere", this._matTransform(px, 1.45, 0, 0, 0, 0, 0.65, 0.65, 0.65), [1, 1, 1], col, 0.95);
        e.drawMesh("torus", this._matTransform(px, 1.45, 0, 0.15, spin, 0, 2.2, 0.6, 2.2), col, p.rim, 0.9, 0.75);
        e.drawMesh("box", this._matTransform(px, 1.45, 0, 0, spin, 0, 2.8, 0.08, 0.42), col, p.rim, 0.9, 0.65);
        e.drawMesh("box", this._matTransform(px, 1.45, 0, 0, spin + Math.PI / 2, 0, 2.8, 0.08, 0.42), col, p.rim, 0.9, 0.65);
      } else if (fx.type === "dragonSlash") {
        const arcScale = 1.6 + t * 3.8;
        e.drawMesh("torus", this._matTransform(0, 1.45, 0, 0.4, t * 5, 0.5, arcScale, 0.8, arcScale), col, p.rim, 0.95, 0.72);
        e.drawMesh("torus", this._matTransform(0, 1.55, 0, -0.4, -t * 4, -0.4, arcScale * 0.8, 0.7, arcScale * 0.8), p.ambientA, p.rim, 0.9, 0.65);
      } else if (fx.type === "clash") {
        const grow = Math.min(1, t * 2.2);
        // Left & Right beams meeting at center
        e.drawMesh("cylinder", this._matTransform(-1.25 * grow, 1.4, 0, 0, 0, Math.PI / 2, 0.55, 2.5 * grow, 0.55), p.powers.kamehameha, p.rim, 0.95);
        e.drawMesh("cylinder", this._matTransform(1.25 * grow, 1.4, 0, 0, 0, Math.PI / 2, 0.55, 2.5 * grow, 0.55), p.powers.hollowPurple, p.rim, 0.95);
        // Center clash singularity dome + shockwave rings
        const coreR = 0.8 + Math.sin(this.time * 24) * 0.25 + Math.sin(t * Math.PI) * 1.1;
        e.drawMesh("sphere", this._matTransform(0, 1.4, 0, 0, 0, 0, coreR, coreR, coreR), [1, 1, 1], p.rim, 1.0);
        e.drawMesh("sphere", this._matTransform(0, 1.4, 0, 0, 0, 0, coreR * 1.65, coreR * 1.65, coreR * 1.65), col, p.rim, 0.85, 0.35);
        e.drawMesh("torus", this._matTransform(0, 0.15, 0, 0, this.time * 5, 0, 1.5 + t * 7.5, 0.8, 1.5 + t * 7.5), p.ambientB, p.rim, 0.9, 0.65 * (1 - t));
      }
    }
  }

  global.AnimeArena = AnimeArena;
})(window);
