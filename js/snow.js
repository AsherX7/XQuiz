/* Snowfall, snow piles and playable snowballs (drag, roll, throw). */
const canvas = document.getElementById("snow");
const pen = canvas.getContext("2d");
const COLUMN = 4;
const piles = new Map(); // element (or "floor") -> { key, heights }
let flakes = [], balls = [], sparks = [], surfaces = [];
let frameId = null, lastTime = 0, held = null, trail = [];
let snowOn = !reducedMotion;

const newFlake = (y = -10) => ({
  x: Math.random() * innerWidth, y,
  radius: 1 + Math.random() * 2,
  speed: 0.4 + Math.random() * 0.8,
  phase: Math.random() * 6
});

function resizeSnow() {
  const ratio = devicePixelRatio || 1;
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  flakes = Array.from({ length: Math.min(130, Math.round(innerWidth / 8)) },
    () => newFlake(Math.random() * innerHeight));
  piles.clear();
}

// A pile is reset whenever its box moves or changes size
function makeSurface(id, left, top, width, max, start = 0) {
  const key = [left, top, width].map(Math.round).join();
  if (piles.get(id)?.key !== key) {
    const heights = Array.from({ length: Math.ceil(width / COLUMN) },
      (_, i) => start && start + Math.sin(i / 9) * 4 + Math.random() * 2);
    piles.set(id, { key, heights });
  }
  return { left, top, width, max, heights: piles.get(id).heights };
}

function getSurfaces() {
  const boxes = [...document.querySelectorAll(".panel, .answer")]
    .filter((element) => element.offsetParent)
    .map((element) => {
      const box = element.getBoundingClientRect();
      const isPanel = element.classList.contains("panel");
      const start = isPanel ? 56 : 9; // the panel leaves room for the hat
      const end = isPanel ? 16 : 9;
      return makeSurface(element, box.left + start, box.top, box.width - start - end, isPanel ? 16 : 6);
    });
  return [...boxes, makeSurface("floor", 0, innerHeight, innerWidth, 30, 12)];
}

const columnAt = (surface, x) => {
  const column = Math.floor((x - surface.left) / COLUMN);
  return column >= 0 && column < surface.heights.length ? column : -1;
};

function addSnow(surface, x, amount, spread) {
  const centre = Math.floor((x - surface.left) / COLUMN);
  for (let offset = -spread; offset <= spread; offset++) {
    const i = centre + offset;
    if (i < 0 || i >= surface.heights.length) continue;
    const share = amount * (1 - Math.abs(offset) / (spread + 1));
    surface.heights[i] = Math.min(surface.max, surface.heights[i] + share);
  }
}

// A snowball touching a pile collects it and grows
function collect(ball) {
  surfaces.forEach((surface) => {
    const reach = Math.ceil(ball.radius / COLUMN / 2);
    const centre = Math.floor((ball.x - surface.left) / COLUMN);
    for (let i = centre - reach; i <= centre + reach; i++) {
      const height = surface.heights[i];
      if (!height || Math.abs(ball.y + ball.radius - (surface.top - height)) > 12) continue;
      const taken = Math.min(height, 0.8);
      surface.heights[i] -= taken;
      ball.radius = Math.min(34, Math.sqrt(ball.radius ** 2 + taken * 2.5));
    }
  });
}

function splat(ball, surface) {
  if (surface) addSnow(surface, ball.x, ball.radius / 2, 8);
  for (let i = 0; i < 28; i++) {
    sparks.push({ x: ball.x, y: ball.y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 6, life: 1 });
  }
  ball.gone = true;
}

function moveBall(ball, step) {
  if (ball === held) return;
  const bottom = ball.y + ball.radius;
  ball.vy += 0.5 * step;
  ball.x += ball.vx * step;
  ball.y += ball.vy * step;
  ball.spin += (ball.vx / ball.radius) * step;

  if (ball.x < ball.radius || ball.x > innerWidth - ball.radius) {
    if (Math.abs(ball.vx) > 9) return splat(ball);
    ball.x = Math.max(ball.radius, Math.min(innerWidth - ball.radius, ball.x));
    ball.vx *= -0.5;
  }

  for (const surface of surfaces) {
    const column = columnAt(surface, ball.x);
    if (column < 0 || ball.vy < 0) continue;
    const ground = surface.top - surface.heights[column];
    const isFloor = surface.top === innerHeight;
    if (ball.y + ball.radius < ground || (!isFloor && bottom > ground + 8)) continue;
    if (ball.vy > 13) return splat(ball, surface);
    ball.y = ground - ball.radius;
    ball.vy = 0;
    ball.vx *= 0.98;
    if (Math.abs(ball.vx) > 0.3) collect(ball);
    break;
  }
}

function drawBall({ x, y, radius, spin }) {
  const shade = pen.createRadialGradient(x - radius / 3, y - radius / 3, 1, x, y, radius);
  shade.addColorStop(0, "#fff");
  shade.addColorStop(1, "#C9D3E3");
  pen.fillStyle = shade;
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "rgba(140, 160, 195, 0.45)"; // flecks show the ball rolling
  [0, 2.3, 4.1].forEach((angle) => {
    pen.beginPath();
    pen.arc(x + Math.cos(spin + angle) * radius * 0.55, y + Math.sin(spin + angle) * radius * 0.55, radius * 0.1, 0, Math.PI * 2);
    pen.fill();
  });
}

function dot(x, y, radius) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}

function drawSnow(time) {
  const step = Math.min((time - lastTime) / 16.7, 3);
  lastTime = time;
  pen.clearRect(0, 0, innerWidth, innerHeight);
  pen.fillStyle = "rgba(255, 250, 240, 0.9)";
  surfaces = getSurfaces();

  flakes.forEach((flake, i) => {
    const previousY = flake.y;
    flake.y += flake.speed * step;
    flake.x += Math.sin(time / 1000 + flake.phase) * 0.3 * step;
    const landed = surfaces.some((surface) => {
      const column = columnAt(surface, flake.x);
      if (column < 0) return false;
      const ground = surface.top - surface.heights[column];
      if (previousY >= ground || flake.y < ground || Math.random() > 0.45) return false;
      addSnow(surface, flake.x, 1.8, 3);
      return true;
    });
    if (landed || flake.y > innerHeight) flakes[i] = newFlake();
    dot(flake.x, flake.y, flake.radius);
  });

  surfaces.forEach(({ left, width, top, heights }) => {
    pen.beginPath();
    pen.moveTo(left, top);
    heights.forEach((height, i) => pen.lineTo(Math.min(left + (i + 0.5) * COLUMN, left + width), top - height));
    pen.lineTo(left + width, top);
    pen.fill();
  });

  sparks.forEach((spark) => {
    spark.vy += 0.35 * step;
    spark.x += spark.vx * step;
    spark.y += spark.vy * step;
    spark.life -= 0.025 * step;
    dot(spark.x, spark.y, Math.max(0, spark.life * 3));
  });
  sparks = sparks.filter((spark) => spark.life > 0);

  balls.forEach((ball) => moveBall(ball, step));
  balls = balls.filter((ball) => !ball.gone);
  balls.forEach(drawBall);
  frameId = requestAnimationFrame(drawSnow);
}

// ---------- Playing with snow ----------
const ballAt = (x, y) => balls.find((ball) => Math.hypot(ball.x - x, ball.y - y) < ball.radius + 10);

function pileAt(x, y) {
  return surfaces.find((surface) => {
    const column = columnAt(surface, x);
    if (column < 0) return false;
    const height = surface.heights[column];
    return height > 1.5 && y > surface.top - height - 14 && y < surface.top + 4;
  });
}

const canGrab = (event, x, y) =>
  snowOn && !event.target.closest("button, label") && Boolean(ballAt(x, y) || pileAt(x, y));

addEventListener("pointerdown", (event) => {
  const { clientX: x, clientY: y } = event;
  if (!canGrab(event, x, y)) return;
  event.preventDefault();
  held = ballAt(x, y);
  if (!held) { // scoop a new snowball out of the pile
    const surface = pileAt(x, y);
    const column = columnAt(surface, x);
    for (let i = column - 4; i <= column + 4; i++) {
      if (surface.heights[i]) surface.heights[i] *= 0.3;
    }
    held = { x, y, vx: 0, vy: 0, radius: 11, spin: 0 };
    balls.push(held);
    if (balls.length > 8) balls.shift();
  }
  trail = [{ x, y, time: event.timeStamp }];
});

addEventListener("pointermove", (event) => {
  const { clientX: x, clientY: y } = event;
  if (!held) {
    document.body.style.cursor = canGrab(event, x, y) ? "grab" : "";
    return;
  }
  document.body.style.cursor = "grabbing";
  held.spin += (x - held.x) / held.radius;
  Object.assign(held, { x, y });
  collect(held);
  trail.push({ x, y, time: event.timeStamp });
  trail = trail.filter((point) => event.timeStamp - point.time < 100);
});

function release(event) {
  if (!held) return;
  const from = trail[0];
  const frames = Math.max((event.timeStamp - from.time) / 16.7, 1);
  held.vx = (event.clientX - from.x) / frames; // speed of the flick = throw
  held.vy = (event.clientY - from.y) / frames;
  held = null;
  document.body.style.cursor = "";
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

// Stops phones from scrolling while a finger is holding snow
addEventListener("touchstart", (event) => {
  const { clientX, clientY } = event.touches[0];
  if (canGrab(event, clientX, clientY)) event.preventDefault();
}, { passive: false });

function setSnow(on) {
  cancelAnimationFrame(frameId);
  pen.clearRect(0, 0, innerWidth, innerHeight);
  piles.clear();
  balls = []; sparks = []; surfaces = []; held = null;
  if (on) {
    lastTime = performance.now();
    frameId = requestAnimationFrame(drawSnow);
  }
  const button = document.getElementById("snow-toggle");
  button.textContent = `❄ Snow: ${on ? "On" : "Off"}`;
  button.setAttribute("aria-pressed", on);
}

document.getElementById("snow-toggle").onclick = () => setSnow(snowOn = !snowOn);
addEventListener("resize", resizeSnow);
resizeSnow();
setSnow(snowOn);
