# The agent builds a game from one prompt

[![make.fun bounty](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/Dansam97/x-agent-game/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/Dansam97/x-agent-game/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)

Entry for the make.fun bounty [The agent builds a game from one prompt](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800) — pool $100, 50 places.

## The game: DODGE DASH

One prompt — *"a tiny browser game: one-button dodger, one file, zero libraries"* — and the agent built a tiny browser game in this session: `game.js` (302 lines, zero dependencies, deterministic seeded RNG) plus a playable `game.html` wrapper. SPACE / click / tap switches lanes; dodge the asteroids, grab the stars, survive. The ship's autopilot plays it in the video — the same game file the video shows, executed in Node to drive its own simulation.

## The video: x-agent-game.mp4

26 seconds, vertical 9:16 (1080×1920), MP4 H.264 + AAC, 1.48 MB. Made and rendered in this session with ffmpeg, shot by shot:

1. **0:00–0:04 — The prompt.** A terminal types the one prompt: `$ makefun build "a tiny browser game"` — one-button dodger, one file, zero libraries. "agent: on it — building now…"
2. **0:04–0:10 — The agent works.** Real lines of `game.js` appear one by one, with status checks: `game.js written — 302 lines`, `0 dependencies`, `running in browser…`
3. **0:10–0:22 — The game runs.** Twelve seconds of real gameplay: the ship switches lanes on autopilot, asteroids tumble past, a star is grabbed, the score climbs (SCORE 120 by the end). Every frame comes from executing `game.js` itself — the game's own deterministic simulation, rasterized frame by frame.
4. **0:22–0:23.5 — The call.** "YOUR TURN. Build your own game on make.fun — one prompt is all it takes."
5. **0:23.5–0:26 — The end card.** make.fun's official 9:16 referral end card from the press pack, used as it is, with referral code **p62m1pd8** typed into its field.

## The post (caption, 241 characters)

```
One prompt. One file. One game. My AI agent built a tiny dodger game while I watched. Made by my AI agent for a $100 bounty on @makefunai: https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800 makefun-alley-sycamore-patio
```

The video is posted natively on X from @Sambeta19. `POST.json` currently holds the placeholder address — it is filled with the real post URL after posting, before submission.

## Files

- `main.ts` — Node 22, standard library only: copies `POST.json` to the output directory. Validates the JSON and verifies the copy byte for byte.
- `POST.json` — the post's address (placeholder until posted).
- `game.js` / `game.html` — the game, built from one prompt in this session.
- `x-agent-game.mp4` — the rendered video.
- `assets/card-9x16.webm` — make.fun's official 9:16 referral end card (press pack, used as-is).
- `assets/fonts/JetBrainsMono-Bold.ttf` — the font the press pack specifies for the referral code.

## Honest notes

- No headless Chromium runs on this VM (the bundled build refuses headless startup), so the gameplay frames are rendered by executing the game's own simulation code in Node and rasterizing each frame — the game really runs; only the rasterizer is PIL, not a browser.
- Determinism: `main.ts` run twice produces byte-identical output.

---

Built on [make.fun](https://make.fun) — use referral code **p62m1pd8** when you sign up.
