const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// We'll control the drawing resolution separate from CSS size
function resizeCanvas() {
  // Match the internal drawing buffer to the CSS size for crisp rendering
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * window.devicePixelRatio);
  canvas.height = Math.floor(rect.height * window.devicePixelRatio);
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Road is centered horizontally in the canvas
const road = new Road(canvas.width / 2 / window.devicePixelRatio, 300, 3);

// Training settings (defaults; can be adjusted via UI)
let NUM_CARS = 200;
let MUTATION_AMOUNT = 0.2; // 0..1 (higher mutates more)
let SENSOR_COUNT = 7;      // number of sensor rays for next generations
let SENSOR_LENGTH = 170;   // pixels, next generations
let SENSOR_FOV_DEG = 100;  // degrees, next generations

function generateCars(n) {
  const cars = [];
  for (let i = 0; i < n; i++) {
    const fovRad = (SENSOR_FOV_DEG * Math.PI) / 180;
    cars.push(new Car(road.getLaneCenter(1), 100, 30, 50, "AI", "#6a4c93", SENSOR_COUNT, SENSOR_LENGTH, fovRad));
  }
  return cars;
}

let cars = generateCars(NUM_CARS);

// If we have a saved best brain, load it and copy/mutate to others
if (localStorage.getItem("bestBrain")) {
  const bestBrain = JSON.parse(localStorage.getItem("bestBrain"));
  cars[0].brain = bestBrain;
  for (let i = 1; i < cars.length; i++) {
    cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
    NeuralNetwork.mutate(cars[i].brain, MUTATION_AMOUNT);
  }
}

// Simple traffic: dummy cars that drive straight
const traffic = [
  new DummyCar(road.getLaneCenter(0), -100, 30, 50, 2.0),
  new DummyCar(road.getLaneCenter(2), -300, 30, 50, 2.2),
  new DummyCar(road.getLaneCenter(1), -600, 30, 50, 2.5),
];

// UI refs
const elMut = document.getElementById("slider-mutation");
const elPop = document.getElementById("slider-population");
const elSens = document.getElementById("slider-sensors");
const elAutoSave = document.getElementById("checkbox-autosave");
const valMut = document.getElementById("val-mutation");
const valPop = document.getElementById("val-pop");
const valSens = document.getElementById("val-sensors");
const elRayLen = document.getElementById("slider-raylen");
const elFov = document.getElementById("slider-fov");
const valRayLen = document.getElementById("val-raylen");
const valFov = document.getElementById("val-fov");

// Initialize values display
valMut.textContent = MUTATION_AMOUNT.toFixed(2);
valPop.textContent = String(NUM_CARS);
valSens.textContent = String(SENSOR_COUNT);
valRayLen.textContent = String(SENSOR_LENGTH);
valFov.textContent = String(SENSOR_FOV_DEG);

// Slider events
elMut.addEventListener("input", () => {
  MUTATION_AMOUNT = parseFloat(elMut.value);
  valMut.textContent = MUTATION_AMOUNT.toFixed(2);
});
elPop.addEventListener("input", () => {
  NUM_CARS = parseInt(elPop.value, 10);
  valPop.textContent = String(NUM_CARS);
});
elSens.addEventListener("input", () => {
  SENSOR_COUNT = parseInt(elSens.value, 10);
  valSens.textContent = String(SENSOR_COUNT);
});
elRayLen.addEventListener("input", () => {
  SENSOR_LENGTH = parseInt(elRayLen.value, 10);
  valRayLen.textContent = String(SENSOR_LENGTH);
});
elFov.addEventListener("input", () => {
  SENSOR_FOV_DEG = parseInt(elFov.value, 10);
  valFov.textContent = String(SENSOR_FOV_DEG);
});

// UI actions
document.getElementById("btn-save").onclick = () => {
  localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
};

document.getElementById("btn-discard").onclick = () => {
  localStorage.removeItem("bestBrain");
};

document.getElementById("btn-regenerate-saved").onclick = () => {
  // Use saved brain (if available) to seed a new generation
  cars = generateCars(NUM_CARS);
  if (localStorage.getItem("bestBrain")) {
    const best = JSON.parse(localStorage.getItem("bestBrain"));
    cars[0].brain = best;
    for (let i = 1; i < cars.length; i++) {
      cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
      NeuralNetwork.mutate(cars[i].brain, MUTATION_AMOUNT);
    }
  }
  bestCar = cars[0];
};

document.getElementById("btn-randomize").onclick = () => {
  // Fresh population, fully random
  localStorage.removeItem("bestBrain");
  cars = generateCars(NUM_CARS);
  bestCar = cars[0];
};

let bestCar = cars[0];
let bestRecordY = Infinity; // for auto-save

function animate() {
  // Update the simulation
  for (const t of traffic) t.update(road.borders);
  for (const c of cars) c.update(road.borders, traffic);

  // Find the car that is furthest ahead (smallest y)
  bestCar = cars.reduce((best, c) => (c.y < best.y ? c : best), bestCar);

  // Auto-save best-so-far
  if (elAutoSave && elAutoSave.checked) {
    if (bestCar.y < bestRecordY && bestCar.brain) {
      bestRecordY = bestCar.y;
      localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
    }
  }

  // Prepare drawing sizes (in CSS pixels)
  const cssWidth = canvas.width / window.devicePixelRatio;
  const cssHeight = canvas.height / window.devicePixelRatio;

  // Clear screen
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  // Camera: follow the best car
  ctx.save();
  ctx.translate(0, -bestCar.y + cssHeight * 0.7);

  // Draw world
  road.draw(ctx);
  for (const t of traffic) t.draw(ctx);

  // Draw all cars with low opacity
  ctx.globalAlpha = 0.2;
  for (const c of cars) c.draw(ctx);
  ctx.globalAlpha = 1.0;

  // Highlight best car (draw sensors for this one)
  bestCar.draw(ctx);

  ctx.restore();

  requestAnimationFrame(animate);
}

animate();
