const canvas = document.getElementById("life-canvas");
const context = canvas.getContext("2d");

const generationEl = document.getElementById("generation");
const aliveCountEl = document.getElementById("alive-count");
const statusLabelEl = document.getElementById("status-label");
const populationDeltaEl = document.getElementById("population-delta");
const boardHintEl = document.getElementById("board-hint");

const presetSelect = document.getElementById("preset-select");
const loadPresetButton = document.getElementById("load-preset");
const toggleRunButton = document.getElementById("toggle-run");
const stepButton = document.getElementById("step-once");
const randomizeButton = document.getElementById("randomize");
const clearButton = document.getElementById("clear-board");

const speedRange = document.getElementById("speed-range");
const densityRange = document.getElementById("density-range");
const cellRange = document.getElementById("cell-range");
const wrapToggle = document.getElementById("wrap-toggle");
const gridToggle = document.getElementById("grid-toggle");

const speedValue = document.getElementById("speed-value");
const densityValue = document.getElementById("density-value");
const cellValue = document.getElementById("cell-value");

const PATTERNS = {
  glider: [
    [1, 0],
    [2, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  pulsar: [
    [2, 0], [3, 0], [4, 0], [8, 0], [9, 0], [10, 0],
    [0, 2], [5, 2], [7, 2], [12, 2],
    [0, 3], [5, 3], [7, 3], [12, 3],
    [0, 4], [5, 4], [7, 4], [12, 4],
    [2, 5], [3, 5], [4, 5], [8, 5], [9, 5], [10, 5],
    [2, 7], [3, 7], [4, 7], [8, 7], [9, 7], [10, 7],
    [0, 8], [5, 8], [7, 8], [12, 8],
    [0, 9], [5, 9], [7, 9], [12, 9],
    [0, 10], [5, 10], [7, 10], [12, 10],
    [2, 12], [3, 12], [4, 12], [8, 12], [9, 12], [10, 12],
  ],
  "gosper-gun": [
    [24, 0],
    [22, 1], [24, 1],
    [12, 2], [13, 2], [20, 2], [21, 2], [34, 2], [35, 2],
    [11, 3], [15, 3], [20, 3], [21, 3], [34, 3], [35, 3],
    [0, 4], [1, 4], [10, 4], [16, 4], [20, 4], [21, 4],
    [0, 5], [1, 5], [10, 5], [14, 5], [16, 5], [17, 5], [22, 5], [24, 5],
    [10, 6], [16, 6], [24, 6],
    [11, 7], [15, 7],
    [12, 8], [13, 8],
  ],
  lwss: [
    [1, 0], [2, 0], [3, 0], [4, 0],
    [0, 1], [4, 1],
    [4, 2],
    [0, 3], [3, 3],
  ],
};

const state = {
  columns: 80,
  rows: 50,
  cellSize: Number(cellRange.value),
  speed: Number(speedRange.value),
  density: Number(densityRange.value) / 100,
  wrap: wrapToggle.checked,
  showGrid: gridToggle.checked,
  running: false,
  generation: 0,
  lastStepTime: 0,
  previousAliveCount: 0,
  drawValue: 1,
  isPainting: false,
  grid: [],
};

function createGrid(columns, rows, fillValue = 0) {
  return Array.from({ length: rows }, () => Array(columns).fill(fillValue));
}

function resizeBoard() {
  state.cellSize = Number(cellRange.value);
  state.columns = Math.max(20, Math.floor(canvas.width / state.cellSize));
  state.rows = Math.max(20, Math.floor(canvas.height / state.cellSize));
  state.grid = createGrid(state.columns, state.rows);
  state.generation = 0;
  state.previousAliveCount = 0;
  updateHud();
  draw();
}

function randomizeGrid() {
  const nextGrid = createGrid(state.columns, state.rows);

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      nextGrid[row][column] = Math.random() < state.density ? 1 : 0;
    }
  }

  state.grid = nextGrid;
  state.generation = 0;
  state.previousAliveCount = countAlive(state.grid);
  updateHud();
  draw();
}

function clearGrid() {
  state.grid = createGrid(state.columns, state.rows);
  state.generation = 0;
  state.previousAliveCount = 0;
  updateHud();
  draw();
}

function placePattern(name) {
  if (name === "random") {
    randomizeGrid();
    return;
  }

  const pattern = PATTERNS[name];
  if (!pattern) {
    return;
  }

  clearGrid();

  const patternWidth = Math.max(...pattern.map(([x]) => x)) + 1;
  const patternHeight = Math.max(...pattern.map(([, y]) => y)) + 1;
  const offsetX = Math.floor((state.columns - patternWidth) / 2);
  const offsetY = Math.floor((state.rows - patternHeight) / 2);

  for (const [x, y] of pattern) {
    const column = offsetX + x;
    const row = offsetY + y;
    if (row >= 0 && row < state.rows && column >= 0 && column < state.columns) {
      state.grid[row][column] = 1;
    }
  }

  state.previousAliveCount = countAlive(state.grid);
  updateHud();
  draw();
}

function countAlive(grid) {
  let alive = 0;
  for (const row of grid) {
    for (const cell of row) {
      alive += cell;
    }
  }
  return alive;
}

function countNeighbors(column, row) {
  let neighbors = 0;

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
      if (rowOffset === 0 && columnOffset === 0) {
        continue;
      }

      let nextColumn = column + columnOffset;
      let nextRow = row + rowOffset;

      if (state.wrap) {
        nextColumn = (nextColumn + state.columns) % state.columns;
        nextRow = (nextRow + state.rows) % state.rows;
      }

      if (
        nextColumn >= 0 &&
        nextColumn < state.columns &&
        nextRow >= 0 &&
        nextRow < state.rows
      ) {
        neighbors += state.grid[nextRow][nextColumn];
      }
    }
  }

  return neighbors;
}

function stepSimulation() {
  const nextGrid = createGrid(state.columns, state.rows);

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      const alive = state.grid[row][column] === 1;
      const neighbors = countNeighbors(column, row);

      if (alive && (neighbors === 2 || neighbors === 3)) {
        nextGrid[row][column] = 1;
      } else if (!alive && neighbors === 3) {
        nextGrid[row][column] = 1;
      }
    }
  }

  state.grid = nextGrid;
  state.generation += 1;
  updateHud();
  draw();
}

function updateHud() {
  const aliveCount = countAlive(state.grid);
  const delta = aliveCount - state.previousAliveCount;

  generationEl.textContent = String(state.generation);
  aliveCountEl.textContent = aliveCount.toLocaleString();
  statusLabelEl.textContent = state.running ? "Running" : "Paused";
  populationDeltaEl.textContent = `Population delta: ${delta >= 0 ? "+" : ""}${delta}`;
  boardHintEl.textContent = state.running
    ? "Click or drag to intervene mid-simulation. Shift-drag erases."
    : "Click or drag to place life. Shift-drag erases.";

  toggleRunButton.textContent = state.running ? "Pause" : "Start";
  state.previousAliveCount = aliveCount;
}

function drawGridLines() {
  if (!state.showGrid) {
    return;
  }

  context.strokeStyle = "rgba(255, 255, 255, 0.06)";
  context.lineWidth = 1;

  for (let column = 0; column <= state.columns; column += 1) {
    const x = column * state.cellSize + 0.5;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, state.rows * state.cellSize);
    context.stroke();
  }

  for (let row = 0; row <= state.rows; row += 1) {
    const y = row * state.cellSize + 0.5;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(state.columns * state.cellSize, y);
    context.stroke();
  }
}

function drawCells() {
  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      if (state.grid[row][column] === 0) {
        continue;
      }

      const x = column * state.cellSize;
      const y = row * state.cellSize;
      const inset = Math.max(1, Math.floor(state.cellSize * 0.08));

      context.fillStyle = "rgba(255, 222, 163, 0.22)";
      context.fillRect(x + inset, y + inset, state.cellSize - inset * 2, state.cellSize - inset * 2);

      context.fillStyle = "#64d4a4";
      context.fillRect(
        x + inset + 1,
        y + inset + 1,
        state.cellSize - (inset + 1) * 2,
        state.cellSize - (inset + 1) * 2
      );
    }
  }
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#15201b");
  gradient.addColorStop(1, "#101814");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawGridLines();
  drawCells();
}

function animationLoop(timestamp) {
  if (state.running) {
    const stepInterval = 1000 / state.speed;

    if (timestamp - state.lastStepTime >= stepInterval) {
      state.lastStepTime = timestamp;
      stepSimulation();
    }
  }

  window.requestAnimationFrame(animationLoop);
}

function pointerToCell(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

  return {
    column: Math.floor(x / state.cellSize),
    row: Math.floor(y / state.cellSize),
  };
}

function paintCell(event) {
  const { column, row } = pointerToCell(event);

  if (
    column < 0 ||
    column >= state.columns ||
    row < 0 ||
    row >= state.rows
  ) {
    return;
  }

  state.grid[row][column] = state.drawValue;
  updateHud();
  draw();
}

toggleRunButton.addEventListener("click", () => {
  state.running = !state.running;
  state.lastStepTime = performance.now();
  updateHud();
});

stepButton.addEventListener("click", () => {
  if (state.running) {
    state.running = false;
  }
  stepSimulation();
});

randomizeButton.addEventListener("click", randomizeGrid);
clearButton.addEventListener("click", clearGrid);
loadPresetButton.addEventListener("click", () => placePattern(presetSelect.value));

speedRange.addEventListener("input", (event) => {
  state.speed = Number(event.target.value);
  speedValue.textContent = String(state.speed);
});

densityRange.addEventListener("input", (event) => {
  state.density = Number(event.target.value) / 100;
  densityValue.textContent = event.target.value;
});

cellRange.addEventListener("input", (event) => {
  cellValue.textContent = event.target.value;
  resizeBoard();
});

wrapToggle.addEventListener("change", (event) => {
  state.wrap = event.target.checked;
});

gridToggle.addEventListener("change", (event) => {
  state.showGrid = event.target.checked;
  draw();
});

canvas.addEventListener("pointerdown", (event) => {
  state.isPainting = true;
  state.drawValue = event.shiftKey ? 0 : 1;
  paintCell(event);
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.isPainting) {
    return;
  }

  state.drawValue = event.shiftKey ? 0 : 1;
  paintCell(event);
});

window.addEventListener("pointerup", () => {
  state.isPainting = false;
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    state.running = !state.running;
    state.lastStepTime = performance.now();
    updateHud();
  }

  if (event.key.toLowerCase() === "r") {
    randomizeGrid();
  }

  if (event.key.toLowerCase() === "c") {
    clearGrid();
  }
});

speedValue.textContent = String(state.speed);
densityValue.textContent = String(Number(densityRange.value));
cellValue.textContent = String(state.cellSize);

resizeBoard();
placePattern("gosper-gun");
window.requestAnimationFrame(animationLoop);
