"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const manual = document.querySelector("#manual");
const manualButton = document.querySelector("#instructions-button");
const manualCloseButton = document.querySelector("#manual-close");
const manualAckButton = document.querySelector("#manual-ack");
const playButton = document.querySelector("#play-button");
const audioToggleButtons = Array.from(document.querySelectorAll("[data-audio-toggle]"));
const levelSelect = document.querySelector("#level-select");
const levelSelectionScreen = document.querySelector("#level-selection-screen");
const levelOneCard = document.querySelector("#level-one-card");
const levelTwoCard = document.querySelector("#level-two-card");
const levelTwoAccess = document.querySelector("#level-two-access");
const levelSelectBackButton = document.querySelector("#level-select-back");
const launchMessage = document.querySelector("#launch-message");
const titleScreen = document.querySelector(".title-screen");
const brandHomeLink = document.querySelector("#brand-home");
const gameHud = document.querySelector("#game-hud");
const activeSector = document.querySelector("#active-sector");
const pauseGameButton = document.querySelector("#pause-game");
const pauseScreen = document.querySelector("#pause-screen");
const resumeGameButton = document.querySelector("#resume-game");
const pauseRestartButton = document.querySelector("#pause-restart-game");
const pauseMainMenuButton = document.querySelector("#pause-main-menu");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionText = document.querySelector("#interaction-text");
const missionObjective = document.querySelector("#mission-objective");
const solenoidProgress = document.querySelector("#solenoid-progress");
const solenoidProgressLabel = document.querySelector("#solenoid-progress-label");
const solenoidProgressFill = document.querySelector("#solenoid-progress-fill");
const pinLockProgress = document.querySelector("#pin-lock-progress");
const pinLockProgressFill = document.querySelector("#pin-lock-progress-fill");
const sequencePanel = document.querySelector("#sequence-panel");
const sequenceItems = Array.from(document.querySelectorAll("[data-sequence-id]"));
const sequenceSeparators = Array.from(document.querySelectorAll("[data-sequence-separator]"));
const timingMeter = document.querySelector("#timing-meter");
const timingMarker = document.querySelector("#timing-marker");
const comboCount = document.querySelector("#combo-count");
const sequenceFeedback = document.querySelector("#sequence-feedback");
const shadowStatus = document.querySelector("#shadow-status");
const gameStatus = document.querySelector("#game-status");
const gameStatusText = document.querySelector("#game-status-text");
const tutorialGuide = document.querySelector("#tutorial-guide");
const tutorialProgress = document.querySelector("#tutorial-progress");
const tutorialCount = document.querySelector("#tutorial-count");
const tutorialTitle = document.querySelector("#tutorial-title");
const tutorialCopy = document.querySelector("#tutorial-copy");
const completionScreen = document.querySelector("#completion-screen");
const completionKicker = document.querySelector("#completion-kicker");
const completionTitle = document.querySelector("#completion-title");
const completionMessage = document.querySelector(".completion-panel__message");
const completionSaved = document.querySelector("#completion-saved");
const performanceScore = document.querySelector("#performance-score");
const performanceRank = document.querySelector("#performance-rank");
const continueLevelButton = document.querySelector("#continue-level-button");
const continueLevelLabel = document.querySelector("#continue-level-label");
const restartButton = document.querySelector("#restart-button");
const healthMeter = document.querySelector("#health-meter");
const healthValue = document.querySelector("#health-value");
const gameOverScreen = document.querySelector("#game-over-screen");
const gameOverMessage = document.querySelector("#game-over-message");
const gameOverHealth = document.querySelector("#game-over-health");
const gameOverRestartButton = document.querySelector("#game-over-restart");
const maxHealth = 3;
let health = maxHealth;
const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
let audioContext = null;
let masterGain = null;
let ambientGain = null;
let ambientActive = false;
let audioMuted = false;
const levelOneStorageKey = "g1343.conduit-solenoid.level01-complete";
let levelOneComplete = sessionStorage.getItem(levelOneStorageKey) === "true";
if (levelOneComplete) {
  launchMessage.textContent = "LEVEL 01 COMPLETE // SESSION PROGRESS RETAINED";
}

const pressedKeys = new Set();
const player = {
  x: 0,
  y: 0,
  width: 30,
  height: 48,
  velocityX: 0,
  velocityY: 0,
  grounded: false,
  groundedPlatformId: null,
  hitCooldown: 0,
};

const levelConfigs = {
  "01": {
    floorY: 0.79,
    rhythmPeriod: 2.2,
    timingWindow: [0.41, 0.59],
    platforms: [
      { x: 0.23, y: 0.69, width: 0.16 },
      { x: 0.44, y: 0.58, width: 0.17 },
      { x: 0.68, y: 0.68, width: 0.14 },
      { x: 0.84, y: 0.56, width: 0.12 },
    ],
    solenoids: [
      { id: "MAG-01", ledge: 0, requiredAlignment: 1 },
      { id: "MAG-02", ledge: 1, requiredAlignment: 2 },
      { id: "MAG-03", ledge: 2, requiredAlignment: 3 },
      { id: "MAG-04", ledge: 3, requiredAlignment: 1 },
    ],
    pinLocks: [
      { id: "PIN-01", solenoidId: "MAG-01", x: 0.2, y: 0.34 },
      { id: "PIN-02", solenoidId: "MAG-02", x: 0.43, y: 0.31 },
      { id: "PIN-03", solenoidId: "MAG-03", x: 0.68, y: 0.35 },
      { id: "PIN-04", solenoidId: "MAG-04", x: 0.85, y: 0.4 },
    ],
    hazards: [],
    exit: { x: 0.91, y: 0.51, width: 0.085 },
  },
  "02": {
    floorY: 0.82,
    rhythmPeriod: 1.65,
    timingWindow: [0.43, 0.57],
    platforms: [
      { x: 0.12, y: 0.69, width: 0.14 },
      { x: 0.32, y: 0.6, width: 0.13, motion: { axis: "x", range: 0.065, speed: 1.45 } },
      { x: 0.47, y: 0.5, width: 0.13 },
      { x: 0.68, y: 0.61, width: 0.13, motion: { axis: "y", range: 0.065, speed: 1.8 } },
      { x: 0.81, y: 0.5, width: 0.12 },
      { x: 0.82, y: 0.69, width: 0.18 },
    ],
    solenoids: [
      { id: "MAG-01", ledge: 0, requiredAlignment: 1 },
      { id: "MAG-02", ledge: 1, requiredAlignment: 3 },
      { id: "MAG-03", ledge: 2, requiredAlignment: 2 },
      { id: "MAG-04", ledge: 3, requiredAlignment: 0 },
      { id: "MAG-05", ledge: 4, requiredAlignment: 2 },
      { id: "MAG-06", ledge: 5, requiredAlignment: 1 },
    ],
    pinLocks: [
      { id: "PIN-01", solenoidId: "MAG-01", x: 0.14, y: 0.29 },
      { id: "PIN-02", solenoidId: "MAG-02", x: 0.33, y: 0.39 },
      { id: "PIN-03", solenoidId: "MAG-03", x: 0.51, y: 0.26 },
      { id: "PIN-04", solenoidId: "MAG-04", x: 0.68, y: 0.38 },
      { id: "PIN-05", solenoidId: "MAG-05", x: 0.82, y: 0.28 },
      { id: "PIN-06", solenoidId: "MAG-06", x: 0.88, y: 0.41 },
    ],
    hazards: [
      {
        id: "ARC-01",
        from: { x: 0.28, y: 0.65 },
        to: { x: 0.44, y: 0.58 },
        orientation: "horizontal",
        length: 0.12,
        phaseOffset: 2.2,
      },
      {
        id: "ARC-02",
        from: { x: 0.6, y: 0.45 },
        to: { x: 0.68, y: 0.62 },
        orientation: "vertical",
        length: 0.14,
        phaseOffset: 3,
      },
      {
        id: "ARC-03",
        from: { x: 0.75, y: 0.61 },
        to: { x: 0.88, y: 0.54 },
        orientation: "horizontal",
        length: 0.12,
        phaseOffset: 2.5,
      },
    ],
    exit: { x: 0.93, y: 0.54, width: 0.06 },
  },
};

let currentLevelId = "01";
let solenoids = [];
let pinLocks = [];
let movingPlatforms = [];
let voltageHazards = [];

const particles = [];
const maxParticles = 72;
const shadowDelay = 3;
const shadowHistory = [];
let shadowSampleAccumulator = 0;
let shadowStartTime = 0;

const exitDoor = {
  openRequested: false,
  openProgress: 0,
};

let nearbySolenoid = null;
let nearbyExit = false;

const activationSequence = {
  order: [],
  index: 0,
  period: 2.2,
  timingWindow: [0.41, 0.59],
  elapsed: 0,
  combo: 0,
  feedbackTime: 0,
};

const tutorialSteps = [
  {
    title: "Get moving",
    copy: "Move right with A/D or the arrow keys to reach the entry marker.",
  },
  {
    title: "Make the jump",
    copy: "Press SPACE to jump. Land on the first marked metal platform.",
  },
  {
    title: "Align MAG-01",
    copy: "Get close to MAG-01, then press E until its pointer meets the amber alignment mark.",
  },
  {
    title: "Catch the beat",
    copy: "With MAG-01 aligned, press E while the moving pulse is inside the green timing window.",
  },
  {
    title: "Release a pin-lock",
    copy: "MAG-01's plunger is active. Watch PIN-01 glow green as it unlocks automatically.",
  },
  {
    title: "Follow the sequence",
    copy: "Align each next solenoid, then time E in the green window. Follow the order shown above.",
  },
  {
    title: "Open the exit",
    copy: "When all four pin-locks glow green, reach the sealed exit and press E.",
  },
];

let tutorialStep = 0;

const game = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  scale: 1,
  elapsed: 0,
  lastFrame: 0,
  playing: false,
  completed: false,
  startedAt: 0,
  pausedAt: 0,
  mistakes: 0,
  bestCombo: 0,
  completedLevel: "01",
  screenFlash: 0,
  damageFlash: 0,
  shakeTime: 0,
};

function updateAudioToggle() {
  audioToggleButtons.forEach((button) => {
    button.querySelector("[data-audio-label]").textContent = audioMuted ? "AUDIO OFF" : "AUDIO ON";
    button.setAttribute("aria-label", audioMuted ? "Unmute audio" : "Mute audio");
    button.setAttribute("aria-pressed", String(audioMuted));
  });
}

function reportAudioError(error) {
  audioToggleButtons.forEach((button) => {
    button.querySelector("[data-audio-label]").textContent = "AUDIO ERROR";
    button.title = "Browser audio could not be started.";
  });
  console.error("Unable to start substation audio.", error);
}

function initializeAudio() {
  if (!AudioContextConstructor) {
    audioToggleButtons.forEach((button) => {
      button.disabled = true;
      button.querySelector("[data-audio-label]").textContent = "AUDIO N/A";
      button.setAttribute("aria-label", "Audio is not supported by this browser");
    });
    return false;
  }

  if (!audioContext) {
    audioContext = new AudioContextConstructor();
    masterGain = audioContext.createGain();
    masterGain.gain.value = audioMuted ? 0 : 0.42;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(reportAudioError);
  }
  return true;
}

function startAmbientAudio() {
  if (!audioContext || ambientActive) return;

  if (!ambientGain) {
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 240;
    filter.Q.value = 0.7;

    ambientGain = audioContext.createGain();
    ambientGain.gain.value = 0.0001;
    filter.connect(ambientGain);
    ambientGain.connect(masterGain);

    [
      { frequency: 48, type: "sine", volume: 0.12 },
      { frequency: 72, type: "triangle", volume: 0.035 },
    ].forEach((tone) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = tone.type;
      oscillator.frequency.value = tone.frequency;
      gain.gain.value = tone.volume;
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
    });

    const noiseBuffer = audioContext.createBuffer(
      1,
      audioContext.sampleRate * 2,
      audioContext.sampleRate,
    );
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = (Math.random() * 2 - 1) * 0.12;
    }
    const noise = audioContext.createBufferSource();
    const noiseGain = audioContext.createGain();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    noiseGain.gain.value = 0.018;
    noise.connect(noiseGain);
    noiseGain.connect(filter);
    noise.start();
  }

  ambientGain.gain.cancelScheduledValues(audioContext.currentTime);
  ambientGain.gain.setTargetAtTime(0.65, audioContext.currentTime, 0.55);
  ambientActive = true;
}

function stopAmbientAudio() {
  if (!audioContext || !ambientGain || !ambientActive) return;
  ambientGain.gain.cancelScheduledValues(audioContext.currentTime);
  ambientGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.12);
  ambientActive = false;
}

function playTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0) {
  if (!audioContext || audioMuted) return;
  const startTime = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playSoundEffect(effect) {
  if (!audioContext || audioMuted) return;

  if (effect === "jump") {
    playTone(190, 390, 0.14, "triangle", 0.09);
    playTone(430, 620, 0.08, "sine", 0.035, 0.045);
  } else if (effect === "solenoid") {
    playTone(420, 180, 0.19, "sawtooth", 0.075);
    playTone(780, 360, 0.12, "sine", 0.035, 0.035);
  } else if (effect === "plunger") {
    playTone(105, 48, 0.2, "sine", 0.13);
    playTone(230, 82, 0.16, "triangle", 0.055, 0.015);
  } else if (effect === "unlock") {
    playTone(510, 760, 0.14, "sine", 0.075);
    playTone(760, 1040, 0.18, "triangle", 0.055, 0.09);
  } else if (effect === "warning") {
    playTone(760, 490, 0.13, "square", 0.045);
    playTone(760, 490, 0.13, "square", 0.045, 0.22);
  } else if (effect === "collision") {
    playTone(142, 46, 0.28, "sawtooth", 0.12);
    playTone(330, 86, 0.2, "square", 0.045, 0.025);
  } else if (effect === "complete") {
    playTone(523, 784, 0.24, "sine", 0.075);
    playTone(659, 988, 0.26, "sine", 0.065, 0.13);
    playTone(784, 1175, 0.38, "triangle", 0.075, 0.26);
  }
}

function toggleAudio() {
  audioMuted = !audioMuted;
  updateAudioToggle();
  if (audioMuted) {
    if (masterGain && audioContext) {
      masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.035);
    }
    return;
  }

  if (!audioContext && game.playing) initializeAudio();
  if (!audioContext) return;
  masterGain.gain.setTargetAtTime(0.42, audioContext.currentTime, 0.035);
  if (audioContext.state === "suspended") {
    audioContext.resume()
      .then(() => {
        if (game.playing) startAmbientAudio();
      })
      .catch(reportAudioError);
  } else if (game.playing) {
    startAmbientAudio();
  }
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  game.width = bounds.width;
  game.height = bounds.height;
  game.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const previousHeight = player.height;
  game.scale = Math.max(0.78, Math.min(1.25, Math.min(game.width, game.height) / 700));
  player.width = 30 * game.scale;
  player.height = 48 * game.scale;
  if (game.playing) player.y += previousHeight - player.height;
  player.x = Math.min(player.x, Math.max(0, game.width - player.width));

  canvas.width = Math.round(game.width * game.pixelRatio);
  canvas.height = Math.round(game.height * game.pixelRatio);
  context.setTransform(game.pixelRatio, 0, 0, game.pixelRatio, 0, 0);
  syncMovingPlatforms();
}

function getLevelConfig() {
  return levelConfigs[currentLevelId];
}

function loadLevel(levelId) {
  if (!Object.prototype.hasOwnProperty.call(levelConfigs, levelId)) {
    throw new RangeError(`Unknown level: ${levelId}`);
  }
  currentLevelId = levelId;
  const config = getLevelConfig();
  solenoids = config.solenoids.map((solenoid) => ({
    ...solenoid,
    alignment: 0,
    active: false,
    extension: 0,
  }));
  pinLocks = config.pinLocks.map((pinLock) => ({
    ...pinLock,
    unlocked: false,
    glow: 0,
  }));
  movingPlatforms = config.platforms
    .map((platform, ledge) => {
      if (!platform.motion) return null;
      return {
        ledge,
        axis: platform.motion.axis,
        range: platform.motion.range,
        speed: platform.motion.speed,
        phase: ledge * 0.85,
        baseX: platform.x,
        baseY: platform.y,
        x: 0,
        y: 0,
        previousX: 0,
        previousY: 0,
      };
    })
    .filter(Boolean);
  voltageHazards = config.hazards.map((hazard) => ({
    ...hazard,
    clock: hazard.phaseOffset,
    state: "safe",
  }));
  activationSequence.order = solenoids.map((solenoid) => solenoid.id);
  activationSequence.period = config.rhythmPeriod;
  activationSequence.timingWindow = config.timingWindow;
  activationSequence.index = 0;
  timingMeter.classList.toggle("is-high-pressure", levelId === "02");
  shadowHistory.length = 0;
  shadowSampleAccumulator = 0;
  shadowStartTime = game.elapsed;
  shadowStatus.hidden = levelId !== "02";
  shadowStatus.textContent = "SHADOW ECHO 3.0s";
  syncMovingPlatforms();
}

function syncMovingPlatforms() {
  movingPlatforms.forEach((platform) => {
    const offset = Math.sin(platform.phase) * platform.range;
    platform.x = game.width * (platform.baseX + (platform.axis === "x" ? offset : 0));
    platform.y = game.height * (platform.baseY + (platform.axis === "y" ? offset : 0));
    platform.previousX = platform.x;
    platform.previousY = platform.y;
  });
}

function updateMovingPlatforms(deltaTime) {
  movingPlatforms.forEach((platform) => {
    platform.previousX = platform.x;
    platform.previousY = platform.y;
    platform.phase += platform.speed * deltaTime;
    const offset = Math.sin(platform.phase) * platform.range;
    platform.x = game.width * (platform.baseX + (platform.axis === "x" ? offset : 0));
    platform.y = game.height * (platform.baseY + (platform.axis === "y" ? offset : 0));
  });
}

function carryPlayerOnMovingPlatform() {
  if (!player.grounded || !player.groundedPlatformId) return;
  const platform = movingPlatforms.find((item) => `ledge-${item.ledge}` === player.groundedPlatformId);
  if (!platform) return;
  player.x += platform.x - platform.previousX;
  player.y += platform.y - platform.previousY;
}

function drawBackground() {
  const { width, height, elapsed } = game;
  const highPressure = currentLevelId === "02";
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, highPressure ? "#171421" : "#111b20");
  gradient.addColorStop(0.52, highPressure ? "#171a2a" : "#152126");
  gradient.addColorStop(1, highPressure ? "#090d15" : "#080d11");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  drawAmbientGlow(width, height);
  drawBackWall(width, height);
  drawConduits(width, height, elapsed);
  drawSolenoidConduits(width, height);
  drawPlatforms(width, height);
  drawFloor(width, height);
  drawTutorialMarkers(width, height);
  drawSolenoids();
  if (game.playing) {
    drawPinLockConduits();
    drawPinLocks();
    drawVoltageHazards();
    drawExitDoor();
  }
  drawForeground(width, height);
  if (game.playing) {
    drawShadowEntity();
    drawEngineer();
  }
}

function drawAmbientGlow(width, height) {
  const highPressure = currentLevelId === "02";
  const glow = context.createRadialGradient(
    width * (highPressure ? 0.55 : 0.62),
    height * (highPressure ? 0.42 : 0.49),
    0,
    width * (highPressure ? 0.55 : 0.62),
    height * (highPressure ? 0.42 : 0.49),
    Math.max(width, height) * 0.68,
  );
  glow.addColorStop(0, highPressure ? "rgba(81, 52, 110, 0.28)" : "rgba(38, 101, 100, 0.22)");
  glow.addColorStop(0.45, highPressure ? "rgba(24, 42, 69, 0.17)" : "rgba(13, 45, 50, 0.12)");
  glow.addColorStop(1, "rgba(3, 7, 10, 0.48)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawBackWall(width, height) {
  const highPressure = currentLevelId === "02";
  const wallBottom = height * getLevelConfig().floorY;
  const wallTop = height * 0.08;
  const wallGradient = context.createLinearGradient(0, wallTop, 0, wallBottom);
  wallGradient.addColorStop(0, highPressure ? "#252638" : "#202e33");
  wallGradient.addColorStop(0.58, highPressure ? "#1b202e" : "#18262b");
  wallGradient.addColorStop(1, highPressure ? "#101720" : "#101a1e");
  context.fillStyle = wallGradient;
  context.fillRect(0, wallTop, width, wallBottom - wallTop);

  context.save();
  context.strokeStyle = "rgba(137, 172, 164, 0.12)";
  context.lineWidth = 1;
  const columnGap = Math.max(100, width * (highPressure ? 0.095 : 0.13));
  const offset = (width % columnGap) / 2;
  for (let x = offset; x < width; x += columnGap) {
    context.fillStyle = "rgba(2, 8, 11, 0.16)";
    context.fillRect(x - 7, wallTop, 14, wallBottom - wallTop);
    context.strokeRect(x - columnGap * 0.43, wallTop + 12, columnGap * 0.86, wallBottom - wallTop - 24);
    context.beginPath();
    context.moveTo(x, wallTop);
    context.lineTo(x, wallBottom);
    context.stroke();
  }

  const gridSpacing = 42;
  for (let y = wallTop + 14; y < wallBottom; y += gridSpacing) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  drawWallEquipment(width, height, wallTop, wallBottom);
  if (highPressure) drawHighPressureWallDetails(width, height, wallTop, wallBottom);
  context.restore();

  context.fillStyle = "#34464a";
  context.fillRect(0, wallBottom - 4, width, 7);
  context.fillStyle = "rgba(125, 162, 155, 0.35)";
  context.fillRect(0, wallBottom - 5, width, 1);
}

function drawWallEquipment(width, height, wallTop, wallBottom) {
  const equipment = currentLevelId === "02"
    ? [
        { x: 0.05, y: 0.23, w: 0.08, h: 0.34 },
        { x: 0.2, y: 0.17, w: 0.09, h: 0.4 },
        { x: 0.4, y: 0.29, w: 0.07, h: 0.28 },
        { x: 0.59, y: 0.16, w: 0.1, h: 0.41 },
        { x: 0.78, y: 0.25, w: 0.09, h: 0.32 },
        { x: 0.9, y: 0.19, w: 0.06, h: 0.38 },
      ]
    : [
        { x: 0.69, y: 0.27, w: 0.095, h: 0.3 },
        { x: 0.82, y: 0.18, w: 0.08, h: 0.39 },
        { x: 0.92, y: 0.33, w: 0.06, h: 0.23 },
      ];

  equipment.forEach((unit, index) => {
    const x = width * unit.x;
    const y = height * unit.y;
    const w = Math.max(30, width * unit.w);
    const h = Math.max(54, height * unit.h);
    const panel = context.createLinearGradient(x, y, x + w, y + h);
    panel.addColorStop(0, "#29383b");
    panel.addColorStop(0.5, "#10191d");
    panel.addColorStop(1, "#263337");
    context.fillStyle = panel;
    context.fillRect(x, y, w, h);
    context.strokeStyle = "rgba(154, 183, 172, 0.42)";
    context.strokeRect(x, y, w, h);

    context.fillStyle = "#0b1114";
    context.fillRect(x + w * 0.14, y + h * 0.12, w * 0.72, h * 0.43);
    context.strokeStyle = "rgba(132, 166, 157, 0.31)";
    context.strokeRect(x + w * 0.14, y + h * 0.12, w * 0.72, h * 0.43);

    const pulse = (Math.sin(game.elapsed * 2.8 + index * 1.7) + 1) / 2;
    context.fillStyle = `rgba(255, 171, 75, ${0.38 + pulse * 0.62})`;
    context.shadowColor = "#ff9c45";
    context.shadowBlur = 9;
    context.fillRect(x + w * 0.2, y + h * 0.7, Math.max(3, w * 0.12), Math.max(3, h * 0.025));
    context.shadowBlur = 0;
  });

  context.fillStyle = "rgba(117, 151, 145, 0.28)";
  context.fillRect(width * 0.06, wallBottom - 20, width * 0.13, 3);
  context.fillRect(width * 0.25, wallTop + 12, width * 0.19, 2);
}

function drawHighPressureWallDetails(width, height, wallTop, wallBottom) {
  context.save();
  context.strokeStyle = "rgba(182, 152, 207, 0.24)";
  context.lineWidth = 2;
  for (let x = width * 0.08; x < width; x += width * 0.24) {
    context.beginPath();
    context.moveTo(x, wallTop + height * 0.04);
    context.lineTo(x + width * 0.12, wallBottom - height * 0.04);
    context.moveTo(x + width * 0.12, wallTop + height * 0.04);
    context.lineTo(x, wallBottom - height * 0.04);
    context.stroke();
  }
  context.fillStyle = "rgba(241, 161, 87, 0.62)";
  for (let x = width * 0.04; x < width * 0.96; x += width * 0.28) {
    context.fillRect(x, wallTop + 8, width * 0.08, 3);
  }
  context.restore();
}

function drawConduits(width, height, elapsed) {
  const paths = currentLevelId === "02" ? [
    [[0, 0.2], [0.18, 0.2], [0.18, 0.31], [0.45, 0.31], [0.45, 0.15], [0.74, 0.15], [0.74, 0.23], [1, 0.23]],
    [[0, 0.47], [0.22, 0.47], [0.22, 0.42], [0.5, 0.42], [0.5, 0.52], [0.8, 0.52], [0.8, 0.44], [1, 0.44]],
    [[0, 0.72], [0.28, 0.72], [0.28, 0.64], [0.58, 0.64], [0.58, 0.72], [0.9, 0.72], [0.9, 0.63], [1, 0.63]],
    [[0.35, 0.08], [0.35, 0.22], [0.64, 0.22], [0.64, 0.35], [0.92, 0.35]],
  ] : [
    [
      [0, 0.16],
      [0.27, 0.16],
      [0.27, 0.24],
      [0.48, 0.24],
      [0.48, 0.19],
      [0.66, 0.19],
    ],
    [
      [0.54, 0.61],
      [0.54, 0.54],
      [0.72, 0.54],
      [0.72, 0.64],
      [1, 0.64],
    ],
  ];

  paths.forEach((path, pathIndex) => {
    const points = path.map(([x, y]) => [x * width, y * height]);
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = "#071014";
    context.lineWidth = 15;
    context.stroke();
    context.strokeStyle = "#275d61";
    context.lineWidth = 9;
    context.stroke();
    const conduitColor = currentLevelId === "02"
      ? ["#52e3d3", "#d66dff", "#6cbbff", "#f0a75c"][pathIndex]
      : pathIndex === 0 ? "#52e3d3" : "#6cbbff";
    context.shadowColor = conduitColor;
    context.shadowBlur = 18;
    context.strokeStyle = conduitColor;
    context.lineWidth = 3;
    context.stroke();
    context.strokeStyle = "rgba(214, 255, 247, 0.74)";
    context.lineWidth = 1;
    context.stroke();

    for (let pulse = 0; pulse < 3; pulse += 1) {
      const pulsePosition = (elapsed * 0.16 + pathIndex * 0.43 + pulse / 3) % 1;
      drawConduitPulse(points, pulsePosition, pathIndex);
    }
    context.restore();
  });
}

function drawConduitPulse(points, progress, index) {
  const lengths = [];
  let totalLength = 0;
  for (let i = 1; i < points.length; i += 1) {
    const length = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    lengths.push(length);
    totalLength += length;
  }

  let distance = totalLength * progress;
  for (let i = 0; i < lengths.length; i += 1) {
    if (distance <= lengths[i]) {
      const amount = distance / lengths[i];
      const x = points[i][0] + (points[i + 1][0] - points[i][0]) * amount;
      const y = points[i][1] + (points[i + 1][1] - points[i][1]) * amount;
      context.beginPath();
      context.arc(x, y, 3.2, 0, Math.PI * 2);
      context.fillStyle = currentLevelId === "02"
        ? ["#c4fff2", "#f7baff", "#c2e6ff", "#ffe0a6"][index % 4]
        : index === 0 ? "#c4fff2" : "#c2e6ff";
      context.shadowBlur = 14;
      context.fill();
      return;
    }
    distance -= lengths[i];
  }
}

function drawSolenoidConduits(width, height) {
  const busY = height * 0.46;
  const busX = width * 0.54;
  const pointsBySolenoid = solenoids.map((solenoid) => {
    const unit = getSolenoidGeometry(solenoid);
    return [
      [unit.centerX, unit.y],
      [unit.centerX, busY],
      [busX, busY],
    ];
  });

  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  pointsBySolenoid.forEach((points, index) => {
    context.beginPath();
    points.forEach(([x, y], pointIndex) => {
      if (pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = "#091115";
    context.lineWidth = 12;
    context.stroke();
    context.strokeStyle = "#38595a";
    context.lineWidth = 7;
    context.stroke();
    context.strokeStyle = index % 2 === 0 ? "rgba(90, 225, 207, 0.78)" : "rgba(105, 183, 247, 0.76)";
    context.shadowColor = index % 2 === 0 ? "#52e3d3" : "#6cbbff";
    context.shadowBlur = 12;
    context.lineWidth = 2;
    context.stroke();
    drawConduitPulse(points, (game.elapsed * 0.12 + index * 0.23) % 1, index);
  });
  context.restore();
}

function drawElectricalArc(x, y, length, phase) {
  const flicker = 0.65 + (Math.sin(phase * 31) + 1) * 0.16;
  context.save();
  context.globalAlpha = flicker;
  context.strokeStyle = "#b7f7ff";
  context.shadowColor = "#6be9ff";
  context.shadowBlur = 9;
  context.lineWidth = 1.4;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + length * 0.24, y - 3 * Math.sin(phase * 19));
  context.lineTo(x + length * 0.49, y + 3 * Math.cos(phase * 23));
  context.lineTo(x + length * 0.73, y - 2 * Math.sin(phase * 17));
  context.lineTo(x + length, y + 2 * Math.cos(phase * 29));
  context.stroke();
  context.restore();
}

function getPinLockGeometry(pinLock) {
  const width = 32 * game.scale;
  const height = 42 * game.scale;
  const centerX = game.width * pinLock.x;
  const centerY = game.height * pinLock.y;
  return { x: centerX - width / 2, y: centerY - height / 2, width, height, centerX, centerY };
}

function drawPinLockConduits() {
  context.save();
  context.lineCap = "round";
  pinLocks.forEach((pinLock) => {
    const unit = getPinLockGeometry(pinLock);
    const solenoid = solenoids.find((item) => item.id === pinLock.solenoidId);
    const source = getSolenoidGeometry(solenoid);
    context.beginPath();
    context.moveTo(source.centerX, source.centerY - source.height / 2);
    context.lineTo(source.centerX, unit.centerY);
    context.lineTo(unit.centerX, unit.centerY);
    context.strokeStyle = "#0a1317";
    context.lineWidth = 6 * game.scale;
    context.stroke();
    context.strokeStyle = pinLock.unlocked
      ? "rgba(110, 244, 208, 0.9)"
      : "rgba(194, 139, 73, 0.63)";
    context.shadowColor = pinLock.unlocked ? "#6ff0cc" : "transparent";
    context.shadowBlur = pinLock.unlocked ? 12 : 0;
    context.lineWidth = 1.5 * game.scale;
    context.stroke();
  });
  context.restore();
}

function drawPinLocks() {
  pinLocks.forEach((pinLock) => {
    const unit = getPinLockGeometry(pinLock);
    const { x, y, width, height } = unit;
    const scale = game.scale;
    const color = pinLock.unlocked ? "#78f0cb" : "#c58d4c";
    const housing = context.createLinearGradient(x, y, x + width, y + height);
    housing.addColorStop(0, "#607071");
    housing.addColorStop(0.35, "#263337");
    housing.addColorStop(1, "#111a1e");

    context.save();
    context.fillStyle = housing;
    context.fillRect(x, y, width, height);
    context.strokeStyle = pinLock.unlocked
      ? `rgba(120, 240, 203, ${0.55 + pinLock.glow * 0.45})`
      : "rgba(172, 190, 177, 0.52)";
    context.lineWidth = 1;
    context.shadowColor = pinLock.unlocked ? "#6ff0cc" : "transparent";
    context.shadowBlur = pinLock.unlocked ? 7 + pinLock.glow * 15 : 0;
    context.strokeRect(x, y, width, height);

    context.fillStyle = "#0b1114";
    context.fillRect(x + width * 0.2, y + height * 0.14, width * 0.6, height * 0.72);
    for (let pin = 0; pin < 3; pin += 1) {
      const pinY = y + height * (0.25 + pin * 0.25);
      context.fillStyle = pinLock.unlocked ? "#8fffe0" : "#d59e57";
      context.globalAlpha = pinLock.unlocked ? 0.4 + pinLock.glow * 0.6 : 0.72;
      context.fillRect(x + width * 0.34, pinY, width * 0.32, height * 0.09);
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;

    context.fillStyle = pinLock.unlocked ? "#9df5d9" : "#c6d0c6";
    context.font = `${Math.max(6, 7 * scale)}px 'IBM Plex Mono', monospace`;
    context.fillText(pinLock.id, x - 3, y - 5);
    context.fillStyle = pinLock.unlocked ? "#8effd7" : "#f0ad55";
    context.beginPath();
    context.arc(x + width / 2, y + height + 4 * scale, 2.2 * scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  });
}

function getHazardSchedule(hazard) {
  const period = 4.4;
  const warningDuration = 1.2;
  const surgeDuration = 0.8;
  const cycle = Math.floor(hazard.clock / period);
  const cycleTime = hazard.clock % period;
  const from = cycle % 2 === 0 ? hazard.from : hazard.to;
  const to = cycle % 2 === 0 ? hazard.to : hazard.from;
  let state = "safe";
  let progress = 1;
  let warningRemaining = 0;

  if (cycleTime < warningDuration) {
    state = "warning";
    progress = 0;
    warningRemaining = warningDuration - cycleTime;
  } else if (cycleTime < warningDuration + surgeDuration) {
    state = "active";
    progress = (cycleTime - warningDuration) / surgeDuration;
  }

  return {
    state,
    progress,
    warningRemaining,
    from,
    to,
    centerX: game.width * (from.x + (to.x - from.x) * progress),
    centerY: game.height * (from.y + (to.y - from.y) * progress),
  };
}

function recordShadowHistory(deltaTime) {
  if (currentLevelId !== "02") return;
  shadowSampleAccumulator += deltaTime;
  if (shadowSampleAccumulator < 0.05) return;
  shadowSampleAccumulator %= 0.05;
  shadowHistory.push({
    x: player.x,
    y: player.y,
    time: game.elapsed,
  });
  while (shadowHistory.length > 2 && shadowHistory[1].time < game.elapsed - shadowDelay - 1) {
    shadowHistory.shift();
  }
}

function sampleShadowHistory(targetTime) {
  if (!shadowHistory.length || targetTime < shadowHistory[0].time) return null;

  for (let index = 1; index < shadowHistory.length; index += 1) {
    const next = shadowHistory[index];
    if (next.time < targetTime) continue;
    const previous = shadowHistory[index - 1];
    const span = next.time - previous.time;
    const amount = span > 0 ? (targetTime - previous.time) / span : 0;
    return {
      x: previous.x + (next.x - previous.x) * amount,
      y: previous.y + (next.y - previous.y) * amount,
      width: player.width,
      height: player.height,
    };
  }

  const last = shadowHistory[shadowHistory.length - 1];
  return { x: last.x, y: last.y, width: player.width, height: player.height };
}

function getShadowPosition() {
  if (currentLevelId !== "02" || game.elapsed - shadowStartTime < shadowDelay) return null;
  return sampleShadowHistory(game.elapsed - shadowDelay);
}

function updateShadowStatus() {
  if (currentLevelId !== "02") {
    shadowStatus.hidden = true;
    return;
  }
  shadowStatus.hidden = false;
  const elapsed = game.elapsed - shadowStartTime;
  const isActive = elapsed >= shadowDelay;
  shadowStatus.dataset.state = isActive ? "danger" : "warning";
  shadowStatus.textContent = elapsed < shadowDelay
    ? `SHADOW ECHO ${(shadowDelay - elapsed).toFixed(1)}s`
    : "SHADOW ACTIVE // 3s TRACE";
}

function drawShadowEntity() {
  const position = getShadowPosition();
  if (!position) return;

  const echoOne = sampleShadowHistory(game.elapsed - shadowDelay - 0.18);
  const echoTwo = sampleShadowHistory(game.elapsed - shadowDelay - 0.36);
  if (echoTwo) drawShadowSilhouette(echoTwo, 0.08);
  if (echoOne) drawShadowSilhouette(echoOne, 0.15);
  drawShadowSilhouette(position, 0.84);
}

function drawShadowSilhouette(position, opacity) {
  const { x, y, width, height } = position;
  const scale = game.scale;
  const shimmer = Math.sin(game.elapsed * 8) * 2 * scale;
  context.save();
  context.translate(x, y);
  context.globalAlpha = opacity;
  context.shadowColor = "#9d68ff";
  context.shadowBlur = 18 * scale;
  context.fillStyle = "#090711";
  context.strokeStyle = "rgba(190, 132, 255, 0.8)";
  context.lineWidth = Math.max(1, scale);

  context.beginPath();
  context.moveTo(width * 0.3, height * 0.39);
  context.quadraticCurveTo(width * 0.14, height * 0.46, width * 0.21, height * 0.76);
  context.lineTo(width * 0.13, height * 0.98);
  context.lineTo(width * 0.48, height * 0.91);
  context.lineTo(width * 0.7, height * 0.99);
  context.lineTo(width * 0.79, height * 0.72);
  context.quadraticCurveTo(width * 0.88, height * 0.48, width * 0.67, height * 0.38);
  context.quadraticCurveTo(width * 0.5, height * 0.28, width * 0.3, height * 0.39);
  context.fill();
  context.stroke();

  context.beginPath();
  context.ellipse(width * 0.49, height * 0.22, width * 0.25, height * 0.23, shimmer * 0.015, 0, Math.PI * 2);
  context.fillStyle = "#0b0813";
  context.fill();
  context.strokeStyle = "rgba(201, 154, 255, 0.88)";
  context.stroke();

  context.shadowBlur = 8 * scale;
  context.fillStyle = "#d5b4ff";
  context.fillRect(width * 0.34, height * 0.2, width * 0.12, height * 0.035);
  context.fillRect(width * 0.53, height * 0.2, width * 0.12, height * 0.035);
  context.strokeStyle = "rgba(184, 130, 255, 0.75)";
  context.beginPath();
  context.moveTo(width * 0.2, height * 0.52);
  context.lineTo(width * 0.02, height * (0.66 + Math.sin(game.elapsed * 7) * 0.035));
  context.moveTo(width * 0.77, height * 0.52);
  context.lineTo(width * 0.98, height * (0.64 + Math.cos(game.elapsed * 6) * 0.035));
  context.stroke();
  context.restore();
}

function checkShadowCollision() {
  if (currentLevelId !== "02" || player.hitCooldown > 0) return;
  const shadow = getShadowPosition();
  if (!shadow) return;

  const overlaps =
    player.x + player.width * 0.82 > shadow.x + shadow.width * 0.18 &&
    player.x + player.width * 0.18 < shadow.x + shadow.width * 0.82 &&
    player.y + player.height * 0.86 > shadow.y + shadow.height * 0.14 &&
    player.y + player.height * 0.14 < shadow.y + shadow.height * 0.88;
  if (!overlaps) return;

  spawnHazardSparks(player.x + player.width / 2, player.y + player.height / 2);
  damagePlayer("shadow");
  shadowHistory.length = 0;
  shadowSampleAccumulator = 0;
  shadowStartTime = game.elapsed;
  shadowHistory.push({ x: player.x, y: player.y, time: game.elapsed });
}

function getHazardZone(hazard, schedule) {
  const length = hazard.orientation === "horizontal"
    ? game.width * hazard.length
    : game.height * hazard.length;
  const thickness = 18 * game.scale;
  return hazard.orientation === "horizontal"
    ? {
        x: schedule.centerX - length / 2,
        y: schedule.centerY - thickness / 2,
        width: length,
        height: thickness,
      }
    : {
        x: schedule.centerX - thickness / 2,
        y: schedule.centerY - length / 2,
        width: thickness,
        height: length,
      };
}

function drawVoltageHazards() {
  voltageHazards.forEach((hazard) => {
    const schedule = getHazardSchedule(hazard);
    const startX = game.width * schedule.from.x;
    const startY = game.height * schedule.from.y;
    const endX = game.width * schedule.to.x;
    const endY = game.height * schedule.to.y;
    const beaconPulse = (Math.sin(game.elapsed * 14 + hazard.phaseOffset * 4) + 1) / 2;

    context.save();
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.setLineDash(schedule.state === "warning" ? [5, 6] : [3, 8]);
    context.strokeStyle = schedule.state === "warning"
      ? `rgba(255, 174, 88, ${0.38 + beaconPulse * 0.38})`
      : "rgba(172, 119, 205, 0.18)";
    context.lineWidth = 1;
    context.stroke();
    context.setLineDash([]);

    [startX, endX].forEach((x, index) => {
      const y = index === 0 ? startY : endY;
      context.beginPath();
      context.arc(x, y, schedule.state === "warning" ? 4 + beaconPulse * 2 : 3, 0, Math.PI * 2);
      context.fillStyle = schedule.state === "warning"
        ? `rgba(255, 189, 105, ${0.55 + beaconPulse * 0.4})`
        : "rgba(183, 142, 207, 0.32)";
      context.shadowColor = schedule.state === "warning" ? "#ffae58" : "transparent";
      context.shadowBlur = schedule.state === "warning" ? 10 : 0;
      context.fill();
    });

    if (schedule.state === "warning") {
      context.fillStyle = "#ffd19a";
      context.font = `${Math.max(7, 8 * game.scale)}px 'IBM Plex Mono', monospace`;
      context.fillText(`${hazard.id} // SURGE ${schedule.warningRemaining.toFixed(1)}s`, startX + 8, startY - 10);
    } else if (schedule.state === "active") {
      drawHazardArc(hazard, schedule);
    }
    context.restore();
  });
}

function drawHazardArc(hazard, schedule) {
  const zone = getHazardZone(hazard, schedule);
  const horizontal = hazard.orientation === "horizontal";
  const length = horizontal ? zone.width : zone.height;
  const centerX = schedule.centerX;
  const centerY = schedule.centerY;
  const pointCount = 8;

  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  for (let layer = 0; layer < 3; layer += 1) {
    context.beginPath();
    for (let point = 0; point <= pointCount; point += 1) {
      const along = -length / 2 + length * point / pointCount;
      const offset = Math.sin(point * 2.4 + game.elapsed * 62 + hazard.phaseOffset) *
        (4 + layer * 2) * game.scale;
      const x = horizontal ? centerX + along : centerX + offset;
      const y = horizontal ? centerY + offset : centerY + along;
      if (point === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = layer === 0 ? "rgba(225, 83, 255, 0.28)" : layer === 1 ? "#e578ff" : "#e4fbff";
    context.shadowColor = "#e34fff";
    context.shadowBlur = layer === 0 ? 20 : 10;
    context.lineWidth = layer === 0 ? 16 : layer === 1 ? 7 : 2;
    context.stroke();
  }
  context.restore();
}

function updateVoltageHazards(deltaTime) {
  voltageHazards.forEach((hazard) => {
    const previousState = hazard.state;
    hazard.clock += deltaTime;
    const currentState = getHazardSchedule(hazard).state;
    hazard.state = currentState;
    if (currentState === "warning" && previousState !== "warning") {
      setSequenceFeedback(`${hazard.id} // ARC SURGE INCOMING`, "warning");
      setGameStatus(`${hazard.id} WARNING`, "warning");
      playSoundEffect("warning");
    } else if (currentState === "active" && previousState !== "active") {
      setGameStatus(`${hazard.id} SURGE ACTIVE`, "danger");
    } else if (currentState === "safe" && previousState !== "safe") {
      setGameStatus("OPERATION LIVE", "active");
    }
  });
}

function checkVoltageHazardCollision() {
  if (currentLevelId !== "02" || player.hitCooldown > 0) return;

  const hitHazard = voltageHazards.find((hazard) => {
    const schedule = getHazardSchedule(hazard);
    if (schedule.state !== "active") return false;
    const zone = getHazardZone(hazard, schedule);
    return (
      player.x < zone.x + zone.width &&
      player.x + player.width > zone.x &&
      player.y < zone.y + zone.height &&
      player.y + player.height > zone.y
    );
  });
  if (!hitHazard) return;

  spawnHazardSparks(player.x + player.width / 2, player.y + player.height / 2);
  damagePlayer("voltage", hitHazard.id);
}

function damagePlayer(source, hazardId = "") {
  if (!game.playing || player.hitCooldown > 0) return;

  health = Math.max(0, health - 1);
  player.hitCooldown = 1.5;
  player.x = game.width * 0.055;
  player.y = game.height * getLevelConfig().floorY - player.height;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = true;
  player.groundedPlatformId = "floor";
  activationSequence.combo = 0;
  game.mistakes += 1;
  game.damageFlash = 0.42;
  game.shakeTime = 0.22;
  updateHealthDisplay();
  setGameStatus("SUIT DAMAGE", "danger");
  playSoundEffect("collision");

  const isShadow = source === "shadow";
  setSequenceFeedback(
    isShadow
      ? "SHADOW CONTACT // SUIT INTEGRITY -1"
      : `${hazardId} // ARC CONTACT — SUIT INTEGRITY -1`,
    "miss",
  );
  updateSequenceDisplay();

  if (health === 0) {
    game.playing = false;
    stopAmbientAudio();
    pressedKeys.clear();
    gameOverMessage.textContent = isShadow
      ? "The trailing shadow drained your suit integrity. This sector is lost."
      : "An electrical surge depleted your suit integrity. This sector is lost.";
    gameOverHealth.textContent = `${String(health).padStart(2, "0")} / ${String(maxHealth).padStart(2, "0")}`;
    gameHud.hidden = true;
    sequencePanel.hidden = true;
    tutorialGuide.hidden = true;
    interactionPrompt.hidden = true;
    gameOverScreen.hidden = false;
    gameOverRestartButton.focus();
  }
}

function updateHealthDisplay() {
  healthValue.textContent = `${String(health).padStart(2, "0")} / ${String(maxHealth).padStart(2, "0")}`;
  healthMeter.setAttribute("aria-label", `${health} of ${maxHealth} health remaining`);
  Array.from(healthMeter.children).forEach((segment, index) => {
    segment.classList.toggle("is-depleted", index >= health);
  });
}

function updateHudProgress() {
  const totalSolenoids = activationSequence.order.length;
  const activatedSolenoids = Math.min(activationSequence.index, totalSolenoids);
  const unlockedPins = pinLocks.filter((pinLock) => pinLock.unlocked).length;
  const totalPins = pinLocks.length;

  solenoidProgressLabel.textContent = `${activatedSolenoids} / ${totalSolenoids}`;
  solenoidProgress.setAttribute("aria-valuemax", String(totalSolenoids));
  solenoidProgress.setAttribute("aria-valuenow", String(activatedSolenoids));
  solenoidProgressFill.style.width = `${totalSolenoids ? activatedSolenoids / totalSolenoids * 100 : 0}%`;

  missionObjective.textContent = `${unlockedPins} / ${totalPins} RELEASED`;
  pinLockProgress.setAttribute("aria-valuemax", String(totalPins));
  pinLockProgress.setAttribute("aria-valuenow", String(unlockedPins));
  pinLockProgressFill.style.width = `${totalPins ? unlockedPins / totalPins * 100 : 0}%`;
}

function setGameStatus(message, state) {
  gameStatusText.textContent = message;
  gameStatus.dataset.state = state;
}

function spawnHazardSparks(x, y) {
  const colors = ["#ff9bff", "#d9f9ff", "#ffcb81"];
  for (let index = 0; index < 12 && particles.length < maxParticles; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 55 + Math.random() * 95;
    const lifetime = 0.24 + Math.random() * 0.35;
    particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: lifetime,
      lifetime,
      length: 2 + Math.random() * 4,
      color: colors[index % colors.length],
    });
  }
}

function getExitGeometry() {
  const exit = getLevelConfig().exit;
  return {
    x: game.width * exit.x,
    y: game.height * exit.y,
    width: game.width * exit.width,
    height: game.height * (getLevelConfig().floorY - exit.y),
  };
}

function drawExitDoor() {
  const door = getExitGeometry();
  const panelHeight = door.height * (1 - exitDoor.openProgress);
  const panelY = door.y - door.height * exitDoor.openProgress;

  context.save();
  context.fillStyle = "#46575a";
  context.fillRect(door.x - 5, door.y - 5, door.width + 10, door.height + 5);
  context.strokeStyle = "#9caa9c";
  context.strokeRect(door.x - 5, door.y - 5, door.width + 10, door.height + 5);
  context.fillStyle = "#081014";
  context.fillRect(door.x, door.y, door.width, door.height);
  context.fillStyle = "rgba(88, 224, 192, 0.12)";
  context.fillRect(door.x + door.width * 0.12, door.y + door.height * 0.08, door.width * 0.76, door.height * 0.84);

  if (panelHeight > 1) {
    const panel = context.createLinearGradient(door.x, panelY, door.x + door.width, panelY + panelHeight);
    panel.addColorStop(0, "#566568");
    panel.addColorStop(0.25, "#253337");
    panel.addColorStop(1, "#111a1e");
    context.fillStyle = panel;
    context.fillRect(door.x, panelY, door.width, panelHeight);
    context.strokeStyle = "#8c9990";
    context.lineWidth = 1;
    context.strokeRect(door.x, panelY, door.width, panelHeight);

    for (let pin = 0; pin < pinLocks.length; pin += 1) {
      const pinLock = pinLocks[pin];
      const pinY = panelY + panelHeight * (0.19 + pin * 0.15);
      context.fillStyle = pinLock.unlocked ? "#7df1cd" : "#d49a4d";
      context.shadowColor = pinLock.unlocked ? "#68ecca" : "transparent";
      context.shadowBlur = pinLock.unlocked ? 9 : 0;
      context.fillRect(door.x + door.width * 0.32, pinY, door.width * 0.36, Math.max(2, 3 * game.scale));
    }
    context.shadowBlur = 0;
    context.fillStyle = "#d3d8c8";
    context.fillRect(door.x + door.width * 0.75, panelY + panelHeight * 0.52, 2 * game.scale, 15 * game.scale);
  }

  context.fillStyle = exitDoor.openProgress >= 0.95 ? "#86ffe0" : "#e8ae60";
  context.font = `${Math.max(6, 7 * game.scale)}px 'IBM Plex Mono', monospace`;
  context.fillText(exitDoor.openProgress >= 0.95 ? "EXIT OPEN" : "EXIT SEALED", door.x - 12, door.y - 12);
  context.restore();
}

function getSolenoidGeometry(solenoid) {
  const ledge = getLedges()[solenoid.ledge];
  const width = 48 * game.scale;
  const height = 38 * game.scale;
  const centerX = ledge.x + ledge.width * 0.68;
  const centerY = ledge.y - 21 * game.scale;
  return {
    x: centerX - width / 2,
    y: centerY - height / 2,
    width,
    height,
    centerX,
    centerY,
  };
}

function drawSolenoids() {
  solenoids.forEach((solenoid) => {
    const unit = getSolenoidGeometry(solenoid);
    const { x, y, width, height, centerX, centerY } = unit;
    const scale = game.scale;
    const isAligned = solenoid.alignment === solenoid.requiredAlignment;
    const accent = solenoid.active ? "#77eaff" : isAligned ? "#8af0c9" : "#f0ad55";
    const housing = context.createLinearGradient(x, y, x + width, y + height);
    housing.addColorStop(0, "#607172");
    housing.addColorStop(0.28, "#26363a");
    housing.addColorStop(0.72, "#131e22");
    housing.addColorStop(1, "#526264");

    context.save();
    context.fillStyle = housing;
    context.strokeStyle = accent;
    context.lineWidth = Math.max(1, scale);
    context.shadowColor = accent;
    context.shadowBlur = solenoid.active || isAligned ? 14 : 4;
    context.beginPath();
    context.roundRect(x, y, width, height, 4 * scale);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;

    context.fillStyle = "#0a1216";
    context.fillRect(x + width * 0.12, y + height * 0.27, width * 0.76, height * 0.46);
    context.strokeStyle = "rgba(174, 202, 190, 0.45)";
    context.strokeRect(x + width * 0.12, y + height * 0.27, width * 0.76, height * 0.46);

    const socketX = x + width * 0.45;
    const socketY = centerY;
    const radius = 8 * scale;
    context.beginPath();
    context.arc(socketX, socketY, radius, 0, Math.PI * 2);
    context.fillStyle = "#10191c";
    context.fill();
    context.strokeStyle = accent;
    context.lineWidth = 1.5 * scale;
    context.stroke();

    const angle = solenoid.alignment * Math.PI / 2;
    context.beginPath();
    context.moveTo(socketX, socketY);
    context.lineTo(socketX + Math.cos(angle) * radius * 0.76, socketY + Math.sin(angle) * radius * 0.76);
    context.strokeStyle = accent;
    context.lineWidth = 2.5 * scale;
    context.stroke();

    const targetAngle = solenoid.requiredAlignment * Math.PI / 2;
    context.beginPath();
    context.arc(
      socketX,
      socketY,
      radius + 3 * scale,
      targetAngle - 0.17,
      targetAngle + 0.17,
    );
    context.strokeStyle = "#f4d18b";
    context.lineWidth = 1.5 * scale;
    context.stroke();

    const movement = solenoid.extension * width * 0.3;
    context.fillStyle = "#99a9a4";
    context.fillRect(x + width * 0.49, y + height * 0.44, width * 0.29, height * 0.12);
    context.fillStyle = solenoid.active ? "#b4f7ff" : "#82928e";
    context.shadowColor = solenoid.active ? "#79e9ff" : "transparent";
    context.shadowBlur = solenoid.active ? 13 : 0;
    context.fillRect(
      x + width * 0.56 + movement,
      y + height * 0.47,
      width * 0.31,
      height * 0.06,
    );
    context.shadowBlur = 0;

    context.fillStyle = solenoid.active ? "#9df4ff" : isAligned ? "#8af0c9" : "#e5a84f";
    context.beginPath();
    context.arc(x + width * 0.12, y + height * 0.17, 2.2 * scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d9e2d9";
    context.font = `${Math.max(6, 7 * scale)}px 'IBM Plex Mono', monospace`;
    context.fillText(solenoid.id, x - 1, y - 5);

    if (solenoid.active) {
      context.strokeStyle = "rgba(130, 238, 255, 0.78)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(centerX, y + height + 1);
      context.lineTo(centerX, y + height + 7 * scale);
      context.stroke();
      const arcX = x + width * 0.88 + solenoid.extension * width * 0.18;
      const arcY = centerY;
      drawElectricalArc(arcX, arcY, 10 * scale, game.elapsed + solenoid.ledge);
    }
    context.restore();
  });
}

function drawPlatforms(width, height) {
  const platforms = getLedges();
  platforms.forEach((platform, index) => {
    const { x, y, width: w, depth } = platform;
    const plate = context.createLinearGradient(x, y, x, y + depth);
    plate.addColorStop(0, platform.moving ? "#78728a" : "#627373");
    plate.addColorStop(0.17, currentLevelId === "02" ? "#3d3a50" : "#354649");
    plate.addColorStop(1, currentLevelId === "02" ? "#1c202c" : "#172226");

    context.fillStyle = plate;
    context.fillRect(x, y, w, depth);
    context.fillStyle = platform.moving ? "#d28cff" : index === 1 ? "#83e6cf" : "#c6a363";
    context.globalAlpha = platform.moving || index === 1 ? 0.8 : 0.55;
    context.fillRect(x, y, w, 2);
    context.globalAlpha = 1;

    context.strokeStyle = "rgba(190, 207, 190, 0.26)";
    context.lineWidth = 1;
    for (let mark = x + 12; mark < x + w - 5; mark += 24) {
      context.beginPath();
      context.moveTo(mark, y + depth * 0.35);
      context.lineTo(mark + 7, y + depth * 0.35);
      context.stroke();
    }

    context.fillStyle = currentLevelId === "02" ? "#151722" : "#10181b";
    context.fillRect(x + 6, y + depth, Math.max(2, w - 12), height * 0.07);

    if (platform.moving) {
      context.fillStyle = "rgba(205, 132, 255, 0.28)";
      context.fillRect(x + 3, y + depth + height * 0.07, Math.max(2, w - 6), 3);
      context.fillStyle = "rgba(231, 206, 255, 0.66)";
      context.fillRect(x + 6, y + depth * 0.33, Math.max(2, w - 12), 1);
    }

    context.fillStyle = platform.moving
      ? "rgba(220, 163, 255, 0.82)"
      : index === 1 ? "rgba(136, 240, 208, 0.7)" : "rgba(183, 199, 186, 0.48)";
    context.font = "8px 'IBM Plex Mono', monospace";
    context.fillText(`${platform.moving ? "LIFT" : "STEP"} ${String(index + 1).padStart(2, "0")}`, x + 3, y - 9);
  });
}

function getLedges() {
  const platforms = getLevelConfig().platforms;
  return platforms.map((platform, index) => {
    const moving = movingPlatforms.find((item) => item.ledge === index);
    return {
      id: `ledge-${index}`,
      x: moving ? moving.x : game.width * platform.x,
      y: moving ? moving.y : game.height * platform.y,
      width: game.width * platform.width,
      depth: Math.max(12, game.height * 0.025),
      moving: Boolean(moving),
    };
  });
}

function drawTutorialMarkers(width, height) {
  const floorY = height * getLevelConfig().floorY;
  const safeStartX = width * 0.035;
  const safeStartWidth = width * (currentLevelId === "02" ? 0.1 : 0.15);

  context.save();
  context.fillStyle = currentLevelId === "02" ? "rgba(190, 137, 255, 0.8)" : "rgba(118, 230, 190, 0.8)";
  context.fillRect(safeStartX, floorY + 5, safeStartWidth, 2);
  context.fillStyle = currentLevelId === "02" ? "rgba(217, 180, 255, 0.82)" : "rgba(133, 240, 204, 0.82)";
  context.font = "8px 'IBM Plex Mono', monospace";
  context.fillText(
    currentLevelId === "02" ? "PRESSURE BAY  /  START" : "SAFE ENTRY  /  START",
    safeStartX,
    floorY - 11,
  );

  context.strokeStyle = "rgba(239, 177, 91, 0.65)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(width * 0.39, floorY + 6);
  context.lineTo(width * 0.42, floorY + 6);
  context.moveTo(width * 0.62, floorY + 6);
  context.lineTo(width * 0.66, floorY + 6);
  context.stroke();

  const wallInset = Math.max(9, width * 0.018);
  context.fillStyle = "#253438";
  context.fillRect(0, height * 0.1, wallInset, floorY - height * 0.1);
  context.fillRect(width - wallInset, height * 0.1, wallInset, floorY - height * 0.1);
  context.fillStyle = "rgba(159, 186, 174, 0.42)";
  context.fillRect(wallInset, height * 0.1, 2, floorY - height * 0.1);
  context.fillRect(width - wallInset - 2, height * 0.1, 2, floorY - height * 0.1);
  context.restore();
}

function drawFloor(width, height) {
  const floorY = height * getLevelConfig().floorY;
  const floor = context.createLinearGradient(0, floorY, 0, height);
  floor.addColorStop(0, "#374448");
  floor.addColorStop(0.08, "#202d31");
  floor.addColorStop(1, "#0b1115");
  context.fillStyle = floor;
  context.fillRect(0, floorY, width, height - floorY);

  context.fillStyle = "rgba(220, 170, 86, 0.68)";
  context.fillRect(0, floorY, width, 2);
  context.save();
  context.globalAlpha = 0.34;
  context.fillStyle = "#d5a24f";
  for (let x = -24; x < width; x += 68) {
    context.beginPath();
    context.moveTo(x, height);
    context.lineTo(x + 26, height);
    context.lineTo(x + 48, floorY + 2);
    context.lineTo(x + 22, floorY + 2);
    context.closePath();
    context.fill();
  }
  context.restore();

  context.strokeStyle = "rgba(143, 175, 164, 0.17)";
  context.lineWidth = 1;
  for (let x = 0; x < width; x += 84) {
    context.beginPath();
    context.moveTo(x, floorY + 13);
    context.lineTo(x + 44, height);
    context.stroke();
  }
}

function drawForeground(width, height) {
  const beamY = height * 0.085;
  context.fillStyle = "#10191d";
  context.fillRect(0, 0, width, beamY);
  context.fillStyle = "#435257";
  context.fillRect(0, beamY, width, 3);
  context.fillStyle = "rgba(136, 240, 208, 0.6)";
  context.fillRect(width * 0.04, beamY + 3, width * 0.09, 1);

  const lampX = currentLevelId === "02"
    ? [0.08, 0.27, 0.46, 0.65, 0.84, 0.95]
    : [0.12, 0.49, 0.89];
  lampX.forEach((position, index) => {
    const x = width * position;
    const pulse = (Math.sin(game.elapsed * (currentLevelId === "02" ? 5 : 3) + index * 2) + 1) / 2;
    const color = currentLevelId === "02" && index % 2 === 1
      ? "216, 113, 255"
      : index === 1 ? "255, 169, 79" : "111, 240, 202";
    context.fillStyle = `rgba(${color}, ${0.48 + pulse * 0.42})`;
    context.shadowColor = `rgb(${color})`;
    context.shadowBlur = 12 + pulse * 8;
    context.fillRect(x, beamY + 8, 7, 3);
    context.shadowBlur = 0;
  });
}

function update(deltaTime) {
  if (game.playing || pauseScreen.hidden) game.elapsed += deltaTime;
  if (!game.playing) return;

  updateMovingPlatforms(deltaTime);
  carryPlayerOnMovingPlatform();
  game.screenFlash = Math.max(0, game.screenFlash - deltaTime);
  game.damageFlash = Math.max(0, game.damageFlash - deltaTime);
  game.shakeTime = Math.max(0, game.shakeTime - deltaTime);
  player.hitCooldown = Math.max(0, player.hitCooldown - deltaTime);
  updateVoltageHazards(deltaTime);
  updateRhythm(deltaTime);
  const movingLeft = pressedKeys.has("ArrowLeft") || pressedKeys.has("a");
  const movingRight = pressedKeys.has("ArrowRight") || pressedKeys.has("d");
  const direction = Number(movingRight) - Number(movingLeft);
  const speed = 235 * game.scale;
  const steering = Math.min(1, deltaTime * 14);
  player.velocityX += (direction * speed - player.velocityX) * steering;
  if (!direction && Math.abs(player.velocityX) < 2) player.velocityX = 0;

  const previousX = player.x;
  player.x += player.velocityX * deltaTime;
  player.x = Math.max(0, Math.min(game.width - player.width, player.x));
  resolveHorizontalCollision(previousX);

  const previousY = player.y;
  const previousBottom = player.y + player.height;
  player.velocityY += 1500 * game.scale * deltaTime;
  player.y += player.velocityY * deltaTime;
  player.grounded = false;
  resolveVerticalCollision(previousY, previousBottom);
  checkVoltageHazardCollision();
  if (!game.playing) return;
  recordShadowHistory(deltaTime);
  checkShadowCollision();
  if (!game.playing) return;
  updateShadowStatus();
  updateSolenoids(deltaTime);
  updateNearbySolenoid();
  updateTutorial();
  updateParticles(deltaTime);
  const door = getExitGeometry();
  if (
    exitDoor.openProgress >= 0.98 &&
    player.x + player.width / 2 >= door.x + door.width * 0.55
  ) {
    completeLevel();
  }
}

function render() {
  context.save();
  if (game.shakeTime > 0) {
    const shake = (game.shakeTime / 0.18) * 2.2;
    context.translate(Math.sin(game.elapsed * 86) * shake, Math.cos(game.elapsed * 69) * shake * 0.4);
  }
  drawBackground();
  drawParticles();
  if (game.screenFlash > 0) {
    context.fillStyle = `rgba(119, 239, 209, ${(game.screenFlash / 0.2) * 0.045})`;
    context.fillRect(0, 0, game.width, game.height);
  }
  if (game.damageFlash > 0) {
    context.fillStyle = `rgba(255, 75, 96, ${(game.damageFlash / 0.42) * 0.12})`;
    context.fillRect(0, 0, game.width, game.height);
  }
  context.restore();
}

function spawnSolenoidSparks(solenoid) {
  const unit = getSolenoidGeometry(solenoid);
  const count = 14 + Math.min(activationSequence.combo, 5) * 2;
  const colors = ["#9effe1", "#9aeaff", "#ffd080"];
  for (let index = 0; index < count && particles.length < maxParticles; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 42 + Math.random() * 110;
    const lifetime = 0.26 + Math.random() * 0.42;
    particles.push({
      x: unit.centerX + (Math.random() - 0.5) * unit.width * 0.45,
      y: unit.centerY + (Math.random() - 0.5) * unit.height * 0.35,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: lifetime,
      lifetime,
      length: 2 + Math.random() * 4,
      color: colors[index % colors.length],
    });
  }
  game.screenFlash = 0.2;
  game.shakeTime = 0.18;
}

function updateParticles(deltaTime) {
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.life -= deltaTime;
    if (particle.life <= 0) {
      particles.splice(index, 1);
      continue;
    }
    particle.x += particle.velocityX * deltaTime;
    particle.y += particle.velocityY * deltaTime;
    particle.velocityY += 45 * deltaTime;
    particle.velocityX *= 0.985;
    particle.velocityY *= 0.985;
  }
}

function drawParticles() {
  context.save();
  context.lineCap = "round";
  particles.forEach((particle) => {
    const opacity = particle.life / particle.lifetime;
    context.globalAlpha = opacity;
    context.strokeStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 6;
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(particle.x, particle.y);
    context.lineTo(
      particle.x - particle.velocityX * 0.016 * particle.length,
      particle.y - particle.velocityY * 0.016 * particle.length,
    );
    context.stroke();
  });
  context.restore();
}

function getPlatforms() {
  const ledges = getLedges().map((ledge) => ({
    id: ledge.id,
    x: ledge.x,
    y: ledge.y,
    width: ledge.width,
    height: ledge.depth + game.height * 0.07,
  }));
  ledges.push({
    id: "floor",
    x: 0,
    y: game.height * getLevelConfig().floorY,
    width: game.width,
    height: game.height * (1 - getLevelConfig().floorY),
  });
  return ledges;
}

function resolveHorizontalCollision(previousX) {
  const previousRight = previousX + player.width;
  const nextRight = player.x + player.width;

  getPlatforms().forEach((platform) => {
    const overlapsVertically =
      player.y + player.height > platform.y + 1 &&
      player.y < platform.y + platform.height;
    if (!overlapsVertically) return;

    if (player.velocityX > 0 && previousRight <= platform.x && nextRight > platform.x) {
      player.x = platform.x - player.width;
      player.velocityX = 0;
    } else if (
      player.velocityX < 0 &&
      previousX >= platform.x + platform.width &&
      player.x < platform.x + platform.width
    ) {
      player.x = platform.x + platform.width;
      player.velocityX = 0;
    }
  });

  if (exitDoor.openProgress < 0.98) {
    const door = getExitGeometry();
    const previousRightEdge = previousX + player.width;
    const currentRightEdge = player.x + player.width;
    const overlapsDoor =
      player.y + player.height > door.y &&
      player.y < door.y + door.height;
    if (
      overlapsDoor &&
      player.velocityX > 0 &&
      previousRightEdge <= door.x &&
      currentRightEdge > door.x
    ) {
      player.x = door.x - player.width;
      player.velocityX = 0;
    } else if (
      overlapsDoor &&
      player.velocityX < 0 &&
      previousX >= door.x + door.width &&
      player.x < door.x + door.width
    ) {
      player.x = door.x + door.width;
      player.velocityX = 0;
    }
  }
}

function resolveVerticalCollision(previousY, previousBottom) {
  const currentBottom = player.y + player.height;
  const collisionTolerance = 0.5;
  player.groundedPlatformId = null;
  getPlatforms().forEach((platform) => {
    const overlapsHorizontally =
      player.x + player.width > platform.x && player.x < platform.x + platform.width;
    if (!overlapsHorizontally) return;

    if (
      player.velocityY >= 0 &&
      previousBottom <= platform.y + collisionTolerance &&
      currentBottom >= platform.y
    ) {
      player.y = platform.y - player.height;
      player.velocityY = 0;
      player.grounded = true;
      player.groundedPlatformId = platform.id;
    } else if (
      player.velocityY < 0 &&
      previousY >= platform.y + platform.height &&
      player.y <= platform.y + platform.height
    ) {
      player.y = platform.y + platform.height;
      player.velocityY = 0;
    }
  });
}

function updateRhythm(deltaTime) {
  activationSequence.elapsed = (activationSequence.elapsed + deltaTime) % activationSequence.period;
  const progress = activationSequence.elapsed / activationSequence.period;
  timingMarker.style.left = `${progress * 100}%`;

  if (activationSequence.feedbackTime > 0) {
    activationSequence.feedbackTime -= deltaTime;
    if (activationSequence.feedbackTime <= 0) {
      sequenceFeedback.textContent = "";
      sequenceFeedback.classList.remove("is-error");
      timingMeter.classList.remove("is-hit", "is-miss");
    }
  }
}

function updateSequenceDisplay() {
  sequenceItems.forEach((item, index) => {
    const sequenceId = activationSequence.order[index];
    item.hidden = !sequenceId;
    if (!sequenceId) return;
    const isComplete = index < activationSequence.index;
    const isCurrent = index === activationSequence.index && activationSequence.index < activationSequence.order.length;
    item.dataset.sequenceId = sequenceId;
    item.querySelector("i").textContent = String(index + 1).padStart(2, "0");
    item.querySelector("b").textContent = sequenceId;
    item.classList.toggle("is-complete", isComplete);
    item.classList.toggle("is-current", isCurrent);
  });
  sequenceSeparators.forEach((separator, index) => {
    separator.hidden = index >= activationSequence.order.length - 1;
  });
  comboCount.textContent = `COMBO ×${activationSequence.combo}`;
  comboCount.classList.toggle("is-combo", activationSequence.combo > 1);
  updateHudProgress();
}

function setTutorialStep(step) {
  tutorialStep = step;
  const complete = step >= tutorialSteps.length;
  tutorialCount.textContent = complete ? "TRAINING COMPLETE" : `STEP ${String(step + 1).padStart(2, "0")} / ${String(tutorialSteps.length).padStart(2, "0")}`;
  tutorialTitle.textContent = complete ? "Training complete" : tutorialSteps[step].title;
  tutorialCopy.textContent = complete
    ? "The exit is open. Training complete."
    : tutorialSteps[step].copy;
  tutorialProgress.style.width = `${Math.min(100, (step / tutorialSteps.length) * 100)}%`;
}

function updateTutorial() {
  if (tutorialStep === 0 && player.x > game.width * 0.18) {
    setTutorialStep(1);
  } else if (tutorialStep === 4 && pinLocks[0].glow >= 0.72) {
    setTutorialStep(5);
  } else if (tutorialStep === 5 && activationSequence.index === activationSequence.order.length) {
    setTutorialStep(6);
  }
}

function completeLevel() {
  if (game.completed) return;

  playSoundEffect("complete");
  stopAmbientAudio();
  const elapsedSeconds = Math.floor((performance.now() - game.startedAt) / 1000);
  const score = Math.max(
    0,
    2500 + game.bestCombo * 250 - game.mistakes * 150 - elapsedSeconds * 8,
  );
  game.completed = true;
  game.playing = false;
  game.completedLevel = levelSelect.value;
  game.score = score;

  if (game.completedLevel === "01") {
    levelOneComplete = true;
    sessionStorage.setItem(levelOneStorageKey, "true");
    updateLevelAvailability();
  }

  performanceScore.textContent = score.toLocaleString("en-US");
  performanceRank.textContent = `RANK ${score >= 3000 ? "S" : score >= 2400 ? "A" : score >= 1700 ? "B" : "C"}`;
  completionKicker.textContent = `G1343 // FIELD REPORT // SECTOR ${game.completedLevel}`;
  continueLevelLabel.textContent = game.completedLevel === "01" ? "CONTINUE TO LEVEL 2" : "REPLAY LEVEL 2";
  completionMessage.textContent =
    game.completedLevel === "01"
      ? "All pin-locks released. The substation is back online."
      : "Sector secured. Your next operation is ready.";
  completionSaved.hidden = !levelOneComplete;
  completionScreen.hidden = false;
  gameHud.hidden = true;
  sequencePanel.hidden = true;
  tutorialGuide.hidden = true;
  interactionPrompt.hidden = true;
  setTutorialStep(7);
  continueLevelButton.focus();
}

function setSequenceFeedback(message, result) {
  sequenceFeedback.textContent = message;
  sequenceFeedback.classList.toggle("is-error", result === "miss");
  sequenceFeedback.classList.toggle("is-warning", result === "warning");
  timingMeter.classList.remove("is-hit", "is-miss");
  if (result === "hit") timingMeter.classList.add("is-hit");
  if (result === "miss") timingMeter.classList.add("is-miss");
  activationSequence.feedbackTime = 1.1;
}

function isOnBeat() {
  const progress = activationSequence.elapsed / activationSequence.period;
  return progress >= activationSequence.timingWindow[0] && progress <= activationSequence.timingWindow[1];
}

function updateSolenoids(deltaTime) {
  solenoids.forEach((solenoid) => {
    const targetExtension = solenoid.active ? 1 : 0;
    solenoid.extension += (targetExtension - solenoid.extension) * Math.min(1, deltaTime * 6);
  });

  pinLocks.forEach((pinLock) => {
    const solenoid = solenoids.find((item) => item.id === pinLock.solenoidId);
    if (solenoid.active && !pinLock.unlocked) {
      pinLock.unlocked = true;
      playSoundEffect("unlock");
    }
    const targetGlow = pinLock.unlocked ? 1 : 0;
    pinLock.glow += (targetGlow - pinLock.glow) * Math.min(1, deltaTime * 3);
  });

  updateHudProgress();
  if (exitDoor.openRequested) {
    exitDoor.openProgress = Math.min(1, exitDoor.openProgress + deltaTime * 0.8);
  }
}

function updateNearbySolenoid() {
  if (!game.playing) {
    nearbySolenoid = null;
    nearbyExit = false;
    interactionPrompt.hidden = true;
    return;
  }

  const playerCenterX = player.x + player.width / 2;
  const playerCenterY = player.y + player.height / 2;
  const interactionRange = 105 * game.scale;
  let closest = null;
  let closestIsExit = false;
  let closestDistance = interactionRange;

  solenoids.forEach((solenoid) => {
    if (solenoid.active) return;
    const unit = getSolenoidGeometry(solenoid);
    const distance = Math.hypot(unit.centerX - playerCenterX, unit.centerY - playerCenterY);
    if (distance < closestDistance) {
      closest = solenoid;
      closestDistance = distance;
    }
  });

  const allLocksUnlocked = pinLocks.every((pinLock) => pinLock.unlocked);
  if (
    exitDoor.openProgress < 0.98 &&
    !exitDoor.openRequested &&
    (!closest || allLocksUnlocked)
  ) {
    const door = getExitGeometry();
    const nearestDoorX = Math.max(door.x, Math.min(playerCenterX, door.x + door.width));
    const nearestDoorY = Math.max(door.y, Math.min(playerCenterY, door.y + door.height));
    const distance = Math.hypot(nearestDoorX - playerCenterX, nearestDoorY - playerCenterY);
    if (distance < closestDistance) {
      closest = null;
      closestIsExit = true;
      closestDistance = distance;
    }
  }

  nearbySolenoid = closest;
  nearbyExit = closestIsExit;
  interactionPrompt.hidden = !nearbySolenoid && !nearbyExit;
  interactionPrompt.classList.remove("is-aligned", "is-active", "is-locked", "is-unlocked");
  interactionPrompt.classList.toggle(
    "is-aligned",
    Boolean(nearbySolenoid && nearbySolenoid.alignment === nearbySolenoid.requiredAlignment),
  );
  interactionPrompt.classList.toggle("is-active", Boolean(nearbySolenoid && nearbySolenoid.active));

  if (nearbyExit) {
    const unlockedCount = pinLocks.filter((pinLock) => pinLock.unlocked).length;
    interactionPrompt.classList.toggle("is-locked", !allLocksUnlocked);
    interactionPrompt.classList.toggle("is-unlocked", allLocksUnlocked);
    interactionText.textContent = allLocksUnlocked
      ? "E  //  OPEN EXIT"
      : `EXIT SEALED  //  ${unlockedCount}/${pinLocks.length} PIN-LOCKS`;
    return;
  }

  if (!nearbySolenoid) return;
  if (nearbySolenoid.active) {
    interactionText.textContent = `E  //  RETRACT ${nearbySolenoid.id}`;
  } else if (nearbySolenoid.alignment === nearbySolenoid.requiredAlignment) {
    interactionText.textContent = `ALIGNED  //  E TO ACTIVATE ${nearbySolenoid.id}`;
  } else {
    interactionText.textContent = `E  //  ALIGN ${nearbySolenoid.id}  ${nearbySolenoid.alignment + 1}/4`;
  }
}

function interactWithSolenoid() {
  if (nearbyExit) {
    const allUnlocked = pinLocks.every((pinLock) => pinLock.unlocked);
    if (allUnlocked) {
      exitDoor.openRequested = true;
      setSequenceFeedback("EXIT RELEASED // DESCEND", "hit");
      updateNearbySolenoid();
    } else {
      setSequenceFeedback(`EXIT SEALED // RELEASE ${pinLocks.length - pinLocks.filter((pinLock) => pinLock.unlocked).length} MORE LOCKS`, "miss");
      activationSequence.combo = 0;
      updateSequenceDisplay();
      updateNearbySolenoid();
    }
    return;
  }

  if (!nearbySolenoid) return;

  if (nearbySolenoid.active) {
    setSequenceFeedback(`${nearbySolenoid.id} IS ALREADY ENERGIZED`, "info");
    return;
  } else if (nearbySolenoid.alignment !== nearbySolenoid.requiredAlignment) {
    nearbySolenoid.alignment = (nearbySolenoid.alignment + 1) % 4;
    if (nearbySolenoid.alignment === nearbySolenoid.requiredAlignment) {
      setSequenceFeedback(`${nearbySolenoid.id} ALIGNED // NOW HIT THE BEAT`, "info");
      if (nearbySolenoid.id === "MAG-01" && tutorialStep === 2) setTutorialStep(3);
    } else {
      setSequenceFeedback(`ALIGNMENT ${nearbySolenoid.alignment + 1}/4 // FOLLOW THE MARKER`, "info");
    }
    updateNearbySolenoid();
    return;
  }

  const expectedSolenoid = activationSequence.order[activationSequence.index];
  if (nearbySolenoid.id !== expectedSolenoid) {
    activationSequence.combo = 0;
    game.mistakes += 1;
    setSequenceFeedback(`OUT OF ORDER // ACTIVATE ${expectedSolenoid} NEXT`, "miss");
    updateSequenceDisplay();
    return;
  }

  if (!isOnBeat()) {
    activationSequence.combo = 0;
    game.mistakes += 1;
    setSequenceFeedback("MISSED THE BEAT // WAIT FOR THE GREEN WINDOW", "miss");
    updateSequenceDisplay();
    return;
  } else {
    nearbySolenoid.active = true;
    playSoundEffect("solenoid");
    playSoundEffect("plunger");
    activationSequence.index += 1;
    activationSequence.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, activationSequence.combo);
    spawnSolenoidSparks(nearbySolenoid);
    if (nearbySolenoid.id === "MAG-01" && tutorialStep === 3) setTutorialStep(4);
    setSequenceFeedback(
      activationSequence.index === activationSequence.order.length
        ? `SEQUENCE COMPLETE // ${nearbySolenoid.id} ENGAGED`
        : `ON BEAT // ${nearbySolenoid.id} ENGAGED`,
      "hit",
    );
    updateSequenceDisplay();
  }
  updateNearbySolenoid();
}

function drawEngineer() {
  const { x, y, width, height, velocityX } = player;
  const scale = game.scale;
  const moving = Math.abs(velocityX) > 12;
  const stride = moving ? Math.sin(game.elapsed * 13) * 3 * scale : 0;

  context.save();
  context.translate(x, y);
  if (player.hitCooldown > 0 && Math.floor(game.elapsed * 12) % 2 === 0) {
    context.globalAlpha = 0.42;
  }
  if (velocityX < -12) {
    context.translate(width, 0);
    context.scale(-1, 1);
  }

  context.fillStyle = "rgba(0, 0, 0, 0.48)";
  context.beginPath();
  context.ellipse(width * 0.52, height + 3 * scale, width * 0.62, 4 * scale, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#25363a";
  context.fillRect(width * 0.12, height * 0.36, width * 0.22, height * 0.37);
  context.fillStyle = "#87eed0";
  context.shadowColor = "#74e8c5";
  context.shadowBlur = 10 * scale;
  context.fillRect(width * 0.13, height * 0.43, width * 0.07, height * 0.19);
  context.shadowBlur = 0;

  context.fillStyle = "#25373a";
  context.fillRect(width * 0.35, height * 0.78, width * 0.24, height * 0.19 + stride);
  context.fillRect(width * 0.62, height * 0.78, width * 0.24, height * 0.19 - stride);
  context.fillStyle = "#b88b4d";
  context.fillRect(width * 0.29, height * 0.94 + stride, width * 0.32, height * 0.06);
  context.fillRect(width * 0.59, height * 0.94 - stride, width * 0.32, height * 0.06);

  context.fillStyle = "#c98745";
  context.fillRect(width * 0.31, height * 0.39, width * 0.42, height * 0.39);
  context.fillStyle = "#e7b45e";
  context.fillRect(width * 0.28, height * 0.46, width * 0.12, height * 0.24);
  context.fillRect(width * 0.7, height * 0.44, width * 0.12, height * 0.25);
  context.fillStyle = "#29383a";
  context.fillRect(width * 0.4, height * 0.47, width * 0.28, height * 0.29);
  context.fillStyle = "#a9f5dc";
  context.fillRect(width * 0.46, height * 0.5, width * 0.16, height * 0.11);
  context.fillStyle = "#f4d18b";
  context.fillRect(width * 0.47, height * 0.67, width * 0.14, height * 0.035);

  const helmet = context.createLinearGradient(0, height * 0.05, 0, height * 0.38);
  helmet.addColorStop(0, "#e5e9d8");
  helmet.addColorStop(1, "#929f91");
  context.fillStyle = helmet;
  context.beginPath();
  context.roundRect(width * 0.25, height * 0.08, width * 0.56, height * 0.3, 5 * scale);
  context.fill();
  context.fillStyle = "#17272b";
  context.fillRect(width * 0.29, height * 0.24, width * 0.49, height * 0.09);
  context.fillStyle = "#79f0d7";
  context.shadowColor = "#68e9d0";
  context.shadowBlur = 8 * scale;
  context.fillRect(width * 0.43, height * 0.265, width * 0.29, height * 0.035);
  context.shadowBlur = 0;
  context.fillStyle = "#e9ab52";
  context.fillRect(width * 0.36, height * 0.04, width * 0.28, height * 0.045);

  context.strokeStyle = "#c4d2c4";
  context.lineWidth = Math.max(1, 1.5 * scale);
  context.beginPath();
  context.moveTo(width * 0.77, height * 0.45);
  context.lineTo(width * 0.91, height * 0.52);
  context.lineTo(width * 0.85, height * 0.65);
  context.stroke();
  context.restore();
}

function startGame() {
  if (levelSelect.value === "02" && !levelOneComplete) {
    openLevelSelection();
    return;
  }
  loadLevel(levelSelect.value);
  levelSelectionScreen.hidden = true;
  pauseScreen.hidden = true;
  game.playing = true;
  if (initializeAudio()) startAmbientAudio();
  game.completed = false;
  health = maxHealth;
  setGameStatus("OPERATION LIVE", "active");
  game.startedAt = performance.now();
  game.mistakes = 0;
  game.bestCombo = 0;
  game.completedLevel = levelSelect.value;
  game.pausedAt = 0;
  completionScreen.hidden = true;
  gameOverScreen.hidden = true;
  pressedKeys.clear();
  solenoids.forEach((solenoid) => {
    solenoid.alignment = 0;
    solenoid.active = false;
    solenoid.extension = 0;
  });
  pinLocks.forEach((pinLock) => {
    pinLock.unlocked = false;
    pinLock.glow = 0;
  });
  exitDoor.openRequested = false;
  exitDoor.openProgress = 0;
  particles.length = 0;
  game.screenFlash = 0;
  game.damageFlash = 0;
  game.shakeTime = 0;
  activationSequence.index = 0;
  activationSequence.elapsed = 0;
  activationSequence.combo = 0;
  activationSequence.feedbackTime = 0;
  sequenceFeedback.textContent = "";
  sequenceFeedback.classList.remove("is-error");
  timingMeter.classList.remove("is-hit", "is-miss");
  sequencePanel.hidden = false;
  tutorialGuide.hidden = currentLevelId !== "01";
  setTutorialStep(levelSelect.value === "01" ? 0 : tutorialSteps.length);
  updateSequenceDisplay();
  updateHealthDisplay();
  player.x = game.width * 0.075;
  player.y = game.height * getLevelConfig().floorY - player.height;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = true;
  player.groundedPlatformId = "floor";
  player.hitCooldown = 0;
  if (currentLevelId === "02") {
    shadowHistory.push({ x: player.x, y: player.y, time: game.elapsed });
  }
  activeSector.textContent = `SECTOR ${levelSelect.value} / ${levelSelect.options[levelSelect.selectedIndex].text.split("/").pop().trim()}`;
  launchMessage.textContent = "";
  titleScreen.classList.add("is-playing");
  gameHud.hidden = false;
  updateShadowStatus();
  updateNearbySolenoid();
}

function exitGame() {
  game.playing = false;
  game.pausedAt = 0;
  stopAmbientAudio();
  game.completed = false;
  pressedKeys.clear();
  interactionPrompt.hidden = true;
  sequencePanel.hidden = true;
  nearbySolenoid = null;
  nearbyExit = false;
  gameHud.hidden = true;
  tutorialGuide.hidden = true;
  completionScreen.hidden = true;
  gameOverScreen.hidden = true;
  levelSelectionScreen.hidden = true;
  pauseScreen.hidden = true;
  manual.hidden = true;
  titleScreen.classList.remove("is-playing");
  playButton.focus();
}

function updateLevelAvailability() {
  const levelTwoUnlocked = levelOneComplete;
  levelTwoCard.disabled = !levelTwoUnlocked;
  levelTwoCard.classList.toggle("sector-card--locked", !levelTwoUnlocked);
  levelTwoCard.querySelector(".sector-card__index i").textContent =
    levelTwoUnlocked ? "UNLOCKED" : "LOCKED";
  levelTwoAccess.textContent = levelTwoUnlocked
    ? "DEPLOY  ↗"
    : "COMPLETE SECTOR 01 TO UNLOCK";
}

function openLevelSelection() {
  updateLevelAvailability();
  levelSelectionScreen.hidden = false;
  levelOneCard.focus();
}

function closeLevelSelection() {
  levelSelectionScreen.hidden = true;
  playButton.focus();
}

function startSelectedLevel(levelId) {
  if (levelId === "02" && !levelOneComplete) {
    updateLevelAvailability();
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(levelConfigs, levelId)) {
    throw new RangeError(`Unknown level: ${levelId}`);
  }
  levelSelect.value = levelId;
  startGame();
}

function pauseGame() {
  if (!game.playing) return;
  game.playing = false;
  game.pausedAt = performance.now();
  pressedKeys.clear();
  stopAmbientAudio();
  pauseScreen.hidden = false;
  resumeGameButton.focus();
}

function resumeGame() {
  if (pauseScreen.hidden) return;
  if (game.pausedAt) {
    game.startedAt += performance.now() - game.pausedAt;
    game.pausedAt = 0;
  }
  pauseScreen.hidden = true;
  game.playing = true;
  if (initializeAudio()) startAmbientAudio();
}

function continueToLevelTwo() {
  if (game.completedLevel === "02") {
    restartLevel();
    return;
  }
  startSelectedLevel("02");
}

function restartLevel() {
  levelSelect.value = currentLevelId;
  startGame();
}

function handleKeyDown(event) {
  if (event.code === "KeyR" && !event.repeat && (game.playing || !gameOverScreen.hidden)) {
    event.preventDefault();
    restartLevel();
    return;
  }
  if (event.code === "KeyP" && !event.repeat) {
    if (pauseScreen.hidden && game.playing) pauseGame();
    else if (!pauseScreen.hidden) resumeGame();
    event.preventDefault();
    return;
  }
  if (game.playing && ["ArrowLeft", "ArrowRight", "Space", "KeyE"].includes(event.code)) {
    event.preventDefault();
  }
  if (!game.playing) return;

  pressedKeys.add(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  if (event.code === "KeyE" && !event.repeat) interactWithSolenoid();
  if (event.code === "Space" && player.grounded && !event.repeat) {
    player.velocityY = -590 * game.scale;
    player.grounded = false;
    playSoundEffect("jump");
    if (tutorialStep === 1) setTutorialStep(2);
  }
}

function handleKeyUp(event) {
  pressedKeys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
}

function frame(timestamp) {
  const deltaTime = game.lastFrame
    ? Math.min((timestamp - game.lastFrame) / 1000, 0.05)
    : 0;
  game.lastFrame = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(frame);
}

function openManual() {
  manual.hidden = false;
  manualCloseButton.focus();
}

function closeManual() {
  manual.hidden = true;
  manualButton.focus();
}

manualButton.addEventListener("click", openManual);
audioToggleButtons.forEach((button) => button.addEventListener("click", toggleAudio));
brandHomeLink.addEventListener("click", (event) => {
  event.preventDefault();
  if (!manual.hidden) {
    closeManual();
  } else if (!levelSelectionScreen.hidden) {
    closeLevelSelection();
  } else if (game.playing || !gameHud.hidden || !pauseScreen.hidden ||
    !completionScreen.hidden || !gameOverScreen.hidden) {
    exitGame();
  }
});
manualCloseButton.addEventListener("click", closeManual);
manualAckButton.addEventListener("click", closeManual);
playButton.addEventListener("click", openLevelSelection);
levelOneCard.addEventListener("click", () => startSelectedLevel("01"));
levelTwoCard.addEventListener("click", () => startSelectedLevel("02"));
levelSelectBackButton.addEventListener("click", closeLevelSelection);
pauseGameButton.addEventListener("click", pauseGame);
resumeGameButton.addEventListener("click", resumeGame);
pauseRestartButton.addEventListener("click", restartLevel);
pauseMainMenuButton.addEventListener("click", exitGame);

manual.addEventListener("click", (event) => {
  if (event.target === manual) closeManual();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!manual.hidden) {
    closeManual();
  } else if (!levelSelectionScreen.hidden) {
    closeLevelSelection();
  } else if (!pauseScreen.hidden) {
    resumeGame();
  } else if (game.playing) {
    pauseGame();
    event.preventDefault();
  }
});

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => pressedKeys.clear());
continueLevelButton.addEventListener("click", continueToLevelTwo);
restartButton.addEventListener("click", restartLevel);
gameOverRestartButton.addEventListener("click", restartLevel);
updateAudioToggle();
updateLevelAvailability();
window.addEventListener("resize", resizeCanvas);
loadLevel("01");
resizeCanvas();
window.requestAnimationFrame(frame);
