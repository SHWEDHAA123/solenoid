"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

const game = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  elapsed: 0,
  lastFrame: 0,
};

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  game.width = bounds.width;
  game.height = bounds.height;
  game.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(game.width * game.pixelRatio);
  canvas.height = Math.round(game.height * game.pixelRatio);
  context.setTransform(game.pixelRatio, 0, 0, game.pixelRatio, 0, 0);
}

function drawBackground() {
  const { width, height, elapsed } = game;
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#101c22");
  gradient.addColorStop(0.65, "#10191d");
  gradient.addColorStop(1, "#080d11");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  drawGrid(width, height);
  drawSubstation(width, height, elapsed);
  drawFloor(width, height);
}

function drawGrid(width, height) {
  context.save();
  context.strokeStyle = "rgba(110, 169, 164, 0.07)";
  context.lineWidth = 1;
  const spacing = 48;

  for (let x = 0; x <= width; x += spacing) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let y = 0; y <= height; y += spacing) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.restore();
}

function drawSubstation(width, height, elapsed) {
  const horizon = height * 0.68;
  const unit = Math.max(1, Math.min(width, height) / 700);
  const structures = [
    { x: 0.15, w: 0.1, h: 0.22 },
    { x: 0.31, w: 0.14, h: 0.34 },
    { x: 0.56, w: 0.12, h: 0.27 },
    { x: 0.77, w: 0.17, h: 0.39 },
  ];

  context.save();
  context.lineWidth = Math.max(1, unit * 1.5);

  structures.forEach((structure, index) => {
    const x = width * structure.x;
    const w = width * structure.w;
    const h = height * structure.h;
    const y = horizon - h;

    context.fillStyle = index % 2 === 0 ? "#17252a" : "#1a292d";
    context.fillRect(x, y, w, h);
    context.strokeStyle = "#38504f";
    context.strokeRect(x, y, w, h);

    context.strokeStyle = "rgba(119, 170, 162, 0.6)";
    context.beginPath();
    context.moveTo(x + w * 0.2, y + h * 0.28);
    context.lineTo(x + w * 0.8, y + h * 0.28);
    context.moveTo(x + w * 0.2, y + h * 0.62);
    context.lineTo(x + w * 0.8, y + h * 0.62);
    context.stroke();

    const pulse = (Math.sin(elapsed * 2 + index) + 1) / 2;
    context.fillStyle = `rgba(255, 190, 83, ${0.45 + pulse * 0.45})`;
    context.fillRect(x + w * 0.43, y + h * 0.12, Math.max(3, unit * 5), Math.max(3, unit * 5));
  });

  context.strokeStyle = "#536b66";
  context.lineWidth = Math.max(2, unit * 2);
  context.beginPath();
  context.moveTo(width * 0.08, horizon - height * 0.36);
  context.lineTo(width * 0.92, horizon - height * 0.36);
  context.moveTo(width * 0.1, horizon - height * 0.18);
  context.lineTo(width * 0.91, horizon - height * 0.18);
  context.stroke();
  context.restore();
}

function drawFloor(width, height) {
  const floorY = height * 0.78;
  const floor = context.createLinearGradient(0, floorY, 0, height);
  floor.addColorStop(0, "#253337");
  floor.addColorStop(0.12, "#182326");
  floor.addColorStop(1, "#0b1114");

  context.fillStyle = floor;
  context.fillRect(0, floorY, width, height - floorY);
  context.fillStyle = "#d6a64f";
  context.fillRect(0, floorY, width, 2);

  context.save();
  context.globalAlpha = 0.28;
  context.fillStyle = "#d6a64f";
  const stripeWidth = 28;
  const stripeGap = 54;
  for (let x = -stripeWidth; x < width; x += stripeGap) {
    context.beginPath();
    context.moveTo(x, height);
    context.lineTo(x + stripeWidth, height);
    context.lineTo(x + stripeWidth + 18, floorY + 2);
    context.lineTo(x + 18, floorY + 2);
    context.closePath();
    context.fill();
  }
  context.restore();
}

function update(deltaTime) {
  game.elapsed += deltaTime;
}

function render() {
  drawBackground();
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

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(frame);
