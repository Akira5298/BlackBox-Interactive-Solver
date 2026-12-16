# BlackBox — Interactive Puzzle Lab

An interactive browser visualisation of the Black Box puzzle, extending a Haskell functional programming implementation with a playable grid, ray tracing and inverse search.

![BlackBox interface](docs/preview.png)

## Run locally

Open `index.html` in a modern browser, or serve the project root:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. No installation, dependencies or server-side API are required. For GitHub Pages, select the main branch and root folder in Settings → Pages.

## Experiment modes

- **Play:** generate a hidden board, fire rays, place guesses and check the answer. The internal trajectory is hidden unless the reveal toggle is enabled.
- **Build:** add/remove atoms and inspect animated trajectories. Load the supplied 8 × 8 coursework example to reproduce the reference interactions.
- **Solve:** supply a grid size, atom count and known edge outcomes manually, or load the example. Run the inverse solver and examine individual candidate layouts or the exact frequency heatmap.

## Algorithm

The original Haskell source is preserved in `haskell/BlackBox.hs`. The browser uses an independent JavaScript port of its ray rules in `src/engine.js`; it does not execute Haskell. Absorption takes priority, the entry check handles edge reflections, and the ray advances or turns based on the forward and diagonal cells. A bounded state traversal protects the browser from nonterminating traces.

The inverse search enumerates combinations of `k` cells from `n²` cells. For every candidate, it re-simulates observed rays and rejects the placement on the first mismatch. It uses an explicit grid size, so partial observations do not require inferring the grid dimensions. Unlike the original `solveBB` union of positions, this extension retains the count of matching configurations, cell frequencies and up to 100 individual sample placements. A frequency is the fraction of all matching placements containing that cell, not a calibrated real-world probability.

A Web Worker runs the search without blocking the interface. It can be cancelled. The demo limits searches to 2,000,000 candidate combinations; for example, 8 × 8 with four atoms has 635,376 possible placements. Five atoms on a large board can exceed the cap. Search remains exhaustive, not a constraint-propagation or AI/ML algorithm. Worst-case candidate count grows as C(n²,k); per-candidate cost depends on the number and length of observed rays.

## Tests

```sh
node tests/engine.test.js
```

Tests cover straight paths, absorption priority, edge reflection, single and double deflection, all 32 coursework example outcomes, a unique 8 × 8 solution, ambiguity, inconsistent constraints and zero atoms.

## Structure

```
index.html              Web interface
src/style.css           Responsive design
src/engine.js           Ray simulation and exhaustive search
src/app.js              UI, animation and worker integration
haskell/BlackBox.hs      Original functional implementation
tests/engine.test.js    Node.js regression tests
```

## Academic provenance

The Haskell implementation originated as university coursework; this visualisation is an extension. Confirm permission before publishing any assessed source or reference data. No student ID, university email or coursework report is included. Do not claim that the browser runs the Haskell implementation.
