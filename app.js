const canvas = document.getElementById("life-canvas");
const context = canvas.getContext("2d");
const backgroundCanvas = document.createElement("canvas");
const backgroundContext = backgroundCanvas.getContext("2d");

const generationEl = document.getElementById("generation");
const aliveCountEl = document.getElementById("alive-count");
const statusLabelEl = document.getElementById("status-label");
const populationDeltaEl = document.getElementById("population-delta");
const boardHintEl = document.getElementById("board-hint");

const ruleSelect = document.getElementById("rule-select");
const ruleNameEl = document.getElementById("rule-name");
const ruleCodeEl = document.getElementById("rule-code");
const ruleSummaryEl = document.getElementById("rule-summary");
const ruleDescriptionEl = document.getElementById("rule-description");
const ruleWarningEl = document.getElementById("rule-warning");
const invertGridButton = document.getElementById("invert-grid");

const presetSelect = document.getElementById("preset-select");
const loadPresetButton = document.getElementById("load-preset");
const randomMethuselahButton = document.getElementById("random-methuselah");
const toggleRunButton = document.getElementById("toggle-run");
const stepButton = document.getElementById("step-once");
const randomizeButton = document.getElementById("randomize");
const clearButton = document.getElementById("clear-board");

const speedRange = document.getElementById("speed-range");
const densityRange = document.getElementById("density-range");
const cellRange = document.getElementById("cell-range");
const wrapToggle = document.getElementById("wrap-toggle");
const gridToggle = document.getElementById("grid-toggle");
const preserveResizeToggle = document.getElementById("preserve-resize-toggle");

const speedValue = document.getElementById("speed-value");
const densityValue = document.getElementById("density-value");
const cellValue = document.getElementById("cell-value");

const NEIGHBOR_OFFSETS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

const METHUSELAH_PATTERNS = ["r-pentomino", "acorn", "diehard"];

const RULESET_DEFINITIONS = {
  conway: {
    label: "Conway's Life",
    code: "B3/S23",
    description: "Classic balance of still lifes, oscillators, and gliders.",
  },
  highlife: {
    label: "HighLife",
    code: "B36/S23",
    description: "Near-Life growth rule with the famous replicator and frequent glider traffic.",
  },
  drylife: {
    label: "DryLife",
    code: "B37/S23",
    description: "Drier than Conway but still very mobile, with more spaceships and controlled chaos.",
  },
  "pedestrian-life": {
    label: "Pedestrian Life",
    code: "B38/S23",
    description: "Encourages slower moving spaceships and easily observed drifting structures.",
  },
  "eight-life": {
    label: "EightLife",
    code: "B3/S238",
    description: "Extra survival at 8 neighbors makes denser ecosystems and new still-life families.",
  },
  "dynamic-life": {
    label: "Dynamic Life",
    code: "B356/S23",
    description: "Aggressive but still structured, with strong growth and intricate moving fronts.",
  },
  replicator: {
    label: "Replicator",
    code: "B1357/S1357",
    description: "Fredkin-style symmetry where many seeds self-copy in striking ways.",
  },
  "day-and-night": {
    label: "Day & Night",
    code: "B3678/S34678",
    description: "Life/death symmetric rule that stays visually rich even when the grid is inverted.",
  },
  "two-by-two": {
    label: "2x2 Life",
    code: "B36/S125",
    description: "Blocky transformations dominate here, producing unusual square-centric evolution.",
  },
  seeds: {
    label: "Seeds",
    code: "B2/S",
    description: "Pure birth explosions with no survivors, like a fireworks field of diamonds.",
    warning: "Explosive rule. Start around 6-10% density to avoid runaway growth and frame drops.",
  },
  diamoeba: {
    label: "Diamoeba",
    code: "B35678/S5678",
    description: "Builds large pulsing diamond masses with turbulent outer edges.",
    warning: "Explosive rule. Lower seed density helps the shapes emerge before the board saturates.",
  },
  "life-without-death": {
    label: "Life Without Death",
    code: "B3/S012345678",
    description: "Nothing ever dies, so the world grows outward like branching coral or vines.",
    warning: "Permanent growth rule. Use sparse seeds or small patterns or the board will fill quickly.",
  },
  anneal: {
    label: "Anneal",
    code: "B4678/S35678",
    description: "Organic, smoothing dynamics that feel closer to a physical process than classic Life.",
    warning: "High-density runs can get heavy. Start modestly and raise the seed density gradually.",
  },
  maze: {
    label: "Maze",
    code: "B3/S12345678",
    description: "Slowly spreads into stable maze-like corridors and walls.",
  },
  "life-34": {
    label: "34 Life",
    code: "B34/S34",
    description: "Oscillator-rich rule with lively local motion and bursts in larger soups.",
  },
};

const PATTERNS = {
  glider: [
    [1, 0],
    [2, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  toad: [
    [1, 0],
    [2, 0],
    [3, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  beacon: [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 2],
    [3, 2],
    [2, 3],
    [3, 3],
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
  "r-pentomino": [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [1, 2],
  ],
  acorn: [
    [1, 0],
    [3, 1],
    [0, 2],
    [1, 2],
    [4, 2],
    [5, 2],
    [6, 2],
  ],
  diehard: [
    [6, 0],
    [0, 1],
    [1, 1],
    [1, 2],
    [5, 2],
    [6, 2],
    [7, 2],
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

function createRuleMask(digits) {
  const mask = Array(9).fill(false);
  for (const digit of digits) {
    if (digit >= 0 && digit <= 8) {
      mask[digit] = true;
    }
  }
  return mask;
}

function parseRuleCode(code) {
  const normalizedCode = code.toUpperCase();
  const [birthPart, survivalPart] = normalizedCode.split("/");
  const birthDigits = birthPart.replace("B", "").split("").filter(Boolean).map(Number);
  const survivalDigits = survivalPart.replace("S", "").split("").filter(Boolean).map(Number);

  return {
    code: normalizedCode,
    birthDigits,
    survivalDigits,
    birthMask: createRuleMask(birthDigits),
    survivalMask: createRuleMask(survivalDigits),
  };
}

const RULESETS = Object.fromEntries(
  Object.entries(RULESET_DEFINITIONS).map(([key, definition]) => [
    key,
    { ...definition, ...parseRuleCode(definition.code) },
  ])
);

const state = {
  columns: 80,
  rows: 50,
  cellSize: Number(cellRange.value),
  speed: Number(speedRange.value),
  density: Number(densityRange.value) / 100,
  wrap: wrapToggle.checked,
  showGrid: gridToggle.checked,
  preserveOnResize: preserveResizeToggle.checked,
  running: false,
  generation: 0,
  lastStepTime: 0,
  previousAliveCount: 0,
  aliveCount: 0,
  drawValue: 1,
  isPainting: false,
  ruleKey: "conway",
  ruleset: RULESETS.conway,
  grid: [],
  renderedGrid: [],
};

function createGrid(columns, rows, fillValue = 0) {
  return Array.from({ length: rows }, () => Array(columns).fill(fillValue));
}

function cloneGrid(grid) {
  return grid.map((row) => row.slice());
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

function isInsideBoard(column, row) {
  return (
    column >= 0 &&
    column < state.columns &&
    row >= 0 &&
    row < state.rows
  );
}

function wrapCoordinate(value, size) {
  return (value + size) % size;
}

function formatDigits(digits) {
  return digits.length > 0 ? digits.join(", ") : "none";
}

function updateRulePresentation() {
  const { ruleset } = state;
  const densityPercent = Math.round(state.density * 100);

  ruleSelect.value = state.ruleKey;
  ruleNameEl.textContent = ruleset.label;
  ruleCodeEl.textContent = ruleset.code;
  ruleSummaryEl.textContent = `Birth: ${formatDigits(ruleset.birthDigits)} | Survival: ${formatDigits(ruleset.survivalDigits)}`;
  ruleDescriptionEl.textContent = ruleset.description;

  if (ruleset.warning) {
    ruleWarningEl.hidden = false;
    ruleWarningEl.textContent = `${ruleset.warning} Current seed density: ${densityPercent}%.`;
  } else {
    ruleWarningEl.hidden = true;
    ruleWarningEl.textContent = "";
  }
}

function setRuleset(ruleKey) {
  const nextRuleset = RULESETS[ruleKey];
  if (!nextRuleset) {
    return;
  }

  state.ruleKey = ruleKey;
  state.ruleset = nextRuleset;
  updateRulePresentation();
}

function countBoundedNeighbors(column, row) {
  let neighbors = 0;

  for (const [columnOffset, rowOffset] of NEIGHBOR_OFFSETS) {
    const nextColumn = column + columnOffset;
    const nextRow = row + rowOffset;

    if (!isInsideBoard(nextColumn, nextRow)) {
      continue;
    }

    neighbors += state.grid[nextRow][nextColumn];
  }

  return neighbors;
}

function countWrappedNeighbors(column, row) {
  let neighbors = 0;

  for (const [columnOffset, rowOffset] of NEIGHBOR_OFFSETS) {
    const wrappedColumn = wrapCoordinate(column + columnOffset, state.columns);
    const wrappedRow = wrapCoordinate(row + rowOffset, state.rows);
    neighbors += state.grid[wrappedRow][wrappedColumn];
  }

  return neighbors;
}

function countNeighbors(column, row) {
  return state.wrap
    ? countWrappedNeighbors(column, row)
    : countBoundedNeighbors(column, row);
}

function drawGridLines(targetContext) {
  if (!state.showGrid) {
    return;
  }

  targetContext.strokeStyle = "rgba(255, 255, 255, 0.06)";
  targetContext.lineWidth = 1;

  for (let column = 0; column <= state.columns; column += 1) {
    const x = column * state.cellSize + 0.5;
    targetContext.beginPath();
    targetContext.moveTo(x, 0);
    targetContext.lineTo(x, state.rows * state.cellSize);
    targetContext.stroke();
  }

  for (let row = 0; row <= state.rows; row += 1) {
    const y = row * state.cellSize + 0.5;
    targetContext.beginPath();
    targetContext.moveTo(0, y);
    targetContext.lineTo(state.columns * state.cellSize, y);
    targetContext.stroke();
  }
}

function paintBackground() {
  backgroundCanvas.width = canvas.width;
  backgroundCanvas.height = canvas.height;

  const gradient = backgroundContext.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#15201b");
  gradient.addColorStop(1, "#101814");

  backgroundContext.clearRect(0, 0, canvas.width, canvas.height);
  backgroundContext.fillStyle = gradient;
  backgroundContext.fillRect(0, 0, canvas.width, canvas.height);
  drawGridLines(backgroundContext);
}

function paintLiveCell(targetContext, column, row) {
  const x = column * state.cellSize;
  const y = row * state.cellSize;
  const inset = Math.max(1, Math.floor(state.cellSize * 0.08));

  targetContext.fillStyle = "rgba(255, 222, 163, 0.22)";
  targetContext.fillRect(x + inset, y + inset, state.cellSize - inset * 2, state.cellSize - inset * 2);

  targetContext.fillStyle = "#64d4a4";
  targetContext.fillRect(
    x + inset + 1,
    y + inset + 1,
    state.cellSize - (inset + 1) * 2,
    state.cellSize - (inset + 1) * 2
  );
}

function redrawBoard() {
  paintBackground();
  context.drawImage(backgroundCanvas, 0, 0);

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      if (state.grid[row][column] === 1) {
        paintLiveCell(context, column, row);
      }
    }
  }

  state.renderedGrid = cloneGrid(state.grid);
}

function redrawChangedCells(changedCells) {
  for (const { column, row } of changedCells) {
    const x = column * state.cellSize;
    const y = row * state.cellSize;

    context.drawImage(
      backgroundCanvas,
      x,
      y,
      state.cellSize,
      state.cellSize,
      x,
      y,
      state.cellSize,
      state.cellSize
    );

    if (state.grid[row][column] === 1) {
      paintLiveCell(context, column, row);
    }

    state.renderedGrid[row][column] = state.grid[row][column];
  }
}

function draw(changedCells = null, forceFullRedraw = false) {
  const renderedRows = state.renderedGrid.length;
  const renderedColumns = renderedRows > 0 ? state.renderedGrid[0].length : 0;
  const needsFullRedraw =
    forceFullRedraw ||
    renderedRows !== state.rows ||
    renderedColumns !== state.columns;

  if (needsFullRedraw) {
    redrawBoard();
    return;
  }

  if (!changedCells || changedCells.length === 0) {
    return;
  }

  redrawChangedCells(changedCells);
}

function createPatternGrid(pattern) {
  const nextGrid = createGrid(state.columns, state.rows);
  let aliveCount = 0;

  if (!pattern || pattern.length === 0) {
    return { nextGrid, aliveCount };
  }

  const patternWidth = Math.max(...pattern.map(([x]) => x)) + 1;
  const patternHeight = Math.max(...pattern.map(([, y]) => y)) + 1;
  const offsetX = Math.floor((state.columns - patternWidth) / 2);
  const offsetY = Math.floor((state.rows - patternHeight) / 2);

  for (const [x, y] of pattern) {
    const column = offsetX + x;
    const row = offsetY + y;

    if (!isInsideBoard(column, row)) {
      continue;
    }

    if (nextGrid[row][column] === 0) {
      nextGrid[row][column] = 1;
      aliveCount += 1;
    }
  }

  return { nextGrid, aliveCount };
}

function createResizedGrid(previousGrid, nextColumns, nextRows) {
  const nextGrid = createGrid(nextColumns, nextRows);

  if (previousGrid.length === 0) {
    return nextGrid;
  }

  const previousRows = previousGrid.length;
  const previousColumns = previousGrid[0].length;

  if (previousRows === nextRows && previousColumns === nextColumns) {
    return cloneGrid(previousGrid);
  }

  const columnShift = (nextColumns - previousColumns) / 2;
  const rowShift = (nextRows - previousRows) / 2;

  for (let row = 0; row < previousRows; row += 1) {
    for (let column = 0; column < previousColumns; column += 1) {
      if (previousGrid[row][column] === 0) {
        continue;
      }

      const nextColumn = Math.round(column + columnShift);
      const nextRow = Math.round(row + rowShift);

      if (
        nextColumn >= 0 &&
        nextColumn < nextColumns &&
        nextRow >= 0 &&
        nextRow < nextRows
      ) {
        nextGrid[nextRow][nextColumn] = 1;
      }
    }
  }

  return nextGrid;
}

function resizeBoard() {
  const previousGrid = state.grid.length > 0 ? cloneGrid(state.grid) : [];
  const nextCellSize = Number(cellRange.value);
  const nextColumns = Math.max(20, Math.floor(canvas.width / nextCellSize));
  const nextRows = Math.max(20, Math.floor(canvas.height / nextCellSize));
  const shouldPreservePattern = state.preserveOnResize && previousGrid.length > 0;

  state.cellSize = nextCellSize;
  state.columns = nextColumns;
  state.rows = nextRows;
  state.grid = shouldPreservePattern
    ? createResizedGrid(previousGrid, nextColumns, nextRows)
    : createGrid(nextColumns, nextRows);
  state.renderedGrid = createGrid(nextColumns, nextRows);
  state.aliveCount = countAlive(state.grid);

  if (!shouldPreservePattern) {
    state.generation = 0;
  }

  state.previousAliveCount = state.aliveCount;
  updateHud();
  draw(null, true);
}

function randomizeGrid() {
  const nextGrid = createGrid(state.columns, state.rows);
  let aliveCount = 0;

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      const alive = Math.random() < state.density ? 1 : 0;
      nextGrid[row][column] = alive;
      aliveCount += alive;
    }
  }

  state.grid = nextGrid;
  state.generation = 0;
  state.aliveCount = aliveCount;
  state.previousAliveCount = aliveCount;
  updateHud();
  draw(null, true);
}

function clearGrid() {
  state.grid = createGrid(state.columns, state.rows);
  state.generation = 0;
  state.aliveCount = 0;
  state.previousAliveCount = 0;
  updateHud();
  draw(null, true);
}

function invertGrid() {
  const nextGrid = createGrid(state.columns, state.rows);
  let nextAliveCount = 0;

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      const nextValue = state.grid[row][column] === 1 ? 0 : 1;
      nextGrid[row][column] = nextValue;
      nextAliveCount += nextValue;
    }
  }

  state.grid = nextGrid;
  state.aliveCount = nextAliveCount;
  state.previousAliveCount = nextAliveCount;
  updateHud();
  draw(null, true);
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

  const { nextGrid, aliveCount } = createPatternGrid(pattern);
  state.grid = nextGrid;
  state.generation = 0;
  state.aliveCount = aliveCount;
  state.previousAliveCount = aliveCount;
  updateHud();
  draw(null, true);
}

function loadRandomMethuselah() {
  const randomIndex = Math.floor(Math.random() * METHUSELAH_PATTERNS.length);
  const presetName = METHUSELAH_PATTERNS[randomIndex];
  presetSelect.value = presetName;
  placePattern(presetName);
}

function stepSimulation() {
  const nextGrid = createGrid(state.columns, state.rows);
  const changedCells = [];
  let nextAliveCount = 0;

  for (let row = 0; row < state.rows; row += 1) {
    for (let column = 0; column < state.columns; column += 1) {
      const currentValue = state.grid[row][column];
      const neighbors = countNeighbors(column, row);
      const survives = currentValue === 1 && state.ruleset.survivalMask[neighbors];
      const isBorn = currentValue === 0 && state.ruleset.birthMask[neighbors];
      const nextValue = survives || isBorn ? 1 : 0;

      nextGrid[row][column] = nextValue;
      nextAliveCount += nextValue;

      if (nextValue !== currentValue) {
        changedCells.push({ column, row });
      }
    }
  }

  state.grid = nextGrid;
  state.aliveCount = nextAliveCount;
  state.generation += 1;
  updateHud();
  draw(changedCells);
}

function updateHud() {
  const delta = state.aliveCount - state.previousAliveCount;

  generationEl.textContent = String(state.generation);
  aliveCountEl.textContent = state.aliveCount.toLocaleString();
  statusLabelEl.textContent = state.running ? "Running" : "Paused";
  populationDeltaEl.textContent = `Population delta: ${delta >= 0 ? "+" : ""}${delta}`;
  boardHintEl.textContent = state.running
    ? `Running ${state.ruleset.label}. Click or drag to intervene. Shift-drag erases.`
    : `Paused on ${state.ruleset.code}. Click or drag to place life. Shift-drag erases.`;

  toggleRunButton.textContent = state.running ? "Pause" : "Start";
  state.previousAliveCount = state.aliveCount;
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

  if (!isInsideBoard(column, row)) {
    return;
  }

  const currentValue = state.grid[row][column];
  if (currentValue === state.drawValue) {
    return;
  }

  state.grid[row][column] = state.drawValue;
  state.aliveCount += state.drawValue === 1 ? 1 : -1;
  updateHud();
  draw([{ column, row }]);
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
invertGridButton.addEventListener("click", invertGrid);
loadPresetButton.addEventListener("click", () => placePattern(presetSelect.value));
randomMethuselahButton.addEventListener("click", loadRandomMethuselah);

ruleSelect.addEventListener("change", (event) => {
  setRuleset(event.target.value);
  updateHud();
});

speedRange.addEventListener("input", (event) => {
  state.speed = Number(event.target.value);
  speedValue.textContent = String(state.speed);
});

densityRange.addEventListener("input", (event) => {
  state.density = Number(event.target.value) / 100;
  densityValue.textContent = event.target.value;
  updateRulePresentation();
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
  draw(null, true);
});

preserveResizeToggle.addEventListener("change", (event) => {
  state.preserveOnResize = event.target.checked;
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
  const key = event.key.toLowerCase();

  if (event.code === "Space") {
    event.preventDefault();
    state.running = !state.running;
    state.lastStepTime = performance.now();
    updateHud();
  }

  if (key === "r") {
    randomizeGrid();
  }

  if (key === "c") {
    clearGrid();
  }

  if (key === "i") {
    invertGrid();
  }
});

speedValue.textContent = String(state.speed);
densityValue.textContent = String(Number(densityRange.value));
cellValue.textContent = String(state.cellSize);

setRuleset("conway");
resizeBoard();
placePattern("gosper-gun");
window.requestAnimationFrame(animationLoop);
