# Conway Legend

A small standalone recreation of Conway's Game of Life built with plain HTML, CSS, and JavaScript.

## Features

- Interactive canvas board with click-and-drag cell painting
- Start, pause, single-step, clear, and randomize controls
- Classic presets including glider, pulsar, lightweight spaceship, and Gosper glider gun
- Adjustable simulation speed, seed density, and cell size
- Optional edge wrapping and grid overlay
- Fully standalone static files with no build step

## Run It

Open `index.html` in a browser.

If you want a local server instead of opening the file directly, any static server works. For example:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Controls

- Click or drag on the board to create live cells
- Hold `Shift` while dragging to erase
- Press `Space` to start or pause
- Press `R` to randomize the board
- Press `C` to clear the board
