# mothlight-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/donglin3800/mothlight-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/donglin3800/mothlight-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

MOTHLIGHT: a roguelike deckbuilder. You are the last lamplighter of a drowned library — climb nine branching floors of fights, elites, shops, rests and strange events, draft from 26 cards (burn, thorns, moth swarms, a pocket furnace), collect relics, read enemy intents, and face the Lamp Warden. Full run loop: map routing, energy-and-hand combat with Block/Burn/Vulnerable/Weak, card rewards, deck thinning, and win/lose settlement.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

Controls: click a card then a target, or keys 1–9 to play, Space to end the turn, D for your deck, M for the map. No build step and no network requests: plain static files under `game/`, hand-drawn SVG art, synthesised WebAudio sound.

`node main.ts` (Node 22.18+) copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes the `dossier.json` hand-in.

---

<sub>Entered on [make.fun](https://make.fun/?ref=frrbny3y&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
