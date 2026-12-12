# Velvet Curtain Tricks

![Concept art: Milo the caped magician conjures doves, a rabbit and a burst of stars on a red-curtained stage.](docs/concept-art.svg)

Click props on stage to perform six classic magic tricks, earn applause and take a bow.

> Unofficial, non-commercial fan project inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://velvet-curtain-tricks.vercel.app

## Features

- **Six classic tricks** — top hat to rabbit, playing card to ace, candle to flash, vase to doves, rope to knots, cup and ball.
- **Two-phase animation** — wand wave followed by the transformation reveal.
- **Applause meter** — tracks performance score across all tricks.
- **Theater presentation** — red curtains, gold valance, spotlight on Milo, audience silhouettes.
- **Milo the magician** — little caped figure with a wand that tracks the mouse.
- **Finale and bow** — complete all tricks to reach the standing ovation, then take a bow.
- **Headless testing** — the simulation is DOM-free; a Node smoke test covers all mechanics.

## How to Play / Controls

- **Click** a prop on stage to make Milo perform its trick.
- Tricks run automatically (~2.5s); you can't cast during an animation.
- Complete all six tricks, then **click anywhere** for Milo to bow.
- **Click or press Enter** on the title or end screen to start/replay.

## Getting Started / Run

```bash
# open directly
open game/index.html

# or serve the folder
python3 -m http.server
# then visit http://localhost:8000/game/
```

## Verification

```bash
node game/tests/smoke.js   # 29 passed, 0 failed
```

The smoke test exercises data integrity, prop hit detection, cast animation phases, applause scoring, the finale trigger, the bow sequence, invalid-cast rejection, and restart.

## Game Content

### The Six Tricks

| Prop | Becomes | Applause |
|---|---|---|
| Top Hat | a rabbit | 15 |
| Playing Card | the Ace | 12 |
| Candle | a flash | 18 |
| Vase | doves | 20 |
| Rope | knotty knots | 14 |
| Cup & Ball | the ball | 16 |

## Project Structure

| File | Purpose |
|---|---|
| `game/js/data.js` | Trick definitions, stage positions, wand anchor |
| `game/js/sim.js` | Pure-JS simulation — cast, animation phases, applause, finale |
| `game/js/render.js` | Canvas renderer — theater, props, Milo, HUD |
| `game/js/game.js` | Input shell — clicks, mouse tracking, game loop |
| `game/tests/smoke.js` | 29-assertion headless test |
| `docs/` | Build plan, playtest notes, known issues |
| `wiki/` | Source project, mechanics, tricks, build docs |

## Design Notes

The game is deliberately small and readable: one stage, six props, one performer. Each trick follows the same two-phase rhythm — a wand wave that builds anticipation, then the transformation reveal — so the show has a consistent theatrical cadence rather than variety for its own sake. The applause meter gives the performance a light score without fail states; the pleasure is in watching Milo work through his repertoire and taking the bow at the end.

The implementation splits cleanly into a DOM-free simulation (`sim.js`) that owns all game state and rules, a canvas renderer (`render.js`) that draws the theater and characters, and a thin input shell (`game.js`). Because the simulation has no DOM dependencies, the entire game — every trick, the finale, the bow, and restart — is exercised headlessly by the Node smoke test, which is how the animation-phase timing bug was caught and fixed during development.

## Roadmap / Known Issues

- No Scratch block logic is reproduced — only the theme is honored.
- No sound, Scratch-style sprites, or fan-animation character likenesses.
- Tricks are a fixed sequence of six; no procedural variation.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
