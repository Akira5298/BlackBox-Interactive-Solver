# BlackBox — Interactive Puzzle Lab

An interactive browser visualisation of the Black Box puzzle, extending a Haskell functional programming implementation with a playable grid, ray tracing and inverse search.

![BlackBox interface](docs/preview.png)

## Technical Report

The accompanying technical report documents the original Haskell implementation, including:

- Functional programming concepts and data structures
- Recursive ray tracing and interaction rules
- Combination-based exhaustive search for hidden atoms
- Algorithm design and implementation
- Test cases, performance analysis and limitations

[Read the Black Box Puzzle Solver — Technical Report](docs/BlackBox-Technical-Report.pdf)

## Run Locally

Open `index.html` in a modern browser, or serve the project root:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. No installation, dependencies or server-side API are required.

For GitHub Pages, select the main branch and root folder in Settings → Pages.

## Experiment Modes

- **Play:** Generate a hidden board, fire rays, place guesses and check the answer. The internal trajectory is hidden unless the reveal toggle is enabled.
- **Build:** Add or remove atoms and inspect animated trajectories. Load the supplied 8 × 8 reference example to reproduce the expected interactions.
- **Solve:** Supply a grid size, atom count and known edge outcomes manually, or load the example. Run the inverse solver and examine individual candidate layouts or the exact frequency heatmap.

## Algorithm

The original Haskell source is preserved in `haskell/BlackBox.hs`. The browser uses an independent JavaScript port of its ray rules in `src/engine.js`; it does not execute Haskell.

Absorption takes priority, the entry check handles edge reflections, and the ray advances or turns based on the forward and diagonal cells. A bounded state traversal protects the browser from nonterminating traces.

The inverse search enumerates combinations of `k` cells from `n²` cells. For every candidate, it re-simulates observed rays and rejects the placement on the first mismatch.

It uses an explicit grid size, so partial observations do not require inferring the grid dimensions. Unlike the original `solveBB` union of positions, this extension retains the count of matching configurations, cell frequencies and up to 100 individual sample placements.

A frequency represents the fraction of all matching placements containing that cell, rather than a calibrated real-world probability.

A Web Worker runs the search without blocking the interface and supports cancellation. The demonstration limits searches to 2,000,000 candidate combinations. For example, an 8 × 8 grid with four atoms has 635,376 possible placements.

The search remains exhaustive rather than a constraint-propagation or machine learning algorithm. Worst-case candidate count grows as C(n²,k), while per-candidate cost depends on the number and length of observed rays.

## Tests

```sh
node tests/engine.test.js
```

Regression tests cover:

- Straight paths
- Absorption and absorption priority
- Edge reflection
- Single and double deflection
- All 32 reference example outcomes
- Unique 8 × 8 solution
- Multiple valid configurations
- Inconsistent constraints
- Zero-atom configurations

## Project Structure

```text
BlackBox/
├── index.html
├── README.md
├── src/
│   ├── style.css
│   ├── engine.js
│   └── app.js
├── haskell/
│   └── BlackBox.hs
├── tests/
│   └── engine.test.js
└── docs/
    ├── preview.png
    └── BlackBox-Technical-Report.pdf
```

## Academic Provenance

The original Haskell implementation was developed as university coursework and subsequently extended into an independent interactive browser visualisation.

The accompanying technical report documents the original implementation, algorithm design and evaluation. The browser application independently implements the ray simulation and inverse search in JavaScript.
