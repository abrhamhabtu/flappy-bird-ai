import "./styles.css";

const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");

const ui = {
  liveDot: document.querySelector("#live-dot"),
  statusEyebrow: document.querySelector("#status-eyebrow"),
  playerModeButton: document.querySelector("#player-mode-button"),
  aiModeButton: document.querySelector("#ai-mode-button"),
  soundToggle: document.querySelector("#sound-toggle"),
  soundIconOn: document.querySelector("#sound-icon-on"),
  soundIconOff: document.querySelector("#sound-icon-off"),
  soundLabel: document.querySelector("#sound-label"),
  infoToggle: document.querySelector("#info-toggle"),
  visionToggle: document.querySelector("#vision-toggle"),
  speedToggle: document.querySelector("#speed-toggle"),
  modeLabel: document.querySelector("#mode-label"),
  modeHint: document.querySelector("#mode-hint"),
  parameterSlider: document.querySelector("#parameter-slider"),
  parameterLabel: document.querySelector("#parameter-label"),
  networkShape: document.querySelector("#network-shape"),
  archFormula: document.querySelector("#arch-formula"),
  archExplain: document.querySelector("#arch-explain"),
  generation: document.querySelector("#generation-stat"),
  playerScore: document.querySelector("#player-score-stat"),
  aiScore: document.querySelector("#ai-score-stat"),
  playerBestScore: document.querySelector("#player-best-score-stat"),
  aiBestScore: document.querySelector("#ai-best-score-stat"),
  reward: document.querySelector("#reward-stat"),
  entropy: document.querySelector("#entropy-stat"),
  learningRate: document.querySelector("#lr-stat"),
  telemetrySubtitle: document.querySelector("#telemetry-subtitle"),
  telemetryStatusPill: document.querySelector("#telemetry-status-pill"),
  telemetryMode: document.querySelector("#telemetry-mode"),
  telemetryModel: document.querySelector("#telemetry-model"),
  telemetryGeneration: document.querySelector("#telemetry-generation"),
  telemetryRuns: document.querySelector("#telemetry-runs"),
  telemetryEvalAvg: document.querySelector("#telemetry-eval-avg"),
  telemetryEvalDelta: document.querySelector("#telemetry-eval-delta"),
  telemetryPopAvg: document.querySelector("#telemetry-pop-avg"),
  telemetryBestAvg: document.querySelector("#telemetry-best-avg"),
  telemetryLastScore: document.querySelector("#telemetry-last-score"),
  telemetryBestScore: document.querySelector("#telemetry-best-score"),
  telemetryWarmStart: document.querySelector("#telemetry-warm-start"),
  telemetrySigma: document.querySelector("#telemetry-sigma"),
  telemetryPreviewFlap: document.querySelector("#telemetry-preview-flap"),
  flapMeterFill: document.querySelector("#flap-meter-fill"),
  telemetryEvalCaption: document.querySelector("#telemetry-eval-caption"),
  netVisCaption: document.querySelector("#net-vis-caption"),
  evalChart: document.querySelector("#eval-chart"),
  netCanvas: document.querySelector("#net-canvas"),
  hudDot: document.querySelector("#hud-dot"),
  hudGen: document.querySelector("#hud-gen"),
  hudParams: document.querySelector("#hud-params"),
  hudAlive: document.querySelector("#hud-alive"),
  hudActionBadge: document.querySelector("#hud-action-badge"),
  narratorText: document.querySelector("#narrator-text"),
  birdSwatches: Array.from(document.querySelectorAll(".bird-swatch")),
  levelPills: Array.from(document.querySelectorAll(".level-pill")),
  modal: document.querySelector("#explainer-modal"),
  modalClose: document.querySelector("#modal-close"),
  modalTitle: document.querySelector("#modal-title"),
  modalContent: document.querySelector("#modal-content"),
  topicTabs: Array.from(document.querySelectorAll(".topic-tab")),
};

const GAME = {
  width: 288,
  height: 512,
  floorHeight: 112,
  pipeWidth: 52,
  basePipeGap: 112,
  minPipeGap: 92,
  pipeSpacing: 168,
  scrollSpeed: 118,
  gravity: 980,
  flapImpulse: -290,
  birdX: 68,
  birdW: 34,
  birdH: 24,
  fixedDt: 1 / 60,
};

const RENDER_SCALE = 2;
canvas.width = GAME.width * RENDER_SCALE;
canvas.height = GAME.height * RENDER_SCALE;
ctx.imageSmoothingEnabled = true;

function setupHiDPICanvas(el, cssW, cssH) {
  const surface = { el, ctx: el.getContext("2d"), width: cssW, height: cssH, dpr: 1 };
  syncCanvasSurface(surface);
  return surface;
}

function syncCanvasSurface(surface) {
  const rect = surface.el.getBoundingClientRect();
  const cssW = Math.max(120, Math.round(rect.width || surface.width));
  const cssH = Math.max(80, Math.round(rect.height || surface.height));
  const dpr = Math.min(window.devicePixelRatio || 2, 2);
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (surface.el.width !== targetW || surface.el.height !== targetH) {
    surface.el.width = targetW;
    surface.el.height = targetH;
  }
  surface.width = cssW;
  surface.height = cssH;
  surface.dpr = dpr;
  surface.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  surface.ctx.imageSmoothingEnabled = true;
}

const evalChartSurface = setupHiDPICanvas(ui.evalChart, 290, 104);
const netCanvasSurface = setupHiDPICanvas(ui.netCanvas, 290, 108);

const SPEED_PRESETS = [
  { label: "Speed: 1×", steps: 12 },
  { label: "Speed: 2×", steps: 24 },
  { label: "Speed: 4×", steps: 48 },
];

const BIRD_STYLES = {
  classic: { name: "Classic Cute", trail: "#fff8dc", feathers: ["#fde047", "#facc15", "#f59e0b", "#fffbeb"] },
  cyber: { name: "Cyber Pilot", trail: "#38bdf8", feathers: ["#38bdf8", "#34d399", "#fbbf24", "#e0f2fe"] },
  pixel: { name: "Retro Pixel", trail: "#fde047", feathers: ["#facc15", "#fef08a", "#fb923c", "#ffffff"] },
  royal: { name: "Royal Crown", trail: "#fde68a", feathers: ["#a78bfa", "#7c3aed", "#fde047", "#f5f3ff"] },
};

const LEVELS = [
  {
    id: 0,
    code: "L1",
    name: "Chill",
    basePipeGap: 128,
    minPipeGap: 108,
    scrollSpeed: 104,
    gravity: 900,
    sky: ["#5bc0eb", "#91d8f4", "#d6f3fc", "#eefbe9"],
    cloudShade: "#d4edf8",
    cityFar: "rgba(186, 228, 238, 0.78)",
    cityNear: "rgba(166, 215, 228, 0.85)",
    hillFar: "#76d178",
    hillNear: "#57bc59",
    sunColor: "rgba(255, 252, 226, 0.7)",
    isNight: false,
  },
  {
    id: 1,
    code: "L2",
    name: "Classic",
    basePipeGap: 112,
    minPipeGap: 92,
    scrollSpeed: 118,
    gravity: 980,
    sky: ["#3ca6dc", "#6ecae8", "#bfeaf7", "#e5f6e8"],
    cloudShade: "#cde8f5",
    cityFar: "rgba(182, 224, 234, 0.78)",
    cityNear: "rgba(162, 212, 224, 0.85)",
    hillFar: "#6ec770",
    hillNear: "#52b454",
    sunColor: "rgba(255, 251, 224, 0.65)",
    isNight: false,
  },
  {
    id: 2,
    code: "L3",
    name: "Sunset",
    basePipeGap: 102,
    minPipeGap: 84,
    scrollSpeed: 132,
    gravity: 1020,
    sky: ["#3b427b", "#8a5a83", "#e68a6e", "#f9cf8b"],
    cloudShade: "#e8b4a8",
    cityFar: "rgba(128, 90, 126, 0.65)",
    cityNear: "rgba(96, 66, 102, 0.82)",
    hillFar: "#5f8c5a",
    hillNear: "#436e44",
    sunColor: "rgba(255, 210, 130, 0.78)",
    isNight: false,
  },
  {
    id: 3,
    code: "L4",
    name: "Night",
    basePipeGap: 94,
    minPipeGap: 78,
    scrollSpeed: 146,
    gravity: 1060,
    sky: ["#0b132b", "#1c2541", "#2b3d63", "#3a506b"],
    cloudShade: "#2a3f63",
    cityFar: "rgba(28, 43, 72, 0.88)",
    cityNear: "rgba(19, 31, 56, 0.94)",
    hillFar: "#275849",
    hillNear: "#1b4337",
    sunColor: "rgba(241, 245, 249, 0.85)",
    isNight: true,
  },
];

const appState = {
  mode: "player",
  aiPaused: false,
  showVision: true,
  speedIndex: 0,
  birdSkin: "cyber",
  levelIndex: 1,
  playerScore: 0,
  playerBestScore: 0,
  generation: 0,
  reward: 0,
  entropy: 0,
  lastTime: performance.now(),
  accumulator: 0,
  visualTime: 0,
  trail: [],
  feathers: [],
};

function currentLevel() {
  return LEVELS[appState.levelIndex] ?? LEVELS[1];
}

class SoundEngine {
  constructor() {
    this.context = null;
    this.enabled = true;
    this.muted = false;
  }

  unlock() {
    if (!this.enabled) {
      return;
    }
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        this.enabled = false;
        return;
      }
      this.context = new AudioContextClass();
    }
    if (this.context.state === "suspended") {
      this.context.resume();
    }
  }

  play(type) {
    if (!this.enabled || this.muted || !this.context) {
      return;
    }

    if (type === "flap") {
      this.playLayeredTone([
        { type: "sine", start: 540, end: 360, gain: 0.025, duration: 0.065 },
        { type: "triangle", start: 720, end: 440, gain: 0.015, duration: 0.06 },
      ]);
      return;
    }

    if (type === "score") {
      this.playLayeredTone([
        { type: "sine", start: 880, end: 1320, gain: 0.032, duration: 0.09 },
      ]);
      return;
    }

    this.playLayeredTone([
      { type: "triangle", start: 260, end: 95, gain: 0.038, duration: 0.18 },
    ]);
  }

  setMuted(nextMuted) {
    this.muted = nextMuted;
  }

  playLayeredTone(layers) {
    const now = this.context.currentTime;
    for (const layer of layers) {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = layer.type;
      oscillator.frequency.setValueAtTime(layer.start, now);
      oscillator.frequency.exponentialRampToValueAtTime(layer.end, now + layer.duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(layer.gain, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + layer.duration);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + layer.duration);
    }
  }
}

const sound = new SoundEngine();

// Multi-layered clouds with organic puff definitions & parallax speeds
const CLOUD_LAYERS = [
  // Distant soft wispy clouds
  { x: 18, y: 54, scale: 0.72, speed: 6, alpha: 0.58, variant: 0 },
  { x: 162, y: 40, scale: 0.64, speed: 5, alpha: 0.52, variant: 1 },
  { x: 274, y: 74, scale: 0.68, speed: 6.5, alpha: 0.5, variant: 2 },
  // Midground sculpted cumulus clouds
  { x: -10, y: 102, scale: 1.0, speed: 13, alpha: 0.94, variant: 1 },
  { x: 112, y: 82, scale: 1.15, speed: 16, alpha: 0.96, variant: 0 },
  { x: 232, y: 116, scale: 0.92, speed: 14, alpha: 0.92, variant: 2 },
];

const CLOUD_PUFF_VARIANTS = [
  // Classic tall cumulus
  [
    { dx: -26, dy: 6, r: 12 },
    { dx: -13, dy: -2, r: 16 },
    { dx: 3, dy: -8, r: 19 },
    { dx: 19, dy: -1, r: 15 },
    { dx: 30, dy: 7, r: 11 },
    { dx: 0, dy: 7, r: 15 },
    { dx: -14, dy: 8, r: 12 },
    { dx: 15, dy: 8, r: 12 },
  ],
  // Wide billowy cloud
  [
    { dx: -30, dy: 7, r: 11 },
    { dx: -17, dy: 0, r: 15 },
    { dx: -2, dy: -5, r: 17 },
    { dx: 14, dy: -4, r: 16 },
    { dx: 27, dy: 4, r: 12 },
    { dx: -8, dy: 8, r: 13 },
    { dx: 9, dy: 8, r: 13 },
  ],
  // Compact fluffy puff
  [
    { dx: -20, dy: 6, r: 11 },
    { dx: -7, dy: -4, r: 15 },
    { dx: 8, dy: -6, r: 16 },
    { dx: 21, dy: 5, r: 11 },
    { dx: 0, dy: 7, r: 13 },
  ],
];

function hashNoise(seed, index) {
  const value = Math.sin(seed * 19.19 + index * 78.233) * 43758.5453123;
  return value - Math.floor(value);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sigmoid(value) {
  return 1 / (1 + Math.exp(-value));
}

function randomSeed() {
  return Math.floor(Math.random() * 900000) + 100;
}

function createPipe(index, seed, prevGapY = null) {
  const minGapY = 56;
  const pipeGap = currentPipeGap(index);
  const maxGapY = GAME.height - GAME.floorHeight - pipeGap - 34;
  let r = hashNoise(seed * 1.37 + 19, index * 3.13 + 7);
  let gapY = Math.round(lerp(minGapY, maxGapY, r));
  if (prevGapY !== null && Math.abs(gapY - prevGapY) < 28) {
    const alt = hashNoise(seed * 2.71 + 43, index * 5.7 + 11);
    gapY = Math.round(lerp(minGapY, maxGapY, alt));
  }
  if (prevGapY !== null) {
    gapY = clamp(gapY, prevGapY - 128, prevGapY + 128);
    gapY = Math.round(clamp(gapY, minGapY, maxGapY));
  }
  return {
    index,
    x: GAME.width + 56 + index * GAME.pipeSpacing,
    gapY,
    gap: pipeGap,
    passed: false,
  };
}

function currentPipeGap(score) {
  const lvl = currentLevel();
  return Math.max(lvl.minPipeGap, lvl.basePipeGap - Math.min(score, 14) * 1.5);
}

class GameWorld {
  constructor({ seed = 1, autoplay = false } = {}) {
    this.autoplay = autoplay;
    this.reset(seed, autoplay);
  }

  reset(seed = 1, autoplay = this.autoplay) {
    this.seed = seed;
    this.autoplay = autoplay;
    this.phase = autoplay ? "running" : "ready";
    this.time = 0;
    this.hitFlash = 0;
    this.deadTimer = 0;
    this.groundY = GAME.height - GAME.floorHeight - 3;
    this.spawnIndex = 0;
    this.spawnAccumulator = 0;
    this.score = 0;
    this.reward = 0;
    this.bird = {
      x: GAME.birdX,
      y: 230,
      vy: 0,
      angle: 0,
      flapCooldown: 0,
      wingTimer: 0,
      wingFrame: 0,
    };
    this.pipes = [];
    for (let i = 0; i < 3; i += 1) {
      const prev = this.pipes.length > 0 ? this.pipes[this.pipes.length - 1].gapY : null;
      this.pipes.push(createPipe(this.spawnIndex, this.seed, prev));
      this.spawnIndex += 1;
    }
  }

  start() {
    if (this.phase === "ready") {
      this.phase = "running";
      return this.flap();
    }
    return false;
  }

  flap() {
    if (this.phase !== "running") {
      return false;
    }
    if (this.bird.flapCooldown > 0) {
      return false;
    }
    this.bird.vy = GAME.flapImpulse;
    this.bird.flapCooldown = 0.1;
    this.bird.wingTimer = 0;
    this.bird.wingFrame = 2;
    return true;
  }

  getNextPipe() {
    return this.pipes.find((pipe) => pipe.x + GAME.pipeWidth > this.bird.x - 10) ?? this.pipes[0];
  }

  getObservation() {
    const nextIdx = this.pipes.findIndex((pipe) => pipe.x + GAME.pipeWidth > this.bird.x - 10);
    const idx = nextIdx >= 0 ? nextIdx : 0;
    const nextPipe = this.pipes[idx];
    const secondPipe = this.pipes[idx + 1] ?? nextPipe;
    const gapCenter = nextPipe.gapY + nextPipe.gap * 0.5;
    const secondGapCenter = secondPipe.gapY + secondPipe.gap * 0.5;
    return [
      (this.bird.y - gapCenter) / GAME.height,
      this.bird.vy / 300,
      (nextPipe.x - this.bird.x) / GAME.width,
      (nextPipe.gapY - this.bird.y) / GAME.height,
      (nextPipe.gapY + nextPipe.gap - this.bird.y) / GAME.height,
      (secondGapCenter - gapCenter) / GAME.height,
    ];
  }

  step(dt) {
    this.reward = 0;
    let scored = false;

    if (this.phase === "ready") {
      this.time += dt;
      this.bird.y = 230 + Math.sin(this.time * 4.6) * 6;
      this.bird.angle = Math.sin(this.time * 4.6) * 0.05;
      this.bird.wingTimer += dt;
      this.bird.wingFrame = Math.floor(this.bird.wingTimer * 8) % 3;
      return { ended: false, reward: 0, scored: false, crashed: false };
    }

    if (this.phase === "dead") {
      this.hitFlash = Math.max(0, this.hitFlash - dt);
      this.deadTimer += dt;
      if (this.bird.y < this.groundY) {
        this.bird.vy += currentLevel().gravity * 1.45 * dt;
        this.bird.y = Math.min(this.groundY, this.bird.y + this.bird.vy * dt);
        this.bird.angle = Math.min(Math.PI / 2, this.bird.angle + 8.5 * dt);
      } else {
        this.bird.y = this.groundY;
        this.bird.vy = 0;
        this.bird.angle = Math.PI / 2;
      }
      return { ended: true, reward: 0, scored: false, crashed: false };
    }

    this.time += dt;
    const lvl = currentLevel();

    this.bird.flapCooldown = Math.max(0, this.bird.flapCooldown - dt);
    this.bird.wingTimer += dt;
    this.bird.wingFrame = Math.floor(this.bird.wingTimer * 14) % 3;

    this.spawnAccumulator += lvl.scrollSpeed * dt;
    if (this.spawnAccumulator >= GAME.pipeSpacing) {
      this.spawnAccumulator -= GAME.pipeSpacing;
      const prev = this.pipes.length > 0 ? this.pipes[this.pipes.length - 1].gapY : null;
      this.pipes.push(createPipe(this.spawnIndex, this.seed, prev));
      this.spawnIndex += 1;
    }

    for (const pipe of this.pipes) {
      pipe.x -= lvl.scrollSpeed * dt;
      if (!pipe.passed && pipe.x + GAME.pipeWidth < this.bird.x) {
        pipe.passed = true;
        this.score += 1;
        this.reward += 5;
        scored = true;
      }
    }

    this.pipes = this.pipes.filter((pipe) => pipe.x + GAME.pipeWidth > -32);

    this.bird.vy += lvl.gravity * dt;
    this.bird.y += this.bird.vy * dt;
    this.bird.angle = clamp(this.bird.vy / 320, -0.55, 1.2);

    const nextPipe = this.getNextPipe();
    const gapCenter = nextPipe.gapY + nextPipe.gap * 0.5;
    const distancePenalty = Math.abs(this.bird.y - gapCenter) / 160;
    this.reward += 0.12 - distancePenalty * 0.06;

    if (this.hasCollision()) {
      this.phase = "dead";
      this.hitFlash = 0.22;
      this.deadTimer = 0;
      if (this.bird.y >= this.groundY) {
        this.bird.y = this.groundY;
        this.bird.vy = 0;
      } else {
        this.bird.vy = Math.max(this.bird.vy, 55);
      }
      this.reward -= 8;
      return { ended: true, reward: this.reward, scored, crashed: true };
    }

    return { ended: false, reward: this.reward, scored, crashed: false };
  }

  hasCollision() {
    const top = this.bird.y - GAME.birdH * 0.5;
    const bottom = this.bird.y + GAME.birdH * 0.5;
    if (top < 0 || bottom > GAME.height - GAME.floorHeight + 2) {
      return true;
    }

    const birdLeft = this.bird.x - GAME.birdW * 0.5 + 3;
    const birdRight = this.bird.x + GAME.birdW * 0.5 - 3;

    return this.pipes.some((pipe) => {
      const overlapsX = birdRight > pipe.x && birdLeft < pipe.x + GAME.pipeWidth;
      if (!overlapsX) {
        return false;
      }
      return top < pipe.gapY || bottom > pipe.gapY + pipe.gap;
    });
  }
}

class NeuralNet {
  constructor(inputSize, targetParams, weights) {
    this.inputSize = inputSize;
    this.targetParams = targetParams;
    const arch = resolveArchitecture(inputSize, targetParams);
    this.hiddenA = arch.hiddenA;
    this.hiddenB = arch.hiddenB;
    this.baseParams = arch.params;
    this.extraParams = targetParams - arch.params;
    this.params = targetParams;
    this.weightCount =
      inputSize * this.hiddenA +
      this.hiddenA +
      (this.hiddenB > 0 ? this.hiddenA * this.hiddenB + this.hiddenB : 0) +
      (this.hiddenB > 0 ? this.hiddenB : this.hiddenA) +
      1 +
      this.extraParams;
    this.weights = weights ? Float32Array.from(weights) : randomWeights(this.weightCount);
  }

  clone() {
    return new NeuralNet(this.inputSize, this.targetParams, this.weights);
  }

  mutate(scale) {
    const next = this.clone();
    for (let i = 0; i < next.weights.length; i += 1) {
      if (Math.random() < 0.72) {
        next.weights[i] += gaussianRandom() * scale;
      }
    }
    return next;
  }

  crossover(other) {
    const child = this.clone();
    for (let i = 0; i < child.weights.length; i += 1) {
      if (Math.random() < 0.5) {
        child.weights[i] = other.weights[i];
      }
    }
    return child;
  }

  get label() {
    return this.hiddenB > 0
      ? `${this.inputSize} → ${this.hiddenA} → ${this.hiddenB} → 1`
      : `${this.inputSize} → ${this.hiddenA} → 1`;
  }

  predict(input) {
    return this.predictWithTrace(input).prob;
  }

  predictWithTrace(input) {
    let cursor = 0;
    const hiddenA = new Array(this.hiddenA);
    for (let i = 0; i < this.hiddenA; i += 1) {
      let sum = 0;
      for (let j = 0; j < this.inputSize; j += 1) {
        sum += this.weights[cursor] * input[j];
        cursor += 1;
      }
      sum += this.weights[cursor];
      cursor += 1;
      hiddenA[i] = Math.tanh(sum);
    }

    let features = hiddenA;
    let hiddenB = null;
    if (this.hiddenB > 0) {
      hiddenB = new Array(this.hiddenB);
      for (let i = 0; i < this.hiddenB; i += 1) {
        let sum = 0;
        for (let j = 0; j < this.hiddenA; j += 1) {
          sum += this.weights[cursor] * hiddenA[j];
          cursor += 1;
        }
        sum += this.weights[cursor];
        cursor += 1;
        hiddenB[i] = Math.tanh(sum);
      }
      features = hiddenB;
    }

    let logit = 0;
    for (let i = 0; i < features.length; i += 1) {
      logit += this.weights[cursor] * features[i];
      cursor += 1;
    }
    logit += this.weights[cursor];
    cursor += 1;

    for (let i = 0; i < this.extraParams; i += 1) {
      logit += this.weights[cursor] * extraFeature(input, i);
      cursor += 1;
    }

    const prob = sigmoid(logit);
    return { inputs: input, hiddenA, hiddenB, logit, prob };
  }
}

function describeArchitecture(net) {
  const l1 = net.inputSize * net.hiddenA + net.hiddenA;
  const parts = [`Layer 1 (${net.hiddenA} neurons): ${l1}`];
  const pills = [{ label: `Layer 1 · ${net.hiddenA} neurons`, count: `${l1}` }];
  let outInputs = net.hiddenA;
  if (net.hiddenB > 0) {
    const l2 = net.hiddenA * net.hiddenB + net.hiddenB;
    parts.push(`Layer 2 (${net.hiddenB} neurons): ${l2}`);
    pills.push({ label: `Layer 2 · ${net.hiddenB} neurons`, count: `${l2}` });
    outInputs = net.hiddenB;
  }
  const out = outInputs + 1;
  parts.push(`Flap Output: ${out}`);
  pills.push({ label: "Output", count: `${out}` });
  if (net.extraParams > 0) {
    parts.push(`+${net.extraParams} shortcut`);
    pills.push({ label: "Shortcuts", count: `+${net.extraParams}` });
  }
  const formula = parts.join(" · ");
  const layerCount = net.hiddenB > 0 ? "2 thinking layers" : "1 thinking layer";
  const explain = `${net.params} tunable numbers across ${layerCount}. Slide right to add more neurons (starts at 64 default).`;
  return { formula, pills, explain };
}

function createHeuristicNetwork(inputSize, targetParams) {
  const net = new NeuralNet(inputSize, targetParams);
  net.weights.fill(0);
  const layout = getNetworkLayout(net);

  const setW1 = (neuron, input, value) => {
    if (neuron < net.hiddenA) {
      net.weights[layout.w1 + neuron * (net.inputSize + 1) + input] = value;
    }
  };
  const setB1 = (neuron, value) => {
    if (neuron < net.hiddenA) {
      net.weights[layout.w1 + neuron * (net.inputSize + 1) + net.inputSize] = value;
    }
  };
  const setW2 = (neuron, source, value) => {
    if (net.hiddenB > 0 && neuron < net.hiddenB && source < net.hiddenA) {
      net.weights[layout.w2 + neuron * (net.hiddenA + 1) + source] = value;
    }
  };
  const setB2 = (neuron, value) => {
    if (net.hiddenB > 0 && neuron < net.hiddenB) {
      net.weights[layout.w2 + neuron * (net.hiddenA + 1) + net.hiddenA] = value;
    }
  };

  setW1(0, 0, 3.3);
  setW1(0, 1, 1.7);
  setW1(0, 2, -1.4);
  setB1(0, -0.2);

  setW1(1, 4, -3.6);
  setW1(1, 1, 0.9);
  setB1(1, -0.05);

  setW1(2, 0, -2.9);
  setW1(2, 1, -0.9);
  setB1(2, -0.12);

  setW1(3, 0, 1.8);
  setW1(3, 1, 1.2);
  setW1(3, 2, -2.1);
  setB1(3, -0.08);

  if (net.hiddenB > 0) {
    for (let i = 0; i < Math.min(net.hiddenB, 4); i += 1) {
      setW2(i, i, 1.35);
    }
    setW2(4, 0, 0.9);
    setW2(4, 1, 0.7);
    setB2(4, 0);
  }

  const outOffset = layout.output;
  const featureCount = net.hiddenB > 0 ? net.hiddenB : net.hiddenA;
  const setOut = (feature, value) => {
    if (feature < featureCount) {
      net.weights[outOffset + feature] = value;
    }
  };

  setOut(0, 2.7);
  setOut(1, 2.2);
  setOut(2, -2.1);
  setOut(3, 1.6);
  setOut(4, 1.1);
  net.weights[outOffset + featureCount] = -0.18;

  return net;
}

function getNetworkLayout(net) {
  const w1 = 0;
  const afterW1 = net.hiddenA * (net.inputSize + 1);
  const w2 = afterW1;
  const afterW2 = net.hiddenB > 0 ? afterW1 + net.hiddenB * (net.hiddenA + 1) : afterW1;
  const output = afterW2;
  const featureCount = net.hiddenB > 0 ? net.hiddenB : net.hiddenA;
  const extras = output + featureCount + 1;
  return { w1, w2, output, extras };
}

function resolveArchitecture(inputSize, targetParams) {
  let best = { hiddenA: 4, hiddenB: 0, params: inputSize * 4 + 4 + 4 + 1 };
  for (let hiddenA = 4; hiddenA <= 96; hiddenA += 1) {
    const oneLayer = inputSize * hiddenA + hiddenA + hiddenA + 1;
    if (oneLayer <= targetParams && oneLayer > best.params) {
      best = { hiddenA, hiddenB: 0, params: oneLayer };
    }
    for (let hiddenB = 4; hiddenB <= 96; hiddenB += 1) {
      const twoLayer =
        inputSize * hiddenA +
        hiddenA +
        hiddenA * hiddenB +
        hiddenB +
        hiddenB +
        1;
      if (twoLayer <= targetParams && twoLayer > best.params) {
        best = { hiddenA, hiddenB, params: twoLayer };
      }
    }
  }
  return best;
}

function extraFeature(input, index) {
  const a = input[index % input.length];
  const b = input[(index * 3 + 1) % input.length];
  const c = input[(index * 5 + 2) % input.length];
  return Math.tanh((Math.sin(a * (index + 1.2) * 1.7) + Math.cos(b * (index + 1.8) * 1.4) + c) * 0.7);
}

function randomWeights(count) {
  const weights = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    weights[i] = gaussianRandom() * 0.45;
  }
  return weights;
}

let gaussianSpare = null;
function gaussianRandom() {
  if (gaussianSpare !== null) {
    const value = gaussianSpare;
    gaussianSpare = null;
    return value;
  }
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const magnitude = Math.sqrt(-2 * Math.log(u));
  gaussianSpare = magnitude * Math.sin(2 * Math.PI * v);
  return magnitude * Math.cos(2 * Math.PI * v);
}

class EvolutionTrainer {
  constructor(paramBudget) {
    this.inputSize = 6;
    this.populationSize = 36;
    this.eliteCount = 6;
    this.warmStartRatio = 0.7;
    this.paramBudget = paramBudget;
    this.generation = 0;
    this.bestFitness = -Infinity;
    this.bestScore = 0;
    this.averageFitness = 0;
    this.evalAverage = 0;
    this.popEvalAverage = 0;
    this.bestEvalAverage = 0;
    this.lastScore = 0;
    this.lastGenerationBestScore = 0;
    this.totalRuns = 0;
    this.evalHistory = [];
    this.popEvalHistory = [];
    this.aliveCount = this.populationSize;
    this.mutationScale = clamp(0.26 - paramBudget / 8000, 0.08, 0.22);
    this.actionConfidence = 0;
    this.previewFlap = 0;
    this.demoLastScore = 0;
    this.lastTrace = null;
    this.bestNetwork = createHeuristicNetwork(this.inputSize, paramBudget);
    this.bestValidationScore = this.validateNetwork(this.bestNetwork);
    this.demoWorld = new GameWorld({ seed: 7, autoplay: true });
    this.simStepsPerFrame = SPEED_PRESETS[0].steps;
    this.startGeneration();
    this.resetDemo();
  }

  setParamBudget(paramBudget) {
    this.paramBudget = paramBudget;
    this.bestFitness = -Infinity;
    this.bestScore = 0;
    this.averageFitness = 0;
    this.evalAverage = 0;
    this.popEvalAverage = 0;
    this.bestEvalAverage = 0;
    this.lastScore = 0;
    this.lastGenerationBestScore = 0;
    this.totalRuns = 0;
    this.evalHistory = [];
    this.popEvalHistory = [];
    this.aliveCount = this.populationSize;
    this.mutationScale = clamp(0.24 - paramBudget / 9000, 0.07, 0.2);
    this.actionConfidence = 0;
    this.previewFlap = 0;
    this.demoLastScore = 0;
    this.lastTrace = null;
    this.parents = null;
    this.generation = 0;
    this.bestNetwork = createHeuristicNetwork(this.inputSize, paramBudget);
    this.bestValidationScore = this.validateNetwork(this.bestNetwork);
    this.startGeneration();
    this.resetDemo();
  }

  validateNetwork(net) {
    // Fast 3-course generalization benchmark so hall-of-fame champion never regresses on a lucky seed
    const seeds = [1013, 2029, 3041];
    let totalFitness = 0;
    const maxTicks = 60 * 45;
    for (const seed of seeds) {
      const w = new GameWorld({ seed, autoplay: true });
      for (let t = 0; t < maxTicks; t += 1) {
        if (net.predict(w.getObservation()) > 0.5) {
          w.flap();
        }
        const res = w.step(GAME.fixedDt);
        totalFitness += res.reward;
        if (res.ended) {
          break;
        }
      }
    }
    return totalFitness / seeds.length;
  }

  createGenerationSeed() {
    return 97 + this.generation * 53;
  }

  startGeneration() {
    const seed = this.createGenerationSeed();
    this.aliveCount = this.populationSize;
    if (!this.parents) {
      this.population = Array.from({ length: this.populationSize }, (_, index) => ({
        net:
          index === 0
            ? this.bestNetwork.clone()
            : index < this.populationSize * this.warmStartRatio
              ? this.bestNetwork.mutate(index < 12 ? 0.06 : 0.14)
              : new NeuralNet(this.inputSize, this.paramBudget),
        world: new GameWorld({ seed, autoplay: true }),
        fitness: 0,
        alive: true,
        steps: 0,
      }));
      return;
    }

    const elites = this.parents.slice(0, this.eliteCount);
    // Adaptive mutation: smoothly tightens as elite avg climbs so the AI polishes high-score precision
    const baseSigma = clamp(0.24 - this.paramBudget / 9000, 0.07, 0.2);
    const decay = Math.pow(0.955, Math.min(this.bestEvalAverage, 35));
    const mutationScale = clamp(baseSigma * decay, 0.03, 0.2);
    this.mutationScale = mutationScale;

    this.population = [];
    // Slot 0: Hall-of-fame champion (never lost)
    this.population.push({
      net: this.bestNetwork.clone(),
      world: new GameWorld({ seed, autoplay: true }),
      fitness: 0,
      alive: true,
      steps: 0,
    });
    // Slot 1: Latest generation #1 elite untouched
    this.population.push({
      net: elites[0].net.clone(),
      world: new GameWorld({ seed, autoplay: true }),
      fitness: 0,
      alive: true,
      steps: 0,
    });

    while (this.population.length < this.populationSize) {
      const idx = this.population.length;
      const parentA = elites[Math.floor(Math.random() * elites.length)].net;
      const parentB = elites[Math.floor(Math.random() * elites.length)].net;
      let child = Math.random() < 0.4 ? parentA.crossover(parentB) : parentA.clone();
      // Multi-tier mutation: fine-tuners (0.35x), standard (1.0x), bold explorers (1.65x)
      const tierMult = idx < 16 ? 0.35 : idx < 31 ? 1.0 : 1.65;
      child = child.mutate(mutationScale * tierMult);
      this.population.push({
        net: child,
        world: new GameWorld({ seed, autoplay: true }),
        fitness: 0,
        alive: true,
        steps: 0,
      });
    }
  }

  evolve() {
    this.population.sort((a, b) => b.fitness - a.fitness);
    this.parents = this.population.slice(0, this.eliteCount).map((agent) => ({
      net: agent.net.clone(),
      fitness: agent.fitness,
      score: agent.world.score,
    }));

    const generationBest = this.population[0];
    this.totalRuns += this.population.length;
    this.averageFitness =
      this.population.reduce((sum, agent) => sum + agent.fitness, 0) / this.population.length;
    this.evalAverage =
      this.population.slice(0, this.eliteCount).reduce((sum, agent) => sum + agent.world.score, 0) /
      this.eliteCount;
    this.popEvalAverage =
      this.population.reduce((sum, agent) => sum + agent.world.score, 0) / this.population.length;
    this.bestEvalAverage = Math.max(this.bestEvalAverage, this.evalAverage);
    this.lastGenerationBestScore = generationBest.world.score;
    this.lastScore = generationBest.world.score;

    this.evalHistory.push(this.evalAverage);
    this.popEvalHistory.push(this.popEvalAverage);
    if (this.evalHistory.length > 32) {
      this.evalHistory.shift();
      this.popEvalHistory.shift();
    }
    this.bestScore = Math.max(this.bestScore, generationBest.world.score);

    // Promote generationBest to live champion only if it wins on 3 unseen validation courses
    const candidateVal = this.validateNetwork(generationBest.net);
    if (candidateVal > this.bestValidationScore) {
      this.bestValidationScore = candidateVal;
      this.bestFitness = generationBest.fitness;
      this.bestNetwork = generationBest.net.clone();
      if (this.demoWorld.phase !== "dead") {
        this.resetDemo();
      }
    }

    this.generation += 1;
    this.startGeneration();
  }

  updateTraining() {
    // Dynamic horizon: grows from 35s (~24 pipes) up to 120s (~85+ pipes) as AI improves!
    const maxSteps = 60 * clamp(Math.round(35 + this.bestEvalAverage * 2.5), 35, 120);
    for (let step = 0; step < this.simStepsPerFrame; step += 1) {
      let living = 0;
      for (const agent of this.population) {
        if (!agent.alive) {
          continue;
        }
        living += 1;
        const observation = agent.world.getObservation();
        const flapProb = agent.net.predict(observation);
        if (flapProb > 0.5) {
          agent.world.flap();
        }
        const { ended, reward } = agent.world.step(GAME.fixedDt);
        agent.fitness += reward;
        agent.steps += 1;
        if (ended || agent.steps > maxSteps) {
          agent.alive = false;
        }
      }

      this.aliveCount = living;
      if (living === 0) {
        this.evolve();
        return;
      }
    }
  }

  resetDemo() {
    this.demoLastScore = this.demoWorld.score;
    this.bestScore = Math.max(this.bestScore, this.demoLastScore);
    this.demoWorld.reset(randomSeed(), true);
    this.demoWorld.flap();
  }

  updateDemo() {
    if (this.demoWorld.phase === "dead") {
      this.demoWorld.step(GAME.fixedDt);
      if (this.demoWorld.bird.y >= this.demoWorld.groundY && this.demoWorld.deadTimer >= 0.48) {
        this.resetDemo();
        this.demoReward = 0;
        this.actionConfidence = 0;
        this.previewFlap = 0;
      }
      return;
    }

    const observation = this.demoWorld.getObservation();
    const trace = this.bestNetwork.predictWithTrace(observation);
    this.lastTrace = trace;
    const flapProb = trace.prob;
    this.actionConfidence = flapProb;
    this.previewFlap = flapProb;
    if (flapProb > 0.5) {
      const flapped = this.demoWorld.flap();
      if (flapped) {
        sound.play("flap");
      }
    }
    const { ended, reward, scored, crashed } = this.demoWorld.step(GAME.fixedDt);
    if (scored) {
      this.bestScore = Math.max(this.bestScore, this.demoWorld.score);
      sound.play("score");
    }
    if (crashed) {
      sound.play("hit");
      spawnCrashFeathers(this.demoWorld.bird.x, this.demoWorld.bird.y);
    }
    if (ended) {
      this.demoReward = reward;
      return;
    }
    this.demoReward = reward;
  }
}

const playerWorld = new GameWorld({ seed: randomSeed(), autoplay: false });
const trainer = new EvolutionTrainer(Number(ui.parameterSlider.value));

function updateArchitectureReadout() {
  const { pills, explain } = describeArchitecture(trainer.bestNetwork);
  ui.archFormula.innerHTML = pills
    .map((p) => `<span class="layer-pill">${p.label} <span>${p.count}</span></span>`)
    .join("");
  ui.archExplain.textContent = explain;
  if (!ui.modal.hidden && activeTopic === "model") {
    renderTopicContent("model");
  }
}

function setMode(mode) {
  appState.mode = mode;
  appState.aiPaused = false;
  ui.playerModeButton.classList.toggle("is-active", mode === "player");
  ui.aiModeButton.classList.toggle("is-active", mode === "ai");
  ui.modeLabel.textContent = mode === "ai" ? "AI Live Trainer" : "Human Player";
  ui.modeHint.textContent =
    mode === "ai"
      ? "36 agents evolve in background while the best policy plays live. Click game canvas to pause."
      : "Press Space, click, or tap the canvas to flap.";
  playerWorld.reset(randomSeed(), false);
}

function activeWorld() {
  return appState.mode === "ai" ? trainer.demoWorld : playerWorld;
}

function onPrimaryAction() {
  sound.unlock();
  if (appState.mode === "ai") {
    appState.aiPaused = !appState.aiPaused;
    return;
  }

  if (playerWorld.phase === "ready") {
    if (playerWorld.start()) {
      sound.play("flap");
    }
    return;
  }

  if (playerWorld.phase === "running") {
    if (playerWorld.flap()) {
      sound.play("flap");
    }
    return;
  }

  if (playerWorld.phase === "dead" && playerWorld.deadTimer < 0.35) {
    return;
  }

  playerWorld.reset(randomSeed(), false);
}

function updatePlayer() {
  const result = playerWorld.step(GAME.fixedDt);
  // Keep neural visualizer alive on player observations too so user can see what the AI *would* do
  const obs = playerWorld.getObservation();
  trainer.lastTrace = trainer.bestNetwork.predictWithTrace(obs);
  trainer.previewFlap = trainer.lastTrace.prob;
  if (result.scored) {
    sound.play("score");
  }
  if (result.crashed) {
    sound.play("hit");
    spawnCrashFeathers(playerWorld.bird.x, playerWorld.bird.y);
  }
}

function updateAi() {
  if (appState.aiPaused) {
    return;
  }
  trainer.updateTraining();
  trainer.updateDemo();
}

// ============================================================
// LIVE NEURAL NETWORK VISUALIZER
// ============================================================
function drawNeuralNetVisualizer() {
  syncCanvasSurface(netCanvasSurface);
  const { ctx: nCtx, width, height } = netCanvasSurface;
  nCtx.clearRect(0, 0, width, height);

  const net = trainer.bestNetwork;
  const trace = trainer.lastTrace ?? net.predictWithTrace(activeWorld().getObservation());

  const layers = [
    { values: trace.inputs, total: net.inputSize, color: "#38bdf8" },
    { values: trace.hiddenA, total: net.hiddenA, color: "#a78bfa" },
  ];
  if (net.hiddenB > 0 && trace.hiddenB) {
    layers.push({ values: trace.hiddenB, total: net.hiddenB, color: "#34d399" });
  }
  layers.push({ values: [trace.prob], total: 1, color: trace.prob > 0.52 ? "#fbbf24" : "#64748b" });

  const maxVisible = 7;
  const padX = 24;
  const padY = 14;
  const colSpan = (width - padX * 2) / Math.max(1, layers.length - 1);

  const nodeCoords = layers.map((layer, colIdx) => {
    const count = Math.min(layer.values.length, maxVisible);
    const x = padX + colIdx * colSpan;
    const availH = height - padY * 2;
    const stepY = count === 1 ? 0 : availH / (count - 1);
    const startY = count === 1 ? height / 2 : padY;
    const coords = [];
    for (let i = 0; i < count; i += 1) {
      coords.push({ x, y: startY + i * stepY, val: layer.values[i] ?? 0 });
    }
    return { coords, overflow: layer.total - count, color: layer.color };
  });

  // Draw weighted connections between adjacent layers
  for (let l = 0; l < nodeCoords.length - 1; l += 1) {
    const fromLayer = nodeCoords[l].coords;
    const toLayer = nodeCoords[l + 1].coords;
    for (let i = 0; i < fromLayer.length; i += 1) {
      for (let j = 0; j < toLayer.length; j += 1) {
        const signal = clamp((fromLayer[i].val + toLayer[j].val) * 0.5, -1, 1);
        const strength = Math.abs(signal);
        nCtx.strokeStyle =
          signal >= 0
            ? `rgba(56, 189, 248, ${0.08 + strength * 0.34})`
            : `rgba(251, 113, 133, ${0.08 + strength * 0.3})`;
        nCtx.lineWidth = 0.7 + strength * 1.1;
        nCtx.beginPath();
        nCtx.moveTo(fromLayer[i].x, fromLayer[i].y);
        nCtx.lineTo(toLayer[j].x, toLayer[j].y);
        nCtx.stroke();
      }
    }
  }

  // Draw nodes
  nodeCoords.forEach((layer, lIdx) => {
    const isOutput = lIdx === nodeCoords.length - 1;
    layer.coords.forEach((node) => {
      const mag = isOutput ? node.val : Math.min(1, Math.abs(node.val));
      const r = isOutput ? 7.5 : 4.2 + mag * 1.4;

      if (mag > 0.35) {
        nCtx.save();
        nCtx.fillStyle = isOutput
          ? node.val > 0.52
            ? "rgba(251, 191, 36, 0.28)"
            : "rgba(100, 116, 139, 0.2)"
          : node.val >= 0
            ? "rgba(56, 189, 248, 0.22)"
            : "rgba(251, 113, 133, 0.22)";
        nCtx.beginPath();
        nCtx.arc(node.x, node.y, r + 3.5, 0, Math.PI * 2);
        nCtx.fill();
        nCtx.restore();
      }

      nCtx.beginPath();
      nCtx.arc(node.x, node.y, r, 0, Math.PI * 2);
      nCtx.fillStyle = isOutput
        ? node.val > 0.52
          ? "#fbbf24"
          : "#334155"
        : node.val >= 0
          ? layer.color
          : "#fb7185";
      nCtx.fill();
      nCtx.strokeStyle = "rgba(255,255,255,0.45)";
      nCtx.lineWidth = 1;
      nCtx.stroke();
    });

    if (layer.overflow > 0) {
      const last = layer.coords[layer.coords.length - 1];
      nCtx.fillStyle = "#94a3b8";
      nCtx.font = '600 8px "JetBrains Mono", monospace';
      nCtx.textAlign = "center";
      nCtx.fillText(`+${layer.overflow}`, last.x, height - 3);
    }
  });

  // Output label
  const outNode = nodeCoords[nodeCoords.length - 1].coords[0];
  nCtx.fillStyle = trace.prob > 0.52 ? "#fde68a" : "#94a3b8";
  nCtx.font = '700 8.5px "JetBrains Mono", monospace';
  nCtx.textAlign = "center";
  nCtx.fillText(trace.prob > 0.52 ? "FLAP" : "GLIDE", outNode.x, outNode.y + 20);
}

// ============================================================
// DUAL-SERIES EVAL AVERAGES CHART
// ============================================================
function drawEvalChart() {
  syncCanvasSurface(evalChartSurface);
  const { ctx: c, width, height } = evalChartSurface;
  c.clearRect(0, 0, width, height);

  const padLeft = 28;
  const padRight = 10;
  const padTop = 12;
  const padBottom = 16;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Horizontal gridlines
  c.strokeStyle = "rgba(148, 163, 184, 0.12)";
  c.lineWidth = 1;
  for (let i = 0; i <= 2; i += 1) {
    const y = Math.round(padTop + (plotH / 2) * i) + 0.5;
    c.beginPath();
    c.moveTo(padLeft, y);
    c.lineTo(width - padRight, y);
    c.stroke();
  }

  const eliteVals = trainer.evalHistory;
  const popVals = trainer.popEvalHistory;

  if (eliteVals.length === 0) {
    c.fillStyle = "#64748b";
    c.font = '500 10.5px "Inter", sans-serif';
    c.textAlign = "center";
    c.fillText("Switch to AI mode to plot eval averages", width / 2, height / 2 + 4);
    return;
  }

  const maxValue = Math.max(...eliteVals, ...popVals, 1);

  // Y-axis scale labels (in pipes)
  c.fillStyle = "#8eb2c7";
  c.font = '600 8.5px "JetBrains Mono", monospace';
  c.textAlign = "right";
  c.fillText(`${maxValue.toFixed(1)}p`, padLeft - 4, padTop + 3);
  c.fillText(`${(maxValue / 2).toFixed(1)}p`, padLeft - 4, padTop + plotH / 2 + 3);
  c.fillText("0p", padLeft - 4, padTop + plotH + 3);

  // X-axis generation labels
  const startGen = Math.max(1, trainer.generation - eliteVals.length + 1);
  c.fillStyle = "#7da2b8";
  c.font = '600 8px "JetBrains Mono", monospace';
  c.textAlign = "left";
  c.fillText(`G${startGen}`, padLeft, height - 3);
  c.textAlign = "right";
  c.fillText(`G${trainer.generation}`, width - padRight, height - 3);

  const toPoint = (val, idx, len) => ({
    x: len === 1 ? padLeft + plotW : padLeft + (idx / (len - 1)) * plotW,
    y: padTop + plotH - (val / maxValue) * plotH,
  });

  // Population average line (cyan, subtle)
  if (popVals.length > 0) {
    c.save();
    c.strokeStyle = "rgba(56, 189, 248, 0.72)";
    c.lineWidth = 1.6;
    c.setLineDash([3, 2.5]);
    c.beginPath();
    popVals.forEach((v, i) => {
      const p = toPoint(v, i, popVals.length);
      if (i === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    });
    c.stroke();
    c.restore();
  }

  // Elite average gradient area fill
  const elitePts = eliteVals.map((v, i) => toPoint(v, i, eliteVals.length));
  const areaGrad = c.createLinearGradient(0, padTop, 0, padTop + plotH);
  areaGrad.addColorStop(0, "rgba(251, 191, 36, 0.34)");
  areaGrad.addColorStop(1, "rgba(251, 191, 36, 0.0)");

  if (elitePts.length > 1) {
    c.beginPath();
    c.moveTo(elitePts[0].x, padTop + plotH);
    elitePts.forEach((p) => c.lineTo(p.x, p.y));
    c.lineTo(elitePts[elitePts.length - 1].x, padTop + plotH);
    c.closePath();
    c.fillStyle = areaGrad;
    c.fill();
  }

  // Elite average curve (gold)
  c.strokeStyle = "#fbbf24";
  c.lineWidth = 2.2;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  elitePts.forEach((p, i) => {
    if (i === 0) c.moveTo(p.x, p.y);
    else c.lineTo(p.x, p.y);
  });
  c.stroke();

  // Glowing latest point
  const latest = elitePts[elitePts.length - 1];
  c.fillStyle = "rgba(251, 191, 36, 0.3)";
  c.beginPath();
  c.arc(latest.x, latest.y, 6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#fef08a";
  c.beginPath();
  c.arc(latest.x, latest.y, 3, 0, Math.PI * 2);
  c.fill();
}

// ============================================================
// GAME CANVAS RENDERING (HiDPI, Fluffy Shaded Clouds, AI Vision)
// ============================================================
function drawBackground(world) {
  const lvl = currentLevel();

  // 1. Level-themed sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME.height - GAME.floorHeight);
  skyGrad.addColorStop(0, lvl.sky[0]);
  skyGrad.addColorStop(0.42, lvl.sky[1]);
  skyGrad.addColorStop(0.82, lvl.sky[2]);
  skyGrad.addColorStop(1, lvl.sky[3]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, GAME.width, GAME.height);

  // Twinkling stars & crescent moon on Night level
  if (lvl.isNight) {
    ctx.save();
    for (let i = 0; i < 24; i += 1) {
      const sx = hashNoise(11, i) * GAME.width;
      const sy = hashNoise(29, i) * 210 + 14;
      const twinkle = 0.45 + 0.55 * Math.sin(appState.visualTime * 2.4 + i * 1.9);
      ctx.fillStyle = `rgba(241, 245, 249, ${twinkle * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.5 : 1, 0, Math.PI * 2);
      ctx.fill();
    }
    const moonGlow = ctx.createRadialGradient(236, 56, 8, 236, 56, 56);
    moonGlow.addColorStop(0, "rgba(226, 232, 240, 0.55)");
    moonGlow.addColorStop(1, "rgba(226, 232, 240, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(175, 0, 120, 120);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(236, 56, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lvl.sky[0];
    ctx.beginPath();
    ctx.arc(242, 52, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    const sunGlow = ctx.createRadialGradient(236, 56, 6, 236, 56, 92);
    sunGlow.addColorStop(0, lvl.sunColor);
    sunGlow.addColorStop(0.4, "rgba(255, 246, 200, 0.16)");
    sunGlow.addColorStop(1, "rgba(255, 246, 200, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(130, 0, 160, 160);
  }

  // 2. Drifting multi-puff shaded clouds (2 depth layers)
  const driftTime = appState.visualTime;
  for (const cloud of CLOUD_LAYERS) {
    const span = GAME.width + 130;
    const rawX = cloud.x - driftTime * cloud.speed;
    const wrappedX = ((((rawX + 65) % span) + span) % span) - 65;
    drawFluffyCloud(wrappedX, cloud.y, cloud.scale, lvl.isNight ? cloud.alpha * 0.35 : cloud.alpha, cloud.variant, lvl);
  }

  // 3. Distant city skyline with subtle parallax
  const cityOffset = (world.time * 10) % 52;
  drawCityLayer(-cityOffset, 358, lvl.cityFar, "rgba(155, 204, 218, 0.35)", 1, lvl.isNight);
  drawCityLayer(14 - ((world.time * 16) % 52), 372, lvl.cityNear, "rgba(138, 193, 208, 0.35)", 0.78, lvl.isNight);

  // 4. Layered rolling hills / foliage
  const hillShiftFar = (world.time * 24) % 44;
  ctx.fillStyle = lvl.hillFar;
  ctx.beginPath();
  ctx.moveTo(-44, 384);
  for (let x = -44; x < GAME.width + 64; x += 44) {
    ctx.arc(x - hillShiftFar, 376, 26, Math.PI, 0);
  }
  ctx.lineTo(GAME.width + 44, 404);
  ctx.lineTo(-44, 404);
  ctx.closePath();
  ctx.fill();

  const hillShiftNear = (world.time * 38) % 28;
  ctx.fillStyle = lvl.hillNear;
  ctx.beginPath();
  ctx.moveTo(-28, 392);
  for (let x = -28; x < GAME.width + 40; x += 28) {
    ctx.arc(x - hillShiftNear, 388, 17, Math.PI, 0);
  }
  ctx.lineTo(GAME.width + 40, 408);
  ctx.lineTo(-28, 408);
  ctx.closePath();
  ctx.fill();

  // 5. Realistic layered natural terrain (lush grass blades, overhang shadow, topsoil & pebble earth)
  const floorY = GAME.height - GAME.floorHeight;
  const scrollX = world.time * lvl.scrollSpeed;

  // Stratified earth soil gradient
  const soilGrad = ctx.createLinearGradient(0, floorY + 14, 0, GAME.height);
  if (lvl.isNight) {
    soilGrad.addColorStop(0, "#4a4332");
    soilGrad.addColorStop(0.28, "#3e3729");
    soilGrad.addColorStop(1, "#2a241b");
  } else if (lvl.id === 2) {
    soilGrad.addColorStop(0, "#b68c5a");
    soilGrad.addColorStop(0.32, "#9d7447");
    soilGrad.addColorStop(1, "#795632");
  } else {
    soilGrad.addColorStop(0, "#cfa96c");
    soilGrad.addColorStop(0.3, "#bd9458");
    soilGrad.addColorStop(0.7, "#a67d46");
    soilGrad.addColorStop(1, "#8c6636");
  }
  ctx.fillStyle = soilGrad;
  ctx.fillRect(0, floorY + 14, GAME.width, GAME.floorHeight - 14);

  // Subtle horizontal earth strata waves
  ctx.fillStyle = lvl.isNight ? "rgba(0,0,0,0.14)" : "rgba(110, 74, 34, 0.14)";
  ctx.fillRect(0, floorY + 42, GAME.width, 16);
  ctx.fillRect(0, floorY + 76, GAME.width, 22);

  // Scrolling organic pebbles, stones & soil texture
  const tileW = 96;
  const pebbleOffset = scrollX % tileW;
  const pebbles = [
    [12, 28, 5, 3, 0.2],
    [34, 46, 7, 4, -0.15],
    [58, 32, 4, 2.5, 0.1],
    [78, 54, 6, 3.5, -0.2],
    [22, 72, 6, 3.5, 0.15],
    [66, 82, 8, 4.5, -0.1],
    [46, 66, 3.5, 2.2, 0.3],
    [88, 34, 4.5, 2.8, -0.25],
  ];
  for (let rep = -1; rep < 5; rep += 1) {
    const baseX = rep * tileW - pebbleOffset;
    for (const [px, py, rx, ry, rot] of pebbles) {
      ctx.save();
      ctx.translate(baseX + px, floorY + py);
      ctx.rotate(rot);
      ctx.fillStyle = lvl.isNight ? "rgba(255,255,255,0.06)" : "rgba(88, 58, 28, 0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 1, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lvl.isNight ? "rgba(148,163,184,0.12)" : "rgba(245, 228, 188, 0.35)";
      ctx.beginPath();
      ctx.ellipse(-rx * 0.15, -ry * 0.2, rx * 0.78, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Dark topsoil overhang shadow directly under the grass turf
  const shadowGrad = ctx.createLinearGradient(0, floorY + 13, 0, floorY + 25);
  shadowGrad.addColorStop(0, "rgba(38, 24, 10, 0.42)");
  shadowGrad.addColorStop(1, "rgba(38, 24, 10, 0)");
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(0, floorY + 13, GAME.width, 12);

  // Rich layered grass turf base
  const grassGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 16);
  if (lvl.isNight) {
    grassGrad.addColorStop(0, "#43a047");
    grassGrad.addColorStop(0.55, "#2e7d32");
    grassGrad.addColorStop(1, "#1b5e20");
  } else {
    grassGrad.addColorStop(0, "#8ee853");
    grassGrad.addColorStop(0.5, "#60bc2e");
    grassGrad.addColorStop(1, "#3f8e1a");
  }
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, floorY, GAME.width, 15);

  // Crisp scalloped hanging grass fringe along bottom of turf
  const tuftStep = 16;
  const tuftShift = scrollX % tuftStep;
  ctx.fillStyle = lvl.isNight ? "#1b5e20" : "#3f8e1a";
  ctx.beginPath();
  ctx.moveTo(-tuftStep, floorY + 14);
  for (let x = -tuftStep; x < GAME.width + tuftStep * 2; x += tuftStep) {
    const gx = x - tuftShift;
    ctx.quadraticCurveTo(gx + tuftStep * 0.5, floorY + 20, gx + tuftStep, floorY + 14);
  }
  ctx.lineTo(GAME.width + tuftStep, floorY + 12);
  ctx.lineTo(-tuftStep, floorY + 12);
  ctx.closePath();
  ctx.fill();

  // Lush individual grass blades along the top edge
  const bladeStep = 12;
  const bladeShift = scrollX % bladeStep;
  ctx.fillStyle = lvl.isNight ? "#4caf50" : "#a3f368";
  for (let x = -bladeStep; x < GAME.width + bladeStep * 2; x += bladeStep) {
    const bx = x - bladeShift;
    ctx.beginPath();
    ctx.moveTo(bx, floorY + 2);
    ctx.lineTo(bx + 3, floorY - 4.5);
    ctx.lineTo(bx + 5.5, floorY + 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bx + 5, floorY + 2);
    ctx.lineTo(bx + 8.5, floorY - 3);
    ctx.lineTo(bx + 10.5, floorY + 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFluffyCloud(cx, cy, scale, alpha, variantIndex, lvl) {
  const puffs = CLOUD_PUFF_VARIANTS[variantIndex % CLOUD_PUFF_VARIANTS.length];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = lvl.cloudShade;
  ctx.beginPath();
  for (const p of puffs) {
    ctx.moveTo(p.dx + p.r, p.dy + 3.2);
    ctx.arc(p.dx, p.dy + 3.2, p.r, 0, Math.PI * 2);
  }
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(0, -24, 0, 20);
  bodyGrad.addColorStop(0, lvl.isNight ? "#94a3b8" : "#ffffff");
  bodyGrad.addColorStop(0.68, lvl.isNight ? "#64748b" : "#f7fcff");
  bodyGrad.addColorStop(1, lvl.cloudShade);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  for (const p of puffs) {
    ctx.moveTo(p.dx + p.r, p.dy);
    ctx.arc(p.dx, p.dy, p.r, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = lvl.isNight ? "rgba(226, 232, 240, 0.25)" : "rgba(255, 255, 255, 0.75)";
  for (let i = 1; i < Math.min(4, puffs.length); i += 1) {
    const p = puffs[i];
    ctx.beginPath();
    ctx.arc(p.dx - p.r * 0.14, p.dy - p.r * 0.22, p.r * 0.56, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCityLayer(offsetX, baseY, bodyColor, detailColor, scale, isNight = false) {
  const blocks = [
    [0, 18, 6],
    [9, 32, 8],
    [20, 21, 6],
    [29, 28, 7],
    [39, 16, 5],
    [47, 36, 8],
    [58, 22, 6],
    [68, 29, 7],
  ];

  ctx.strokeStyle = detailColor;
  ctx.lineWidth = 0.8;

  for (let cluster = -1; cluster < 8; cluster += 1) {
    const clusterX = offsetX + cluster * 52;
    for (const [x, h, w] of blocks) {
      const left = clusterX + x * scale;
      const height = h * scale;
      const width = Math.max(4, w * scale);
      const top = baseY - height;

      ctx.fillStyle = bodyColor;
      ctx.fillRect(left, top, width, height);
      if (width > 4) {
        ctx.fillRect(left + 1.2, top - 2.5, width - 2.4, 2.5);
      }
      ctx.strokeRect(left + 0.5, top + 0.5, width - 1, Math.max(2, height - 1));

      if (width >= 5 && height >= 12) {
        ctx.fillStyle = isNight ? "rgba(253, 224, 71, 0.72)" : "rgba(255,255,255,0.38)";
        for (let wy = top + 4; wy < top + height - 4; wy += 5) {
          for (let wx = left + 2; wx < left + width - 2; wx += 3.5) {
            if (Math.abs(Math.sin(wx * 7.3 + wy * 13.7)) > 0.45) {
              ctx.fillRect(wx, wy, 1.6, 2);
            }
          }
        }
      }
    }
  }
}

function drawPipes(world) {
  for (const pipe of world.pipes) {
    const topHeight = pipe.gapY;
    const bottomY = pipe.gapY + pipe.gap;
    const bottomHeight = GAME.height - GAME.floorHeight - bottomY;
    drawPipe(pipe.x, 0, topHeight, true);
    drawPipe(pipe.x, bottomY, bottomHeight, false);
  }
}

function drawPipe(x, y, height, top) {
  if (height <= 0) {
    return;
  }

  // Cylindrical 3D green gradient
  const grad = ctx.createLinearGradient(x, 0, x + GAME.pipeWidth, 0);
  grad.addColorStop(0, "#4c8f1f");
  grad.addColorStop(0.16, "#7fd439");
  grad.addColorStop(0.32, "#a9ef68");
  grad.addColorStop(0.55, "#6ec02c");
  grad.addColorStop(0.85, "#4d8e1f");
  grad.addColorStop(1, "#376915");

  ctx.fillStyle = grad;
  ctx.fillRect(x, y, GAME.pipeWidth, height);

  ctx.strokeStyle = "#2b5211";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 0.8, y + 0.8, GAME.pipeWidth - 1.6, height - 1.6);

  // Pipe lip
  const lipH = 22;
  const lipY = top ? y + height - lipH : y;
  const lipX = x - 3;
  const lipW = GAME.pipeWidth + 6;

  const lipGrad = ctx.createLinearGradient(lipX, 0, lipX + lipW, 0);
  lipGrad.addColorStop(0, "#4c8f1f");
  lipGrad.addColorStop(0.18, "#8de144");
  lipGrad.addColorStop(0.34, "#bcf780");
  lipGrad.addColorStop(0.58, "#72c52e");
  lipGrad.addColorStop(0.86, "#4d8e1f");
  lipGrad.addColorStop(1, "#356613");

  ctx.fillStyle = lipGrad;
  roundRectPath(ctx, lipX, lipY, lipW, lipH, 3);
  ctx.fill();
  ctx.strokeStyle = "#2b5211";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Subtle lip underside shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
  if (top) {
    ctx.fillRect(x + 1, lipY - 3, GAME.pipeWidth - 2, 3);
  } else {
    ctx.fillRect(x + 1, lipY + lipH, GAME.pipeWidth - 2, 3);
  }
}

function drawAiVisionOverlay(world) {
  if (appState.mode !== "ai" || !appState.showVision || world.phase !== "running") {
    return;
  }
  const nextPipe = world.getNextPipe();
  if (!nextPipe) {
    return;
  }

  const gapCenterY = nextPipe.gapY + nextPipe.gap * 0.5;
  const targetX = nextPipe.x + GAME.pipeWidth * 0.5;
  const birdX = world.bird.x + 12;
  const birdY = world.bird.y;
  const prob = trainer.actionConfidence ?? 0;
  const aligned = Math.abs(birdY - gapCenterY) <= 14;
  const isFlap = prob > 0.5;
  const t = appState.visualTime;

  const accent = isFlap ? "#fbbf24" : aligned ? "#34d399" : "#38bdf8";

  ctx.save();

  // Soft target zone inside gap
  ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
  ctx.fillRect(nextPipe.x, nextPipe.gapY, GAME.pipeWidth, nextPipe.gap);

  // Subtle dashed sightline to gap center
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(birdX, birdY);
  ctx.lineTo(targetX, gapCenterY);
  ctx.stroke();

  // Subtle top & bottom clearance guides
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  ctx.moveTo(birdX, birdY);
  ctx.lineTo(nextPipe.x + 4, nextPipe.gapY + 2);
  ctx.moveTo(birdX, birdY);
  ctx.lineTo(nextPipe.x + 4, nextPipe.gapY + nextPipe.gap - 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Clean rotating target reticle at gap center
  ctx.save();
  ctx.translate(targetX, gapCenterY);
  const pulse = 1 + Math.sin(t * 6) * 0.1;

  ctx.save();
  ctx.rotate(t * 1.8);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  for (let a = 0; a < 4; a += 1) {
    ctx.beginPath();
    ctx.arc(0, 0, 9.5 * pulse, a * (Math.PI / 2) + 0.3, a * (Math.PI / 2) + 1.1);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = aligned ? "rgba(52, 211, 153, 0.28)" : "rgba(56, 189, 248, 0.24)";
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function spawnCrashFeathers(x, y) {
  const style = BIRD_STYLES[appState.birdSkin] ?? BIRD_STYLES.classic;
  const palette = style.feathers;
  const count = 8;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 55 + Math.random() * 95;
    appState.feathers.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 65,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 7,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 4.5 + Math.random() * 3.5,
      size: 4.5 + Math.random() * 3.2,
      life: 1.8 + Math.random() * 0.7,
      maxLife: 2.2,
      color: palette[i % palette.length],
      isPixel: appState.birdSkin === "pixel",
    });
  }
  if (appState.feathers.length > 32) {
    appState.feathers.splice(0, appState.feathers.length - 32);
  }
}

function updateFeathers() {
  const dt = GAME.fixedDt;
  const floorY = GAME.height - GAME.floorHeight + 4;
  for (let i = appState.feathers.length - 1; i >= 0; i -= 1) {
    const f = appState.feathers[i];
    f.life -= dt;
    if (f.life <= 0) {
      appState.feathers.splice(i, 1);
      continue;
    }
    if (f.y < floorY) {
      // Air drag + gentle fluttering fall like real feathers!
      f.vx *= 0.96;
      f.vy = Math.min(f.vy + 165 * dt, 78);
      f.swayPhase += f.swaySpeed * dt;
      f.x += (f.vx + Math.sin(f.swayPhase) * 34) * dt;
      f.y = Math.min(floorY, f.y + f.vy * dt);
      f.rot += f.vRot * dt * 0.65;
      f.vRot *= 0.985;
    } else {
      f.vx = 0;
      f.vy = 0;
    }
  }
}

function drawFeathers() {
  if (appState.feathers.length === 0) {
    return;
  }
  ctx.save();
  for (const f of appState.feathers) {
    const alpha = clamp(f.life / 0.5, 0, 1);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = alpha;
    if (f.isPixel) {
      ctx.fillStyle = "#2b1b17";
      ctx.fillRect(-f.size * 0.6, -f.size * 0.35, f.size * 1.2, f.size * 0.7);
      ctx.fillStyle = f.color;
      ctx.fillRect(-f.size * 0.45, -f.size * 0.22, f.size * 0.9, f.size * 0.44);
    } else {
      // Sculpted soft feather with central quill vein
      ctx.fillStyle = f.color;
      ctx.strokeStyle = "rgba(45, 25, 10, 0.55)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-f.size, 0);
      ctx.quadraticCurveTo(-f.size * 0.2, -f.size * 0.58, f.size, 0);
      ctx.quadraticCurveTo(-f.size * 0.2, f.size * 0.58, -f.size, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.9, 0);
      ctx.lineTo(f.size * 0.75, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBirdTrail() {
  if (appState.trail.length === 0) {
    return;
  }
  ctx.save();
  for (const p of appState.trail) {
    const t = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = t * p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * t), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function updateBirdTrail(world) {
  const dt = GAME.fixedDt;
  for (let i = appState.trail.length - 1; i >= 0; i -= 1) {
    const p = appState.trail[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      appState.trail.splice(i, 1);
    }
  }

  if (world.phase !== "running" || (appState.mode === "ai" && appState.aiPaused)) {
    return;
  }

  const isAi = appState.mode === "ai";
  const style = BIRD_STYLES[appState.birdSkin] ?? BIRD_STYLES.classic;
  // Emit sleek slipstream particles behind the bird
  if (Math.random() < (isAi || appState.birdSkin === "cyber" || appState.birdSkin === "royal" ? 0.65 : 0.35)) {
    appState.trail.push({
      x: world.bird.x - 14 + (Math.random() - 0.5) * 4,
      y: world.bird.y + 2 + (Math.random() - 0.5) * 6,
      vx: -currentLevel().scrollSpeed * 0.72 - Math.random() * 20,
      vy: (Math.random() - 0.5) * 18,
      r: appState.birdSkin === "pixel" ? 2.2 : isAi ? 2.4 + Math.random() * 1.8 : 2.2 + Math.random() * 1.6,
      life: isAi ? 0.34 : 0.26,
      maxLife: isAi ? 0.34 : 0.26,
      alpha: isAi ? 0.62 : 0.45,
      color: appState.birdSkin === "cyber" ? (Math.random() < 0.5 ? "#34d399" : "#38bdf8") : style.trail,
    });
  }
  if (appState.trail.length > 42) {
    appState.trail.splice(0, appState.trail.length - 42);
  }
}

function drawBird(world) {
  const { x, y, angle, wingFrame, wingTimer } = world.bird;
  const isAi = appState.mode === "ai";
  const isDead = world.phase === "dead";
  const birdType = appState.birdSkin;

  drawBirdTrail();

  ctx.save();
  ctx.translate(x, y);

  // Soft energy aura for Cyber, Royal, or AI mode
  if ((isAi || birdType === "cyber" || birdType === "royal") && !isDead) {
    const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 26);
    if (birdType === "royal") {
      glow.addColorStop(0, "rgba(250, 204, 21, 0.32)");
      glow.addColorStop(0.6, "rgba(167, 139, 250, 0.14)");
      glow.addColorStop(1, "rgba(167, 139, 250, 0)");
    } else {
      glow.addColorStop(0, "rgba(56, 189, 248, 0.3)");
      glow.addColorStop(0.6, "rgba(52, 211, 153, 0.12)");
      glow.addColorStop(1, "rgba(52, 211, 153, 0)");
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(angle);

  if (birdType === "pixel") {
    drawPixelBirdSprite(wingFrame, isDead);
    ctx.restore();
    return;
  }

  if (birdType === "cyber") {
    drawCyberPilotBird(wingTimer, wingFrame, isDead);
    ctx.restore();
    return;
  }

  if (birdType === "royal") {
    drawRoyalBird(wingTimer, isDead);
    ctx.restore();
    return;
  }

  // Default: Classic Cute Canary
  drawClassicCuteBird(wingTimer, isDead);
  ctx.restore();
}

function drawClassicCuteBird(wingTimer, isDead) {
  // Extra adorable, chubby kawaii canary!
  // 1. Tiny stubby cute tail
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = "#5c2c0c";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-18.5, -3.5, -17.5, 1.5);
  ctx.quadraticCurveTo(-17, 5.5, -11, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Super cute tiny sprout curl on top of head
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(-2, -11.5);
  ctx.quadraticCurveTo(-5, -17, -0.5, -15.8);
  ctx.quadraticCurveTo(3, -15, 2.5, -11.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Extra plump, chubby round pastel-golden body
  const bodyGrad = ctx.createRadialGradient(-3, -5, 2, 0, 2, 17);
  bodyGrad.addColorStop(0, "#fefce8");
  bodyGrad.addColorStop(0.35, "#fef08a");
  bodyGrad.addColorStop(0.75, "#facc15");
  bodyGrad.addColorStop(1, "#f59e0b");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#5c2c0c";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15.2, 13.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft marshmallow cream belly + sunlit top shine
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 14.2, 12.0, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#fffef5";
  ctx.beginPath();
  ctx.ellipse(2, 9.2, 11.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.ellipse(-2.5, -7.5, 8.5, 3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Cute soft flutter wing
  drawLayeredWing(wingTimer, isDead, ["#ffffff", "#fefce8", "#fef08a"], "#78350f");

  // 5. Huge adorable kawaii sparkling eye!
  drawGlossyEye(5.8, -3.2, 6.1, "#5c2c0c", "#92400e", isDead);

  // Big sweet rosy pink blush cheek
  ctx.fillStyle = "rgba(251, 113, 133, 0.48)";
  ctx.beginPath();
  ctx.ellipse(3.8, 3.4, 3.8, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Tiny sweet button beak
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#5c2c0c";
  ctx.lineWidth = 1.45;
  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.moveTo(11.2, -0.8);
  ctx.quadraticCurveTo(17.5, -0.6, 18.6, 1.8);
  ctx.quadraticCurveTo(16.2, 4.0, 11.0, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(11.2, 3.2);
  ctx.quadraticCurveTo(15.2, 3.4, 16.5, 4.4);
  ctx.quadraticCurveTo(14.0, 5.8, 11.2, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawLayeredWing(wingTimer, isDead, stops, outline) {
  const continuousFlap = isDead ? 0.14 : Math.sin(wingTimer * 22) * 0.54;
  const wingOffsetY = isDead ? 1.8 : 1.5 + Math.sin(wingTimer * 22) * 2.4;
  ctx.save();
  ctx.translate(-4.4, wingOffsetY);
  ctx.rotate(continuousFlap);

  const wingGrad = ctx.createLinearGradient(0, -6, 0, 6);
  wingGrad.addColorStop(0, stops[0]);
  wingGrad.addColorStop(0.65, stops[1]);
  wingGrad.addColorStop(1, stops[2]);

  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.45;
  ctx.lineJoin = "round";

  // Scalloped 3-feather primary wing contour
  ctx.beginPath();
  ctx.moveTo(6.8, -2.4);
  ctx.quadraticCurveTo(1.8, -6.5, -5.2, -4.6);
  ctx.quadraticCurveTo(-10.2, -2.5, -9.2, 0.8);
  ctx.quadraticCurveTo(-7.2, 1.8, -6.2, 1.2);
  ctx.quadraticCurveTo(-7.4, 4.2, -3.6, 4.6);
  ctx.quadraticCurveTo(-1.8, 4.6, -1.0, 3.6);
  ctx.quadraticCurveTo(1.8, 5.4, 5.8, 2.8);
  ctx.quadraticCurveTo(8.4, 0.4, 6.8, -2.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner covert feather accent line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(3.8, -2.2);
  ctx.quadraticCurveTo(-1, -3.5, -5.5, -1.8);
  ctx.stroke();
  ctx.restore();
}

function drawCyberPilotBird(wingTimer, wingFrame, isDead) {
  // 1. Layered cyan-emerald tail feathers
  const tailKick = wingFrame === 2 ? -0.14 : wingFrame === 1 ? 0.12 : 0;
  ctx.save();
  ctx.translate(-13, 1);
  ctx.rotate(tailKick);
  ctx.strokeStyle = "#0f2940";
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";

  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.moveTo(2, -2);
  ctx.quadraticCurveTo(-7, -9, -11, -5);
  ctx.quadraticCurveTo(-7, -1, 0, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.moveTo(2, 1);
  ctx.quadraticCurveTo(-8, 1, -10, 5.5);
  ctx.quadraticCurveTo(-4, 6, 2, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Swept-back cyber crest
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = "#0f2940";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-2, -10.5);
  ctx.quadraticCurveTo(-9, -17.5, -12, -13);
  ctx.quadraticCurveTo(-8, -11.5, -5, -9.5);
  ctx.quadraticCurveTo(-8, -14, -4, -15.5);
  ctx.quadraticCurveTo(1, -14.5, 4, -10.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Sleek metallic-amber & pearl body
  const bodyGrad = ctx.createRadialGradient(-3, -5, 2, 0, 1, 18);
  bodyGrad.addColorStop(0, "#fef08a");
  bodyGrad.addColorStop(0.48, "#fbbf24");
  bodyGrad.addColorStop(0.86, "#f59e0b");
  bodyGrad.addColorStop(1, "#c2410c");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#0f2940";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#f0f9ff";
  ctx.beginPath();
  ctx.ellipse(3, 8.2, 11.5, 5.8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Scalloped aero wing
  const flap = isDead ? 0.1 : Math.sin(wingTimer * 24) * 0.56;
  ctx.save();
  ctx.translate(-4.5, isDead ? 1.5 : 1.5 + Math.sin(wingTimer * 24) * 2.5);
  ctx.rotate(flap);
  const wingGrad = ctx.createLinearGradient(0, -6, 0, 6);
  wingGrad.addColorStop(0, "#ffffff");
  wingGrad.addColorStop(0.7, "#e0f2fe");
  wingGrad.addColorStop(1, "#7dd3fc");
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = "#0f2940";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(7, -2.5);
  ctx.quadraticCurveTo(2, -6.8, -5.5, -4.5);
  ctx.quadraticCurveTo(-10.5, -2.2, -9.5, 1.2);
  ctx.quadraticCurveTo(-7.5, 2.2, -6.5, 1.5);
  ctx.quadraticCurveTo(-7.5, 4.5, -3.5, 4.8);
  ctx.quadraticCurveTo(1.5, 5.6, 5.5, 3.2);
  ctx.quadraticCurveTo(8.5, 0.8, 7, -2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Eye + Glowing Cyber HUD Visor with LED hinge
  drawGlossyEye(6.6, -3.4, 4.9, "#0f2940", "#0ea5e9", isDead);

  ctx.save();
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14.5, -3.2);
  ctx.lineTo(1.8, -3.8);
  ctx.stroke();

  // Glowing emerald LED status dot on visor hinge
  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.arc(0.5, -3.7, 1.6, 0, Math.PI * 2);
  ctx.fill();

  const visorGrad = ctx.createLinearGradient(1, -8, 13, 2);
  visorGrad.addColorStop(0, "rgba(56, 189, 248, 0.84)");
  visorGrad.addColorStop(0.55, "rgba(16, 185, 129, 0.7)");
  visorGrad.addColorStop(1, "rgba(14, 165, 233, 0.9)");
  roundRectPath(ctx, 1.5, -8.2, 12.2, 8.6, 3.6);
  ctx.fillStyle = visorGrad;
  ctx.fill();
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.moveTo(4, -7.2);
  ctx.lineTo(7.2, -7.2);
  ctx.lineTo(4.2, -1);
  ctx.lineTo(2.6, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawRoundedBeak("#fb7145", "#dc2626", "#0f2940");
}

function drawPixelBirdSprite(wingFrame, isDead) {
  // Crisp retro 8-bit Flappy Bird pixel art!
  const p = 2;
  const px = (gx, gy, gw, gh, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(gx * p, gy * p, gw * p, gh * p);
  };

  // Dark pixel outline silhouette
  px(-7, -5, 13, 1, "#2b1b17");
  px(-8, -4, 1, 8, "#2b1b17");
  px(-7, 4, 13, 1, "#2b1b17");
  px(6, -4, 1, 8, "#2b1b17");

  // Golden pixel body + shading
  px(-7, -4, 13, 8, "#facc15");
  px(-6, -4, 10, 2, "#fef08a");
  px(-6, 2, 11, 2, "#ea580c");
  px(-5, 3, 9, 1, "#f97316");

  // Animated pixel wing
  const wy = isDead ? 0 : wingFrame === 2 ? -2 : wingFrame === 1 ? 2 : 0;
  px(-6, wy - 1, 6, 4, "#2b1b17");
  px(-5, wy, 4, 2, "#fffbeb");

  // Pixel white eye
  px(1, -4, 5, 5, "#2b1b17");
  px(2, -3, 3, 3, "#ffffff");
  if (isDead) {
    px(2, -3, 1, 1, "#0f172a");
    px(4, -3, 1, 1, "#0f172a");
    px(3, -2, 1, 1, "#0f172a");
    px(2, -1, 1, 1, "#0f172a");
    px(4, -1, 1, 1, "#0f172a");
  } else {
    px(4, -2, 1, 2, "#0f172a");
  }

  // Classic chunky pixel red-orange beak
  px(5, -1, 6, 4, "#2b1b17");
  px(6, 0, 4, 1, "#ef4444");
  px(6, 2, 3, 1, "#dc2626");
}

function drawRoyalBird(wingTimer, isDead) {
  // 1. Regal feathered tail
  ctx.fillStyle = "#a78bfa";
  ctx.strokeStyle = "#2e1065";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, -1);
  ctx.quadraticCurveTo(-21, -6, -19, 1);
  ctx.quadraticCurveTo(-21, 6, -12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Plump royal violet-lavender body
  const bodyGrad = ctx.createRadialGradient(-3, -5, 2, 0, 2, 17);
  bodyGrad.addColorStop(0, "#ede9fe");
  bodyGrad.addColorStop(0.45, "#a78bfa");
  bodyGrad.addColorStop(0.85, "#7c3aed");
  bodyGrad.addColorStop(1, "#4c1d95");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#2e1065";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft pearl belly
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 14.5, 11, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#faf5ff";
  ctx.beginPath();
  ctx.ellipse(2, 8.2, 11, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.ellipse(-2, -6.5, 8, 3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Gleaming Golden Crown on top!
  ctx.save();
  ctx.translate(-1, -11.5);
  ctx.rotate(-0.08);
  const crownGrad = ctx.createLinearGradient(0, -8, 0, 2);
  crownGrad.addColorStop(0, "#fef08a");
  crownGrad.addColorStop(0.5, "#facc15");
  crownGrad.addColorStop(1, "#d97706");
  ctx.fillStyle = crownGrad;
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1.3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-6.5, 1.5);
  ctx.lineTo(-7.5, -6.5);
  ctx.lineTo(-3, -3);
  ctx.lineTo(0, -8.5);
  ctx.lineTo(3, -3);
  ctx.lineTo(7.5, -6.5);
  ctx.lineTo(6.5, 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny ruby & sapphire gems on crown
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(0, -1.8, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(-4.2, -1.2, 0.9, 0, Math.PI * 2);
  ctx.arc(4.2, -1.2, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Smooth gold-trimmed layered wing
  drawLayeredWing(wingTimer, isDead, ["#ffffff", "#f5f3ff", "#ddd6fe"], "#4c1d95");

  // 5. Big cute sparkling eye with amethyst iris + rosy blush
  drawGlossyEye(6.2, -3.2, 5.4, "#2e1065", "#9333ea", isDead);
  ctx.fillStyle = "rgba(244, 114, 182, 0.38)";
  ctx.beginPath();
  ctx.ellipse(4.8, 2.6, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Golden beak
  drawRoundedBeak("#fbbf24", "#d97706", "#2e1065");
}

function drawGlossyEye(cx, cy, r, outline, irisColor, isDead) {
  // Subtle eye socket shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
  ctx.beginPath();
  ctx.arc(cx - 0.3, cy + 0.6, r + 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Bright sclera
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isDead) {
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.75;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 1.9, cy - 1.9);
    ctx.lineTo(cx + 2.0, cy + 2.0);
    ctx.moveTo(cx + 2.0, cy - 1.9);
    ctx.lineTo(cx - 1.9, cy + 2.0);
    ctx.stroke();
  } else {
    // Rich colored iris ring
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.arc(cx + 1.5, cy, r * 0.56, 0, Math.PI * 2);
    ctx.fill();

    // Deep glossy pupil
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx + 1.8, cy, r * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Dual starlight catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + 2.5, cy - 1.2, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 0.6, cy + 1.1, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoundedBeak(topColor, botColor, outline) {
  ctx.lineJoin = "round";
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;

  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.moveTo(11, -1.4);
  ctx.quadraticCurveTo(18.8, -1.6, 21.2, 1.4);
  ctx.quadraticCurveTo(17.6, 3.6, 11, 3.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy top shine + tiny nostril dot
  ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
  ctx.beginPath();
  ctx.ellipse(15.2, -0.1, 2.8, 0.75, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(69, 26, 3, 0.45)";
  ctx.beginPath();
  ctx.arc(13.8, 0.4, 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = botColor;
  ctx.beginPath();
  ctx.moveTo(11.2, 3.1);
  ctx.quadraticCurveTo(16.6, 3.2, 18.8, 4.4);
  ctx.quadraticCurveTo(15.2, 6.6, 11.2, 5.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function roundRectPath(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + w - r, y);
  context.quadraticCurveTo(x + w, y, x + w, y + r);
  context.lineTo(x + w, y + h - r);
  context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  context.lineTo(x + r, y + h);
  context.quadraticCurveTo(x, y + h, x, y + h - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function drawScore(world) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  const value = String(world.score);

  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
  ctx.lineJoin = "round";
  ctx.strokeText(value, GAME.width / 2, 54);

  ctx.fillStyle = "#ffffff";
  ctx.fillText(value, GAME.width / 2, 54);
  ctx.restore();
}

function drawBanner(title, subtitle, y) {
  ctx.save();
  ctx.textAlign = "center";

  // Subtle frosted backing pill
  roundRectPath(ctx, 44, y - 34, GAME.width - 88, 70, 16);
  ctx.fillStyle = "rgba(9, 14, 25, 0.56)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#fef08a";
  ctx.fillText(title, GAME.width / 2, y - 4);

  ctx.font = '600 10.5px "Inter", sans-serif';
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(subtitle, GAME.width / 2, y + 20);
  ctx.restore();
}

function drawModeSpecificOverlay(world) {
  if (appState.mode === "player") {
    if (world.phase === "ready") {
      drawBanner("GET READY", "Press Space, click, or tap to flap", 162);
    } else if (world.phase === "dead") {
      drawBanner("GAME OVER", "Press Space or click to retry", 156);
      drawGameOverCard(world);
    }
    return;
  }

  if (appState.aiPaused) {
    drawBanner("TRAINING PAUSED", "Click canvas to resume evolution", 162);
  }
}

function drawGameOverCard(world) {
  ctx.save();
  roundRectPath(ctx, 64, 228, 160, 86, 16);
  ctx.fillStyle = "rgba(9, 14, 25, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 191, 36, 0.38)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.font = '600 10px "Inter", sans-serif';
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("RUN SCORE", 84, 258);
  ctx.fillText("BEST SCORE", 84, 288);

  ctx.textAlign = "right";
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(world.score), 204, 260);
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(String(appState.playerBestScore), 204, 290);
  ctx.restore();
}

function render(world) {
  ctx.save();
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  drawBackground(world);
  drawPipes(world);
  drawAiVisionOverlay(world);
  drawBird(world);
  drawFeathers();
  drawScore(world);
  drawModeSpecificOverlay(world);

  // Brief impact flash on collision like classic Flappy Bird
  if (world.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(world.hitFlash / 0.22) * 0.55})`;
    ctx.fillRect(0, 0, GAME.width, GAME.height);
  }
  ctx.restore();
}

function syncUi() {
  const world = activeWorld();
  appState.playerScore = playerWorld.score;
  appState.playerBestScore = Math.max(appState.playerBestScore, playerWorld.score);
  appState.generation = trainer.generation;
  appState.reward = appState.mode === "ai" ? trainer.demoReward ?? 0 : world.reward;
  appState.entropy = Math.abs((trainer.previewFlap ?? 0.5) - 0.5) * 2;

  // Live header status indicator
  const isAiRunning = appState.mode === "ai" && !appState.aiPaused;
  ui.liveDot.classList.toggle("is-live", isAiRunning);
  ui.liveDot.classList.toggle("is-paused", appState.mode === "ai" && appState.aiPaused);
  ui.statusEyebrow.textContent = isAiRunning
    ? `Evolving · Gen ${trainer.generation}`
    : appState.mode === "ai"
      ? "Training paused"
      : "Real-time agent training";

  ui.telemetryStatusPill.textContent = isAiRunning
    ? "Live"
    : appState.mode === "ai"
      ? "Paused"
      : "Standby";
  ui.telemetryStatusPill.classList.toggle("is-live", isAiRunning);
  ui.telemetrySubtitle.textContent = isAiRunning
    ? `${trainer.simStepsPerFrame * 60} sim ticks/s · ${trainer.populationSize} parallel birds`
    : appState.mode === "ai"
      ? "Click game canvas to resume"
      : 'Click "Watch AI Learn" to evolve';

  ui.parameterLabel.textContent = `${trainer.bestNetwork.params} parameters`;
  ui.networkShape.textContent = trainer.bestNetwork.label;
  ui.generation.textContent = String(trainer.generation);
  ui.playerScore.textContent = String(playerWorld.score);
  ui.aiScore.textContent = String(trainer.demoWorld.score);
  ui.playerBestScore.textContent = String(appState.playerBestScore);
  ui.aiBestScore.textContent = String(trainer.bestScore);
  ui.reward.textContent = appState.reward.toFixed(2);
  ui.entropy.textContent = appState.entropy.toFixed(2);
  ui.learningRate.textContent = `${trainer.aliveCount}/${trainer.populationSize}`;

  // Sound button
  ui.soundToggle.setAttribute("aria-pressed", String(!sound.muted));
  ui.soundLabel.textContent = sound.muted ? "Off" : "On";
  ui.soundIconOn.hidden = sound.muted;
  ui.soundIconOff.hidden = !sound.muted;

  // Telemetry metrics
  ui.telemetryMode.textContent =
    appState.mode === "ai" ? (appState.aiPaused ? "Paused" : "Live evolution") : "Player mode";
  ui.telemetryModel.textContent = `${trainer.bestNetwork.params} params`;
  ui.telemetryGeneration.textContent = String(trainer.generation);
  ui.telemetryRuns.textContent = String(trainer.totalRuns);
  ui.telemetryEvalAvg.textContent = trainer.evalAverage.toFixed(2);
  ui.telemetryPopAvg.textContent = trainer.popEvalAverage.toFixed(2);
  ui.telemetryBestAvg.textContent = trainer.bestEvalAverage.toFixed(2);
  ui.telemetryLastScore.textContent = String(trainer.lastScore);
  ui.telemetryBestScore.textContent = String(trainer.bestScore);
  ui.telemetryWarmStart.textContent = `${Math.round(trainer.warmStartRatio * 100)}%`;
  ui.telemetrySigma.textContent = trainer.mutationScale.toFixed(2);

  // Eval trend delta vs previous generation
  const hist = trainer.evalHistory;
  if (hist.length >= 2) {
    const delta = hist[hist.length - 1] - hist[hist.length - 2];
    const sign = delta > 0 ? "+" : "";
    ui.telemetryEvalDelta.textContent = `${sign}${delta.toFixed(2)} Δ`;
    ui.telemetryEvalDelta.classList.toggle("is-up", delta > 0);
    ui.telemetryEvalDelta.classList.toggle("is-down", delta < 0);
  } else {
    ui.telemetryEvalDelta.textContent = "top 6";
    ui.telemetryEvalDelta.classList.remove("is-up", "is-down");
  }

  // Flap probability meter
  const flapPct = Math.round(clamp(trainer.previewFlap, 0, 1) * 100);
  ui.telemetryPreviewFlap.textContent = `${flapPct}%`;
  ui.flapMeterFill.style.width = `${flapPct}%`;

  ui.telemetryEvalCaption.textContent =
    hist.length > 0 ? `Last ${hist.length} gen${hist.length === 1 ? "" : "s"}` : "Waiting…";
  ui.netVisCaption.textContent = trainer.bestNetwork.label;

  // Clean top HUD bar (never covers gameplay!)
  const lvl = currentLevel();
  ui.hudDot.classList.toggle("is-live", isAiRunning);
  ui.hudGen.textContent = `${lvl.code} ${lvl.name.toUpperCase()} · GEN ${trainer.generation}`;
  ui.hudParams.textContent = `${trainer.bestNetwork.params}P`;
  ui.hudAlive.textContent = `${trainer.aliveCount}/${trainer.populationSize}`;
  ui.hudActionBadge.textContent = flapPct > 50 ? `FLAP ${flapPct}%` : `GLIDE ${flapPct}%`;
  ui.hudActionBadge.classList.toggle("is-flap", flapPct > 50);

  updateNarrator(world, flapPct, isAiRunning);

  if (!ui.modal.hidden) {
    if (activeTopic === "brain") {
      updateLiveBrainModalNumbers();
    } else if (activeTopic === "evolution") {
      updateLiveFlockGrid();
    }
  }

  drawNeuralNetVisualizer();
  drawEvalChart();
}

function updateNarrator(world, flapPct, isAiRunning) {
  if (appState.mode === "player") {
    if (world.phase === "ready") {
      ui.narratorText.textContent =
        'Player mode: press Space to fly, or switch to "Watch AI Learn" to watch 36 neural networks evolve.';
    } else if (world.phase === "dead") {
      ui.narratorText.textContent = `You cleared ${world.score} pipe${world.score === 1 ? "" : "s"}. Notice how the AI brain on the right still predicts what it would do!`;
    } else {
      ui.narratorText.textContent = `Live AI shadow: watching your flight — its ${trainer.bestNetwork.params}-param brain currently suggests ${flapPct > 52 ? "FLAP" : "GLIDE"} (${flapPct}%).`;
    }
    return;
  }

  if (appState.aiPaused) {
    ui.narratorText.textContent = `Training paused at Gen ${trainer.generation}. Click any card or metric to inspect the AI's math, or click the canvas to resume.`;
    return;
  }

  const nextPipe = world.getNextPipe();
  if (!nextPipe) {
    return;
  }
  const gapCenter = nextPipe.gapY + nextPipe.gap * 0.5;
  const dy = Math.round(world.bird.y - gapCenter);
  const dx = Math.max(0, Math.round(nextPipe.x - world.bird.x));
  const posWord = dy > 8 ? `${dy}px below` : dy < -8 ? `${Math.abs(dy)}px above` : "aligned with";
  const decision = flapPct > 52 ? `FLAPPING (${flapPct}%)` : `gliding (${flapPct}%)`;
  ui.narratorText.textContent = `Gen ${trainer.generation} (${trainer.aliveCount}/36 flying): Best bird is ${dx}px from pipe, ${posWord} gap center → ${decision}.`;
}

function updateFrame() {
  appState.visualTime += GAME.fixedDt;
  if (appState.mode === "ai") {
    updateAi();
  } else {
    updatePlayer();
  }
  updateBirdTrail(activeWorld());
  updateFeathers();
}

function frame(now) {
  const delta = Math.min(0.05, (now - appState.lastTime) / 1000);
  appState.lastTime = now;
  appState.accumulator += delta;

  while (appState.accumulator >= GAME.fixedDt) {
    updateFrame();
    appState.accumulator -= GAME.fixedDt;
  }

  render(activeWorld());
  syncUi();
  requestAnimationFrame(frame);
}

// ============================================================
// EVENT LISTENERS
// ============================================================
ui.playerModeButton.addEventListener("click", () => {
  setMode("player");
});

ui.aiModeButton.addEventListener("click", () => {
  sound.unlock();
  setMode("ai");
});

ui.soundToggle.addEventListener("click", () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  syncUi();
});

ui.visionToggle.addEventListener("click", () => {
  appState.showVision = !appState.showVision;
  ui.visionToggle.classList.toggle("is-on", appState.showVision);
  ui.visionToggle.setAttribute("aria-pressed", String(appState.showVision));
});

ui.speedToggle.addEventListener("click", () => {
  appState.speedIndex = (appState.speedIndex + 1) % SPEED_PRESETS.length;
  const preset = SPEED_PRESETS[appState.speedIndex];
  trainer.simStepsPerFrame = preset.steps;
  ui.speedToggle.textContent = preset.label;
  ui.speedToggle.classList.toggle("is-on", appState.speedIndex > 0);
});

ui.parameterSlider.addEventListener("input", (event) => {
  trainer.setParamBudget(Number(event.target.value));
  if (playerWorld.phase === "dead" && playerWorld.deadTimer < 0.35) {
    return;
  }

  playerWorld.reset(randomSeed(), false);
  updateArchitectureReadout();
});

let activeTopic = "model";

function renderTopicContent(topic) {
  activeTopic = topic;
  ui.topicTabs.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.tab === topic);
  });

  const net = trainer.bestNetwork;
  const { formula } = describeArchitecture(net);

  if (topic === "model") {
    ui.modalTitle.textContent = "1. Inside the AI Brain (Model & Params)";
    const layer2Row =
      net.hiddenB > 0
        ? `
          <div class="decoder-item">
            <span class="decoder-num">${net.hiddenB}</span>
            <div class="decoder-text">
              <strong>Layer 2 — Strategy Combiners</strong>
              <span>${net.hiddenB} deeper neurons combine Layer 1's signals into smarter reflexes (e.g. "pipe is close AND I'm rising → don't flap!").</span>
            </div>
          </div>
        `
        : "";

    ui.modalContent.innerHTML = `
      <div class="vis-card">
        <p class="vis-card__title">
          <span>What Does <span class="mono">${net.label}</span> Mean?</span>
          <span class="badge badge--emerald">MLP</span>
        </p>
        <p class="vis-card__lead">
          That shape shows how many <strong>neurons</strong> (tiny math units) are in each column of the bird's brain, read left to right:
        </p>
        <div class="decoder-list">
          <div class="decoder-item">
            <span class="decoder-num">${net.inputSize}</span>
            <div class="decoder-text">
              <strong>Inputs — The Bird's 6 Eyes</strong>
              <span>6 live measurements from the game (height, speed, distance to pipe, gap edges, progress).</span>
            </div>
          </div>
          <div class="decoder-item">
            <span class="decoder-num">${net.hiddenA}</span>
            <div class="decoder-text">
              <strong>Layer 1 — Pattern Detectors</strong>
              <span>${net.hiddenA} neurons that each read all 6 eyes and spot basic situations like "I'm falling too low!"</span>
            </div>
          </div>
          ${layer2Row}
          <div class="decoder-item">
            <span class="decoder-num">1</span>
            <div class="decoder-text">
              <strong>Output — Final Flap Decision</strong>
              <span>1 neuron outputs a 0%–100% chance to flap. Above <strong>50%</strong> = FLAP! Below = GLIDE.</span>
            </div>
          </div>
        </div>
        <p class="mini-formula">${formula}</p>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">What Are the ${net.params} "Parameters"?</p>
        <p class="vis-card__lead">
          Think of each parameter like a <strong>volume knob</strong> on a soundboard. Every connection between neurons has a <strong>weight</strong> knob (how much to care about that signal), and each neuron has a <strong>bias</strong> knob (how easy it is to trigger). Training simply turns these <strong>${net.params} knobs</strong> until the bird flies!
        </p>
        <div class="scale-compare">
          <div class="scale-chip">
            <strong class="mono">${net.params} knobs</strong>
            <span>This bird's fast reflex brain</span>
          </div>
          <div class="scale-chip">
            <strong class="mono">~100M</strong>
            <span>Self-driving vision models</span>
          </div>
          <div class="scale-chip">
            <strong class="mono">1 Trillion</strong>
            <span>ChatGPT-class LLMs</span>
          </div>
        </div>
      </div>

      <div class="sandbox">
        <p class="vis-card__title">
          <span>Interactive: Be a Neuron!</span>
          <span style="font-size:0.68rem;color:#0284c7;">Drag the sliders</span>
        </p>
        <p class="vis-card__lead">
          A neuron multiplies each input by a weight, adds them up, and passes the total into <code>sigmoid()</code> (a math function that squeezes any number into <strong>0%–100%</strong>):
        </p>
        <div class="sandbox__row">
          <span>Below gap (×2.4)</span>
          <input id="sb-dy" type="range" min="-100" max="100" value="40" />
          <span id="sb-dy-val" class="mono">+40px</span>
        </div>
        <div class="sandbox__row">
          <span>Falling (×1.6)</span>
          <input id="sb-vy" type="range" min="-100" max="100" value="35" />
          <span id="sb-vy-val" class="mono">+35</span>
        </div>
        <div class="sandbox__result">
          <span id="sb-math" class="mono">sigmoid(+1.37) = 80%</span>
          <span id="sb-decision" class="sandbox__badge is-flap">FLAP!</span>
        </div>
      </div>
    `;
    wireNeuronSandbox();
    return;
  }

  if (topic === "brain") {
    ui.modalTitle.textContent = "2. Watch the AI Think in Real Time";
    ui.modalContent.innerHTML = `
      <div class="gauge-box">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <span style="font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9dc0d4;">Live Flap Confidence</span>
          <strong id="live-brain-summary" class="mono" style="font-size:0.95rem;color:#fde047;">0% · GLIDE</strong>
        </div>
        <div class="gauge-track">
          <div id="live-gauge-fill" class="gauge-fill" style="width:0%"></div>
          <div class="gauge-mark" title="52% Flap threshold"></div>
        </div>
        <div class="gauge-labels mono">
          <span>0% Glide</span>
          <span>▲ 50% = Flap!</span>
          <span>100% Flap</span>
        </div>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">
          <span>The 6 Live Sensors ("Eyes")</span>
          <span style="font-size:0.66rem;color:#64748b;">Pink = − · Blue = +</span>
        </p>
        <p class="vis-card__lead">
          The AI doesn't see pixels like a human — 60 times a second it reads these 6 clean numbers and reacts:
        </p>
        <div id="live-sensor-bars" class="live-sensor-list"></div>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">What Do "AI Vision" &amp; "Speed: 1× / 2× / 4×" Do?</p>
        <p class="vis-card__lead">
          <strong>AI Vision:</strong> Draws the subtle dashed target lines and gap reticle on the game screen so you can see the exact pipe gap center and edges the AI's sensors are measuring.<br/>
          <strong>Speed: 1× / 2× / 4×:</strong> Speeds up how fast the <em>36 invisible background birds</em> train (up to 4× faster generations!) while keeping the visible champion bird flying at normal human-watchable speed!
        </p>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">How to Read the Glowing Brain on the Right</p>
        <p class="vis-card__lead">
          Each vertical column of dots is one layer (<code>${net.label}</code>). <strong>Blue/green</strong> dots are firing strongly (+); <strong>pink</strong> dots are pushing the opposite way (−). When the final right dot glows <strong>gold</strong>, the bird flaps!
        </p>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">AI Engineering Tip: Feature Normalization</p>
        <p>
          Notice every number stays near <code>−1</code> to <code>+1</code>. Dividing raw pixels by screen size stops huge numbers from overpowering smaller ones — a core best practice in every real ML pipeline.
        </p>
      </div>
    `;
    updateLiveBrainModalNumbers();
    return;
  }

  if (topic === "evolution") {
    ui.modalTitle.textContent = "3. How 36 Birds Learn by Evolution";
    ui.modalContent.innerHTML = `
      <div class="vis-card">
        <p class="vis-card__title">Why 36 Invisible Birds + 1 Bird on Screen?</p>
        <p class="vis-card__lead">
          To learn super fast, <strong>36 invisible AI birds</strong> fly the exact same pipe course simultaneously in the background! The single bird you watch on screen is a live replay of the <strong>#1 champion brain</strong> found so far.
        </p>
        <div class="evo-steps">
          <div class="evo-step"><span class="evo-step__num">1</span><strong>36 Fly</strong><span>All test at once</span></div>
          <div class="evo-step"><span class="evo-step__num">2</span><strong>Top 6 Win</strong><span>Best survive</span></div>
          <div class="evo-step"><span class="evo-step__num">3</span><strong>Mutate</strong><span>Tweak knobs</span></div>
          <div class="evo-step"><span class="evo-step__num">4</span><strong>Next Gen</strong><span>Smarter flock</span></div>
        </div>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">
          <span>Live 36-Bird Flock (Gen <span id="flock-gen-num" class="mono">${trainer.generation}</span>)</span>
          <span id="flock-alive-label" class="mono" style="font-size:0.72rem;color:#059669;">${trainer.aliveCount}/36 flying</span>
        </p>
        <p class="vis-card__lead">
          <strong>Each box = 1 of the 36 background birds.</strong> The <strong>number inside each box</strong> is how many pipes that bird has cleared so far!
        </p>
        <p class="vis-card__lead" style="margin-top:4px;font-size:0.72rem;">
          <strong>Gold</strong> = #1 leader · <strong>Green</strong> = still flying right now · <strong>Gray</strong> = crashed
        </p>
        <div id="live-flock-grid" class="flock-grid"></div>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Warm-Start (70%) &amp; Mutation Strength (σ = ${trainer.mutationScale.toFixed(2)})</p>
        <p>
          <strong>Warm-Start:</strong> 70% of Gen 0 starts with a simple starter reflex (like pre-training a robot so it doesn't just flop on the floor).<br/>
          <strong>Mutation (σ):</strong> How much we randomly wiggle each brain's knobs when breeding the next generation — small tweaks refine timing, bigger tweaks explore bold new moves!
        </p>
      </div>
    `;
    updateLiveFlockGrid();
    return;
  }

  if (topic === "eval") {
    ui.modalTitle.textContent = "4. Understanding Scores, Rewards & Graphs";
    ui.modalContent.innerHTML = `
      <div class="vis-card">
        <p class="vis-card__title">Why Are There Two Lines on the Graph?</p>
        <p class="vis-card__lead">
          Every generation tests all 36 birds on a fresh pipe layout: 6 proven winners + 30 mutated experimenters:
        </p>
        <div class="split-bar">
          <div class="split-bar__elite">6 Elites</div>
          <div class="split-bar__explore">30 Mutated Testers</div>
        </div>
        <div class="scale-compare" style="grid-template-columns:1fr 1fr;margin-top:10px;">
          <div class="scale-chip" style="border-color:rgba(245,158,11,0.4);background:#fffbeb;">
            <strong class="mono" style="color:#b45309;">${trainer.evalAverage.toFixed(2)} pipes</strong>
            <span><strong>Top-6 Avg (Gold):</strong> Average score of the 6 smartest birds. Tracks true peak skill.</span>
          </div>
          <div class="scale-chip">
            <strong class="mono">${trainer.popEvalAverage.toFixed(2)} pipes</strong>
            <span><strong>Flock Avg (Blue):</strong> Average of all 36 birds. Always lower because 30 birds try risky mutations!</span>
          </div>
        </div>
      </div>

      <div class="vis-card">
        <p class="vis-card__title">Score vs. Reward — Why Both Matter</p>
        <p class="vis-card__lead">
          If two early birds both clear <strong>0 pipes</strong>, how does evolution know which one was closer? We use <strong>Reward Shaping</strong>:
        </p>
        <p class="mini-formula">+4.0 per pipe · +0.08/frame alive (closer to gap center = more) · −6.0 crash</p>
        <p class="vis-card__lead" style="margin-top:6px;">
          That way, a bird that aims toward the gap earns higher reward than one that dives into the floor — even before clearing its first pipe!
        </p>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Why Does the Line Dip Sometimes?</p>
        <p>
          Every generation gets a <strong>brand-new random pipe layout</strong>. That prevents the AI from memorizing one fixed course — just like testing a self-driving car on new city streets instead of one empty track!
        </p>
      </div>
    `;
    return;
  }

  // topic === "sensors" (Real-World AI & Guided Experiments)
  ui.modalTitle.textContent = "5. Real-World AI & Guided Experiments";
  ui.modalContent.innerHTML = `
    <div class="vis-card">
      <p class="vis-card__title">Same 3-Step Loop as Self-Driving Cars</p>
      <p class="vis-card__lead">Every autonomous machine runs <strong>Sensors → Brain → Action</strong> dozens of times per second:</p>
      <div class="rw-grid">
        <div class="rw-row">
          <div class="rw-row__head">This Flappy Bird AI</div>
          <div class="rw-row__chain">
            <span class="rw-pill">6 Distances &amp; Speed</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">${net.params}-Param Brain</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">Flap / Glide</span>
          </div>
        </div>
        <div class="rw-row">
          <div class="rw-row__head">Self-Driving Car (Waymo / Tesla)</div>
          <div class="rw-row__chain">
            <span class="rw-pill">LiDAR &amp; Cameras</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">Driving Policy Net</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">Steer &amp; Brake</span>
          </div>
        </div>
        <div class="rw-row">
          <div class="rw-row__head">Autonomous Drone</div>
          <div class="rw-row__chain">
            <span class="rw-pill">Depth &amp; Gyro</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">Flight Controller</span>
            <span class="flow-arrow">→</span>
            <span class="rw-pill">4 Rotor Speeds</span>
          </div>
        </div>
      </div>
    </div>

    <div class="analogy-box">
      <p class="analogy-box__title">Try These 3 Hands-On AI Experiments</p>
      <div class="exp-list">
        <div class="exp-item">
          <strong>1. Small Brain vs. Big Brain (Search Space)</strong>
          <span>Click <b>Watch AI Learn</b> + <b>Speed: 4×</b>. Try <b>33 params</b> vs <b>64</b> vs <b>500</b>. Notice smaller brains learn faster in Gen 1–10 because evolution has fewer knobs to tune!</span>
        </div>
        <div class="exp-item">
          <strong>2. Domain Shift (Harder Levels)</strong>
          <span>Switch from <b>L1</b> (Chill) to <b>L4</b> (Night). Tighter gaps &amp; faster pipes force the AI to re-evolve sharper reflexes — just like a self-driving car adapting to rain or highway speeds.</span>
        </div>
        <div class="exp-item">
          <strong>3. AI Shadow Pilot (Explainable AI)</strong>
          <span>Switch to <b>Play Yourself</b> and watch the <b>Live Policy Brain</b> on the right: even while YOU fly, the AI watches your exact position and shows what it would do!</span>
        </div>
      </div>
    </div>
  `;
}

function wireNeuronSandbox() {
  const dyEl = document.querySelector("#sb-dy");
  const vyEl = document.querySelector("#sb-vy");
  const dyVal = document.querySelector("#sb-dy-val");
  const vyVal = document.querySelector("#sb-vy-val");
  const mathEl = document.querySelector("#sb-math");
  const decEl = document.querySelector("#sb-decision");
  if (!dyEl || !vyEl) {
    return;
  }
  const recalc = () => {
    const dy = Number(dyEl.value);
    const vy = Number(vyEl.value);
    dyVal.textContent = `${dy >= 0 ? "+" : ""}${dy}px`;
    vyVal.textContent = `${vy >= 0 ? "+" : ""}${vy}`;
    const z = (dy / 100) * 2.4 + (vy / 100) * 1.6 - 0.15;
    const p = sigmoid(z);
    const pct = Math.round(p * 100);
    mathEl.textContent = `sigmoid(${z >= 0 ? "+" : ""}${z.toFixed(2)}) = ${pct}%`;
    const isFlap = pct > 52;
    decEl.textContent = isFlap ? "FLAP!" : "GLIDE";
    decEl.classList.toggle("is-flap", isFlap);
    decEl.classList.toggle("is-glide", !isFlap);
  };
  dyEl.addEventListener("input", recalc);
  vyEl.addEventListener("input", recalc);
  recalc();
}

function updateLiveFlockGrid() {
  const grid = document.querySelector("#live-flock-grid");
  const genNum = document.querySelector("#flock-gen-num");
  const aliveLabel = document.querySelector("#flock-alive-label");
  if (!grid) {
    return;
  }
  if (genNum) genNum.textContent = String(trainer.generation);
  if (aliveLabel) aliveLabel.textContent = `${trainer.aliveCount}/${trainer.populationSize} flying`;
  grid.innerHTML = trainer.population
    .map((agent, i) => {
      const cls = agent.alive ? (i === 0 ? "is-elite" : "is-alive") : "";
      return `<div class="flock-dot ${cls}" title="Background Bird #${i + 1}: ${agent.alive ? "Still flying" : "Crashed"} · Cleared ${agent.world.score} pipe${agent.world.score === 1 ? "" : "s"}">${agent.world.score}</div>`;
    })
    .join("");
}

function updateLiveBrainModalNumbers() {
  const container = document.querySelector("#live-sensor-bars");
  const summary = document.querySelector("#live-brain-summary");
  const gaugeFill = document.querySelector("#live-gauge-fill");
  if (!container || !summary) {
    return;
  }
  const trace = trainer.lastTrace ?? trainer.bestNetwork.predictWithTrace(activeWorld().getObservation());
  const sensors = [
    ["Below/Above Gap", "Positive = bird is below gap center (needs to flap up)"],
    ["Falling Speed", "Positive = falling down · Negative = rising from flap"],
    ["Pipe Distance", "Shrinks toward 0 as the next pipe gets closer"],
    ["Room Above", "Vertical space between bird and the top pipe lip"],
    ["Room Below", "Vertical space between bird and the bottom pipe lip"],
    ["Next Pipe Ahead", "Height difference to the 2nd pipe ahead so the AI plans early!"],
  ];
  container.innerHTML = sensors
    .map(([label, desc], i) => {
      const val = clamp(trace.inputs[i] ?? 0, -1, 1);
      const mag = Math.round(Math.abs(val) * 50);
      const left = val >= 0 ? 50 : 50 - mag;
      const bg = val >= 0 ? "#0ea5e9" : "#fb7185";
      return `
        <div class="sensor-explain-row">
          <div class="live-sensor-row">
            <span><strong>${label}</strong></span>
            <div class="zero-bar">
              <div class="zero-bar__fill" style="left:${left}%;width:${mag}%;background:${bg};"></div>
            </div>
            <span class="mono" style="text-align:right;">${val >= 0 ? "+" : ""}${val.toFixed(2)}</span>
          </div>
          <span class="sensor-explain-sub">${desc}</span>
        </div>
      `;
    })
    .join("");
  const probPct = Math.round(trace.prob * 100);
  if (gaugeFill) {
    gaugeFill.style.width = `${probPct}%`;
  }
  summary.textContent = `${probPct}% · ${probPct > 50 ? "FLAP!" : "GLIDE"}`;
}

function openTopicModal(topic = "model") {
  renderTopicContent(topic);
  ui.modal.hidden = false;
}

function setModalOpen(open) {
  ui.modal.hidden = !open;
}

ui.infoToggle.addEventListener("click", () => openTopicModal("model"));

ui.birdSwatches.forEach((btn) => {
  btn.addEventListener("click", () => {
    appState.birdSkin = btn.dataset.bird;
    appState.trail = [];
    ui.birdSwatches.forEach((el) => el.classList.toggle("is-active", el === btn));
  });
});

ui.levelPills.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextIdx = Number(btn.dataset.level);
    if (nextIdx === appState.levelIndex) {
      return;
    }
    appState.levelIndex = nextIdx;
    appState.trail = [];
    ui.levelPills.forEach((el) => el.classList.toggle("is-active", el === btn));
    trainer.setParamBudget(Number(ui.parameterSlider.value));
    playerWorld.reset(randomSeed(), false);
  });
});
ui.modalClose.addEventListener("click", () => setModalOpen(false));
ui.modal.addEventListener("click", (event) => {
  if (event.target.hasAttribute("data-close-modal")) {
    setModalOpen(false);
  }
});

ui.topicTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    renderTopicContent(tab.dataset.tab);
  });
});

// Click anywhere outside the left drawer to close it (unless clicking a [data-topic] trigger)
document.addEventListener("pointerdown", (event) => {
  if (ui.modal.hidden) {
    return;
  }
  if (ui.modal.contains(event.target)) {
    return;
  }
  if (event.target.closest("[data-topic]")) {
    return;
  }
  setModalOpen(false);
});

// Wire every clickable [data-topic] card, KPI, telemetry row, and chart
document.querySelectorAll("[data-topic]").forEach((el) => {
  if (el === ui.infoToggle) {
    return;
  }
  const handleOpen = (event) => {
    if (event.target.closest("input, button.chip-toggle")) {
      return;
    }
    openTopicModal(el.dataset.topic);
  };
  el.addEventListener("click", handleOpen);
  el.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openTopicModal(el.dataset.topic);
    }
  });
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && !ui.modal.hidden) {
    setModalOpen(false);
    return;
  }
  if (event.code === "Space" && ui.modal.hidden) {
    event.preventDefault();
    onPrimaryAction();
  }
});

canvas.addEventListener("pointerdown", () => {
  onPrimaryAction();
});

setMode("player");
updateArchitectureReadout();
requestAnimationFrame((time) => {
  appState.lastTime = time;
  frame(time);
});
