# Lanternfall — Keeper's Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sina22331/lanternfall-keepers-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sina22331/lanternfall-keepers-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original, relaxing card battler set on a lantern-lit river at night. You are the river's
keeper; twelve rival keepers hold the twelve bends of the river. Light creature lanterns into
three river lanes, cast suit spells, charge your six suits, and out-glow each keeper to light
the way home. Losing costs nothing — progress, deck and coins are always kept.

**48 cards · 6 suits · 12 rival keepers · 3 river lanes · endless ladder**

## How to play

- **Goal:** bring the rival keeper's light (♥) to zero before yours fades. Shield soaks damage first.
- **Glow:** the golden number on a card is its cost. You start with 3 glow, gain +1 each round
  (max 8), and it refills on your turn.
- **Lanes:** play creature lanterns into one of three lanes. At end of turn each lantern attacks
  the lantern opposite it, or the rival keeper if that lane is empty. Lanterns trade damage.
- **Spells:** ◆ Ember / ★ Star bolts burn the keeper, ✿ Bloom mends your light, ⬟ Stone raises
  shield, ≈ Tide draws cards, ≋ Gale surges your board's power.
- **Suit charge:** every card played charges its suit; a full 100% charge bursts into +2 glow
  next turn. Charge carries between duels.
- **Daily event:** the top strip shows the week's river events; today's event gives one suit
  +1 power.
- **Growth:** win to draft 1 of 3 new cards and earn coins for the Lantern Market (daily prices,
  one best-price lantern). Beat all twelve keepers, then climb the endless ladder.
- **Controls:** mouse (click card → click glowing lane; hover to inspect) or keyboard
  (1–7 select, ←/→ lane, Enter play, E end turn, H help, Esc pauses a duel).

## Features

- Complete loop: title → river map of 12 keepers → full duels vs a lane-aware AI → win/loss
  screens → card draft, market, collection inspector, achievements → next keeper / endless.
- Persistent progress (localStorage): unlocked keepers, deck, collection, coins, medals,
  suit charge, day counter, achievements, endless best.
- Procedural art only (SVG/CSS lanterns, river, owl keeper mascot) and synthesized WebAudio
  ambient music + chimes. Zero network requests, no libraries, no external assets.

## Run locally

Serve `game/` with any static server and open `index.html`, e.g. `npx serve game`.
Screenshot staging scenes: `?shot=battle`, `?shot=collection`, `?shot=win`, `?shot=lose`, `?shot=map`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
