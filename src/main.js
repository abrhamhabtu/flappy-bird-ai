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
  { label: "1× Sim", steps: 10 },
  { label: "2× Sim", steps: 20 },
  { label: "4× Sim", steps: 40 },
];

const BIRD_STYLES = {
  classic: { name: "Classic Cute", trail: "#fff8dc" },
  cyber: { name: "Cyber Pilot", trail: "#38bdf8" },
  pixel: { name: "Retro Pixel", trail: "#fde047" },
  royal: { name: "Royal Crown", trail: "#fde68a" },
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
  birdSkin: "classic",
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

function createPipe(index, seed) {
  const minGapY = 64;
  const pipeGap = currentPipeGap(index);
  const maxGapY = GAME.height - GAME.floorHeight - pipeGap - 36;
  const gapY = Math.round(lerp(minGapY, maxGapY, hashNoise(seed, index)));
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
      this.pipes.push(createPipe(this.spawnIndex, this.seed));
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
    const nextPipe = this.getNextPipe();
    const gapCenter = nextPipe.gapY + nextPipe.gap * 0.5;
    return [
      (this.bird.y - gapCenter) / GAME.height,
      this.bird.vy / 300,
      (nextPipe.x - this.bird.x) / GAME.width,
      (nextPipe.gapY - this.bird.y) / GAME.height,
      (nextPipe.gapY + nextPipe.gap - this.bird.y) / GAME.height,
      this.score / 20,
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
      this.pipes.push(createPipe(this.spawnIndex, this.seed));
      this.spawnIndex += 1;
    }

    for (const pipe of this.pipes) {
      pipe.x -= lvl.scrollSpeed * dt;
      if (!pipe.passed && pipe.x + GAME.pipeWidth < this.bird.x) {
        pipe.passed = true;
        this.score += 1;
        this.reward += 4;
        scored = true;
      }
    }

    this.pipes = this.pipes.filter((pipe) => pipe.x + GAME.pipeWidth > -32);

    this.bird.vy += lvl.gravity * dt;
    this.bird.y += this.bird.vy * dt;
    this.bird.angle = clamp(this.bird.vy / 320, -0.55, 1.2);

    const nextPipe = this.getNextPipe();
    const gapCenter = nextPipe.gapY + nextPipe.gap * 0.5;
    const distancePenalty = Math.abs(this.bird.y - gapCenter) / 180;
    this.reward += 0.08 - distancePenalty * 0.035;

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
      this.reward -= 6;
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
  const parts = [`L1 ${net.inputSize}×${net.hiddenA}+${net.hiddenA} (${l1})`];
  let outInputs = net.hiddenA;
  if (net.hiddenB > 0) {
    const l2 = net.hiddenA * net.hiddenB + net.hiddenB;
    parts.push(`L2 ${net.hiddenA}×${net.hiddenB}+${net.hiddenB} (${l2})`);
    outInputs = net.hiddenB;
  }
  const out = outInputs + 1;
  parts.push(`Out ${outInputs}×1+1 (${out})`);
  if (net.extraParams > 0) {
    parts.push(`Skip +${net.extraParams}`);
  }
  const formula = parts.join(" · ");

  const depthText = net.hiddenB > 0 ? "2 tanh hidden layers" : "1 tanh hidden layer";
  const skipText =
    net.extraParams > 0
      ? ` plus ${net.extraParams} non-linear residual skip feature${net.extraParams === 1 ? "" : "s"}`
      : "";
  const explain = `${net.params} trainable Float32 weights & biases across ${depthText}${skipText} map 6 live sensors to a sigmoid flap probability.`;

  return { formula, explain };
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
    this.mutationScale = clamp(0.26 - paramBudget / 8000, 0.08, 0.22);
    this.actionConfidence = 0;
    this.previewFlap = 0;
    this.demoLastScore = 0;
    this.lastTrace = null;
    this.parents = null;
    this.generation = 0;
    this.bestNetwork = createHeuristicNetwork(this.inputSize, paramBudget);
    this.startGeneration();
    this.resetDemo();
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
              ? this.bestNetwork.mutate(0.12)
              : new NeuralNet(this.inputSize, this.paramBudget),
        world: new GameWorld({ seed, autoplay: true }),
        fitness: 0,
        alive: true,
        steps: 0,
      }));
      return;
    }

    const elites = this.parents.slice(0, this.eliteCount);
    const mutationScale = clamp(0.26 - this.paramBudget / 8000, 0.08, 0.22);
    this.mutationScale = mutationScale;

    this.population = [];
    this.population.push({
      net: elites[0].net.clone(),
      world: new GameWorld({ seed, autoplay: true }),
      fitness: 0,
      alive: true,
      steps: 0,
    });

    while (this.population.length < this.populationSize) {
      const parentA = elites[Math.floor(Math.random() * elites.length)].net;
      const parentB = elites[Math.floor(Math.random() * elites.length)].net;
      let child = Math.random() < 0.35 ? parentA.crossover(parentB) : parentA.clone();
      child = child.mutate(mutationScale);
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

    if (generationBest.fitness >= this.bestFitness) {
      this.bestFitness = generationBest.fitness;
      this.bestNetwork = generationBest.net.clone();
      // Do not cut off a falling dead demo bird mid-fall
      if (this.demoWorld.phase !== "dead") {
        this.resetDemo();
      }
    }

    this.generation += 1;
    this.startGeneration();
  }

  updateTraining() {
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
        if (ended || agent.steps > 60 * 24) {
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
    this.demoWorld.reset(this.createGenerationSeed() + 11, true);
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
    if (flapProb > 0.52) {
      const flapped = this.demoWorld.flap();
      if (flapped) {
        sound.play("flap");
      }
    }
    const { ended, reward, scored, crashed } = this.demoWorld.step(GAME.fixedDt);
    if (scored) {
      sound.play("score");
    }
    if (crashed) {
      sound.play("hit");
    }
    if (ended) {
      this.demoReward = reward;
      return;
    }
    this.demoReward = reward;
  }
}

const playerWorld = new GameWorld({ seed: 5, autoplay: false });
const trainer = new EvolutionTrainer(Number(ui.parameterSlider.value));

function updateArchitectureReadout() {
  const { formula, explain } = describeArchitecture(trainer.bestNetwork);
  ui.archFormula.textContent = formula;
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
  if (playerWorld.phase === "dead" && playerWorld.deadTimer < 0.35) {
    return;
  }

  playerWorld.reset(5, false);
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

  playerWorld.reset(5, false);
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

  // 5. Crisp ground track
  const floorY = GAME.height - GAME.floorHeight;
  const sandGrad = ctx.createLinearGradient(0, floorY + 14, 0, GAME.height);
  sandGrad.addColorStop(0, lvl.isNight ? "#6b6548" : "#e5db9c");
  sandGrad.addColorStop(1, lvl.isNight ? "#4f4a34" : "#cdb96e");
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, floorY + 14, GAME.width, GAME.floorHeight - 14);

  // Grass top strip
  ctx.fillStyle = lvl.isNight ? "#2e7d32" : "#6cc83b";
  ctx.fillRect(0, floorY, GAME.width, 15);
  ctx.fillStyle = lvl.isNight ? "#1b5e20" : "#4fa425";
  ctx.fillRect(0, floorY + 13, GAME.width, 2.5);
  ctx.fillStyle = lvl.isNight ? "#4caf50" : "#9be964";
  ctx.fillRect(0, floorY, GAME.width, 2.5);

  // Diagonal chevron grass stripes
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, floorY + 2, GAME.width, 11);
  ctx.clip();
  ctx.fillStyle = lvl.isNight ? "#388e3c" : "#84db4f";
  const stripeOffset = (world.time * lvl.scrollSpeed) % 24;
  for (let x = -24; x < GAME.width + 32; x += 24) {
    const sx = x - stripeOffset;
    ctx.beginPath();
    ctx.moveTo(sx, floorY + 13);
    ctx.lineTo(sx + 8, floorY + 2);
    ctx.lineTo(sx + 18, floorY + 2);
    ctx.lineTo(sx + 10, floorY + 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Subtle sand grain lines
  ctx.fillStyle = lvl.isNight ? "rgba(255, 255, 255, 0.08)" : "rgba(166, 144, 72, 0.32)";
  const sandOffset = (world.time * 58) % 28;
  for (let x = -28; x < GAME.width + 28; x += 28) {
    ctx.fillRect(x - sandOffset, floorY + 24, 12, 2);
    ctx.fillRect(x - sandOffset + 14, floorY + 46, 8, 2);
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
  const birdX = world.bird.x;
  const birdY = world.bird.y;
  const prob = trainer.actionConfidence ?? 0;

  ctx.save();

  // Highlight gap target zone
  ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
  ctx.fillRect(nextPipe.x, nextPipe.gapY, GAME.pipeWidth, nextPipe.gap);

  // Dashed sightline to gap center
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = prob > 0.52 ? "rgba(251, 191, 36, 0.85)" : "rgba(56, 189, 248, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(birdX + 12, birdY);
  ctx.lineTo(targetX, gapCenterY);
  ctx.stroke();

  // Top & bottom clearance lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(birdX + 10, birdY);
  ctx.lineTo(nextPipe.x, nextPipe.gapY);
  ctx.moveTo(birdX + 10, birdY);
  ctx.lineTo(nextPipe.x, nextPipe.gapY + nextPipe.gap);
  ctx.stroke();

  ctx.setLineDash([]);

  // Gap center reticle
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(targetX, gapCenterY, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.arc(targetX, gapCenterY, 2, 0, Math.PI * 2);
  ctx.fill();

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
  // 1. Cute tiny rounded tail
  ctx.fillStyle = "#f59e0b";
  ctx.strokeStyle = "#4a250b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -1);
  ctx.quadraticCurveTo(-19, -4, -18, 1);
  ctx.quadraticCurveTo(-19, 5, -12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Cute soft little top feather curl
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = "#4a250b";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-2, -10.5);
  ctx.quadraticCurveTo(-5.5, -15.5, -1, -14.5);
  ctx.quadraticCurveTo(2.5, -14, 3, -10.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Plump, sunny rounded body
  const bodyGrad = ctx.createRadialGradient(-3, -5, 2, 0, 2, 17);
  bodyGrad.addColorStop(0, "#fef08a");
  bodyGrad.addColorStop(0.5, "#facc15");
  bodyGrad.addColorStop(0.88, "#f59e0b");
  bodyGrad.addColorStop(1, "#d97706");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#4a250b";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 14.5, 11, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#fffbeb";
  ctx.beginPath();
  ctx.ellipse(2, 8.2, 11, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.beginPath();
  ctx.ellipse(-2, -6.5, 8.5, 3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Smooth-flapping wing
  const continuousFlap = isDead ? 0.12 : Math.sin(wingTimer * 22) * 0.52;
  const wingOffsetY = isDead ? 1.5 : 1.5 + Math.sin(wingTimer * 22) * 2.4;
  ctx.save();
  ctx.translate(-4.2, wingOffsetY);
  ctx.rotate(continuousFlap);
  const wingGrad = ctx.createLinearGradient(0, -5, 0, 6);
  wingGrad.addColorStop(0, "#ffffff");
  wingGrad.addColorStop(0.75, "#fef9c3");
  wingGrad.addColorStop(1, "#fde047");
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = "#6b3710";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(6.5, -2);
  ctx.quadraticCurveTo(1.5, -6, -5, -4);
  ctx.quadraticCurveTo(-9.5, -1.8, -8.5, 1.5);
  ctx.quadraticCurveTo(-6.2, 4.5, -1.5, 4.6);
  ctx.quadraticCurveTo(4, 4.8, 7, 1.6);
  ctx.quadraticCurveTo(8, -0.4, 6.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Big cute friendly eye
  drawCuteEye(6.2, -3.2, 5.4, "#4a250b", isDead);

  // Rosy cheek blush
  ctx.fillStyle = "rgba(251, 113, 133, 0.36)";
  ctx.beginPath();
  ctx.ellipse(4.8, 2.6, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Rounded coral beak
  drawRoundedBeak("#fb7145", "#ea580c", "#4a250b");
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

  // 5. Eye + Glowing Cyber HUD Visor
  drawCuteEye(6.6, -3.4, 4.9, "#0f2940", isDead);

  ctx.save();
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14.5, -3.2);
  ctx.lineTo(1.8, -3.8);
  ctx.stroke();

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

  // 4. Smooth gold-trimmed wing
  const flap = isDead ? 0.12 : Math.sin(wingTimer * 22) * 0.52;
  ctx.save();
  ctx.translate(-4.2, isDead ? 1.5 : 1.5 + Math.sin(wingTimer * 22) * 2.4);
  ctx.rotate(flap);
  const wingGrad = ctx.createLinearGradient(0, -5, 0, 6);
  wingGrad.addColorStop(0, "#ffffff");
  wingGrad.addColorStop(0.65, "#f5f3ff");
  wingGrad.addColorStop(1, "#ddd6fe");
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(6.5, -2);
  ctx.quadraticCurveTo(1.5, -6, -5, -4);
  ctx.quadraticCurveTo(-9.5, -1.8, -8.5, 1.5);
  ctx.quadraticCurveTo(-6.2, 4.5, -1.5, 4.6);
  ctx.quadraticCurveTo(4, 4.8, 7, 1.6);
  ctx.quadraticCurveTo(8, -0.4, 6.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Big cute sparkling eye + rosy blush
  drawCuteEye(6.2, -3.2, 5.4, "#2e1065", isDead);
  ctx.fillStyle = "rgba(244, 114, 182, 0.36)";
  ctx.beginPath();
  ctx.ellipse(4.8, 2.6, 3.2, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Golden beak
  drawRoundedBeak("#fbbf24", "#d97706", "#2e1065");
}

function drawCuteEye(cx, cy, r, outline, isDead) {
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isDead) {
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 1.8, cy - 1.8);
    ctx.lineTo(cx + 1.9, cy + 1.9);
    ctx.moveTo(cx + 1.9, cy - 1.8);
    ctx.lineTo(cx - 1.8, cy + 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx + 1.6, cy, r * 0.46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + 2.4, cy - 1.1, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 0.6, cy + 1.0, r * 0.09, 0, Math.PI * 2);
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
  ctx.quadraticCurveTo(18.5, -1.4, 20.5, 1.4);
  ctx.quadraticCurveTo(17.5, 3.4, 11, 3.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.ellipse(15, 0.1, 2.6, 0.75, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = botColor;
  ctx.beginPath();
  ctx.moveTo(11.2, 3.1);
  ctx.quadraticCurveTo(16.5, 3.2, 18.5, 4.4);
  ctx.quadraticCurveTo(15.2, 6.4, 11.2, 5.8);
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

  ui.parameterLabel.textContent = `${trainer.bestNetwork.params} params`;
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
  ui.hudActionBadge.textContent = flapPct > 52 ? `FLAP ${flapPct}%` : `GLIDE ${flapPct}%`;
  ui.hudActionBadge.classList.toggle("is-flap", flapPct > 52);

  updateNarrator(world, flapPct, isAiRunning);

  if (!ui.modal.hidden && activeTopic === "brain") {
    updateLiveBrainModalNumbers();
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

  playerWorld.reset(5, false);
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
    ui.modalTitle.textContent = "1. The AI Model & What Parameters Mean";
    ui.modalContent.innerHTML = `
      <div class="guide-grid">
        <article class="guide-card">
          <h3>What AI Model Is Running Here?</h3>
          <p>
            This is a <strong>Multi-Layer Perceptron (MLP) Policy Network</strong> — a lightweight feed-forward neural network built from scratch in vanilla JavaScript (no PyTorch, no TensorFlow, no cloud API).
          </p>
          <p>
            Unlike ChatGPT (which predicts text tokens with billions of parameters), this is a <strong>real-time control policy</strong>: it reads 6 numbers from the game 60 times per second and outputs one decision — <em>Flap</em> or <em>Glide</em>.
          </p>
        </article>

        <article class="guide-card">
          <h3>What Are the <span class="mono">${net.params}</span> Parameters?</h3>
          <p>
            Every parameter is a single trainable decimal number (<code>Float32</code>) — either a <strong>weight</strong> (how strongly a neuron cares about an input) or a <strong>bias</strong> (a threshold offset).
          </p>
          <p class="guide-code mono">${net.label} &nbsp;|&nbsp; ${formula}</p>
          <p>
            Hidden layers use <code>tanh(x)</code> to combine signals non-linearly, and the output uses <code>sigmoid(x)</code> to turn the final score into a 0%–100% flap probability.
          </p>
        </article>
      </div>

      <div class="scale-compare">
        <div class="scale-chip">
          <strong class="mono">${net.params} params</strong>
          <span>This Flappy Bird reflex controller (runs in &lt;0.01ms)</span>
        </div>
        <div class="scale-chip">
          <strong class="mono">~25M–100M</strong>
          <span>Real-time vision models (object detection / lane tracking)</span>
        </div>
        <div class="scale-chip">
          <strong class="mono">70B–1T+</strong>
          <span>Frontier LLMs (reasoning &amp; language generation)</span>
        </div>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Real-World AI Connection: Self-Driving Cars</p>
        <p>
          Think of this 64-parameter network like the <strong>low-level steering &amp; braking reflex controller</strong> in an autonomous vehicle or racing drone. A huge perception model finds the obstacles, and a compact, ultra-fast policy network maps distance + speed into millisecond control actions so the car smoothly stays centered in its lane.
        </p>
      </div>
    `;
    return;
  }

  if (topic === "brain") {
    ui.modalTitle.textContent = "2. Live Policy Brain — Inside a Decision";
    ui.modalContent.innerHTML = `
      <div class="guide-grid">
        <article class="guide-card">
          <h3>Live 6 Sensor Inputs (Updating Right Now)</h3>
          <p>Every 16.6ms, the bird measures these 6 normalized numbers and feeds them into the left column of the network:</p>
          <div id="live-sensor-bars" class="live-sensor-list"></div>
        </article>

        <article class="guide-card">
          <h3>Reading the Glowing Network</h3>
          <ul class="guide-list">
            <li><strong>Blue / Green nodes &amp; lines:</strong> Positive activation pushing a signal upward.</li>
            <li><strong>Pink / Rose nodes &amp; lines:</strong> Negative activation inhibiting or counter-balancing a signal.</li>
            <li><strong>Rightmost Output Node:</strong> Passes the final sum through <code>sigmoid(z)</code>. Above <strong>52%</strong> turns gold (<strong>FLAP</strong>); below stays <strong>GLIDE</strong>.</li>
          </ul>
          <p class="guide-code mono" id="live-brain-summary" style="margin-top:10px;">Flap Probability: 0%</p>
        </article>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Why Feature Normalization Matters in AI Engineering</p>
        <p>
          Raw pixel coordinates (like <code>y = 320</code>) are huge compared to velocity. Dividing each sensor by the screen size or max speed keeps all 6 inputs near <code>[-1, +1]</code> — the exact same preprocessing step engineers use in robotics and self-driving perception stacks so neural weights stay stable.
        </p>
      </div>
    `;
    updateLiveBrainModalNumbers();
    return;
  }

  if (topic === "evolution") {
    ui.modalTitle.textContent = "3. How It Learns — Neuroevolution (Genetic Algorithm)";
    ui.modalContent.innerHTML = `
      <div class="guide-grid">
        <article class="guide-card">
          <h3>Why Evolution Instead of Backpropagation?</h3>
          <p>
            In Flappy Bird, there is no labeled dataset telling the bird the "correct" flap on every millisecond. Instead, we use <strong>Neuroevolution</strong> — a gradient-free Reinforcement Learning method inspired by natural selection:
          </p>
          <ul class="guide-list">
            <li><strong>36 Parallel Birds:</strong> Each generation simulates 36 independent neural networks on the same pipe course simultaneously.</li>
            <li><strong>Top-6 Elitism:</strong> When all 36 crash, the 6 highest-fitness brains survive unchanged as parents.</li>
            <li><strong>Crossover &amp; Mutation (σ = ${trainer.mutationScale.toFixed(2)}):</strong> The remaining 30 birds are bred by mixing weights from two elites (35% crossover) and adding Gaussian random noise so they explore better timing.</li>
          </ul>
        </article>

        <article class="guide-card">
          <h3>Warm-Start (70%) &amp; Reward Shaping</h3>
          <p>
            <strong>Warm-Start (70%):</strong> Generation 0 seeds 70% of the flock from a starter heuristic policy so the AI learns from a flying baseline instead of spending 50 generations falling straight into the floor — similar to <em>imitation pre-training</em> before RL fine-tuning in real robotics.
          </p>
          <p>
            <strong>Reward Function:</strong>
          </p>
          <p class="guide-code mono">+4.0 per pipe · +0.08/tick survival − center offset · −6.0 crash</p>
          <p>Currently on <strong>Generation ${trainer.generation}</strong> (${trainer.totalRuns} total flights simulated in-browser).</p>
        </article>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Real-World AI Connection: OpenAI ES &amp; Robotics Simulation</p>
        <p>
          Evolutionary Strategies (ES) are used in real AI research to train walking robots and game agents in parallel physics simulators — because you can evaluate thousands of agents at once without needing differentiable physics!
        </p>
      </div>
    `;
    return;
  }

  if (topic === "eval") {
    ui.modalTitle.textContent = "4. Understanding AI Score Progress & Eval Averages";
    ui.modalContent.innerHTML = `
      <div class="guide-grid">
        <article class="guide-card">
          <h3>Why Are There Two Lines on the Chart?</h3>
          <ul class="guide-list">
            <li><strong>Top-6 Avg (Gold Line — currently ${trainer.evalAverage.toFixed(2)} pipes):</strong> The average number of pipes cleared by the <em>6 best elite birds</em> in that generation. This shows the true skill ceiling of the winning AI lineage.</li>
            <li><strong>Flock Avg (Cyan Dashed Line — currently ${trainer.popEvalAverage.toFixed(2)} pipes):</strong> The average across <em>all 36 birds</em>, including the 30 randomly mutated explorers. Because many mutations fail early, Flock Avg is naturally lower than Top-6 Avg.</li>
            <li><strong>Record Avg (${trainer.bestEvalAverage.toFixed(2)} pipes):</strong> The highest Top-6 average achieved so far for your current model size.</li>
          </ul>
        </article>

        <article class="guide-card">
          <h3>Why Does the Graph Go Up and Down?</h3>
          <p>
            Each generation tests the birds on a <strong>brand-new pipe layout</strong> (a new random seed). That prevents the neural network from simply memorizing one pipe pattern — it forces the AI to learn <em>generalizable obstacle avoidance</em>!
          </p>
          <p>
            When you see a dip, that generation had a trickier pipe sequence or aggressive mutations. Over time, both the gold Elite line and cyan Flock line climb upward.
          </p>
        </article>
      </div>

      <div class="analogy-box">
        <p class="analogy-box__title">Real-World AI Connection: Train vs. Generalization Benchmarks</p>
        <p>
          In self-driving and RL engineering, testing on fresh random seeds every generation is like evaluating a self-driving policy on unseen city intersections instead of the exact same test track — it measures true generalization, not memorization.
        </p>
      </div>
    `;
    return;
  }

  // topic === "sensors" (Real-World AI & Engineering Showcase)
  ui.modalTitle.textContent = "5. From Flappy Bird to Real-World Autonomous AI";
  ui.modalContent.innerHTML = `
    <div class="guide-grid">
      <article class="guide-card">
        <h3>The Perception → Policy → Action Loop</h3>
        <p>Every autonomous AI system — from this bird to a Waymo robotaxi or quadcopter drone — runs the exact same 3-stage control loop:</p>
        <ul class="guide-list">
          <li><strong>1. Perception (Sensors):</strong> Here: 6 spatial values (pipe distance, gap center, velocity). In a self-driving car: LiDAR point clouds, radar velocity, and camera lane lines.</li>
          <li><strong>2. Policy Network (Brain):</strong> Here: a ${net.params}-parameter MLP (<code>${net.label}</code>) running in <code>Float32Array</code>. In a car: a neural planner predicting safe trajectory probabilities.</li>
          <li><strong>3. Actuation (Action):</strong> Here: binary Flap / Glide at 60Hz. In a car: steering angle, throttle, and brake pressure at 50–100Hz.</li>
        </ul>
      </article>

      <article class="guide-card">
        <h3>Engineering Highlights (Portfolio / Recruiter View)</h3>
        <ul class="guide-list">
          <li><strong>Zero-Dependency ML Engine:</strong> Hand-written forward pass, Gaussian Box-Muller sampling, uniform crossover, and elitist selection in pure ES modules.</li>
          <li><strong>Deterministic Fixed-Timestep Physics:</strong> <code>1/60s</code> accumulator ensures identical physics across 60Hz and 120Hz displays, up to 2,400 sim-ticks/sec at <code>4× Sim</code>.</li>
          <li><strong>Dynamic Architecture Scaling:</strong> Live solver automatically chooses optimal 1- or 2-hidden-layer shapes + residual skip features for any budget from 33 to 1,000 params.</li>
        </ul>
      </article>
    </div>

    <div class="analogy-box">
      <p class="analogy-box__title">Try This Experiment Right Now!</p>
      <p>
        Switch to <strong>Watch AI Learn</strong>, toggle <strong>4× Sim</strong>, and compare how fast a tiny <strong>33-param</strong> network learns versus a <strong>64-param</strong> or <strong>500-param</strong> network. Bigger networks have higher capacity, but smaller networks evolve faster in early generations because evolution searches fewer dimensions!
      </p>
    </div>
  `;
}

function updateLiveBrainModalNumbers() {
  const container = document.querySelector("#live-sensor-bars");
  const summary = document.querySelector("#live-brain-summary");
  if (!container || !summary) {
    return;
  }
  const trace = trainer.lastTrace ?? trainer.bestNetwork.predictWithTrace(activeWorld().getObservation());
  const labels = [
    "ΔY Gap Center",
    "Vertical Speed",
    "Pipe Distance X",
    "Top Pipe Edge",
    "Bottom Pipe Edge",
    "Score Progress",
  ];
  container.innerHTML = labels
    .map((label, i) => {
      const val = trace.inputs[i] ?? 0;
      const pct = Math.round(clamp((val + 1) * 50, 0, 100));
      return `
        <div class="live-sensor-row">
          <span>${label}</span>
          <div class="live-sensor-row__bar"><div class="live-sensor-row__fill" style="width:${pct}%"></div></div>
          <span class="mono" style="text-align:right;">${val >= 0 ? "+" : ""}${val.toFixed(2)}</span>
        </div>
      `;
    })
    .join("");
  const probPct = Math.round(trace.prob * 100);
  summary.textContent = `sigmoid(${trace.logit.toFixed(2)}) = ${probPct}% → ${probPct > 52 ? "FLAP!" : "GLIDE"}`;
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
    playerWorld.reset(5, false);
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
