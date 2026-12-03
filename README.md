# NEON APEX DRIFT v4

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/nothingwin/neon-apex-drift-v4/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/nothingwin/neon-apex-drift-v4/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

An original top-down neon arcade racer for make.fun's best-racing-game bounty
(`best-racing-game-20261202-2000`) — the v4 build on the v3 chassis (rank
134/6,222, win rate ~68% in R3), strengthened at every winner-pattern point
without touching the proven core. No borrowed names, art, music or levels —
every circuit, driver, sound and line of code is original.

## The game

Eight drivers, three laps, first to the line wins. You start last (P8) on
the grid and fight forward through seven AI rivals who brake for corners,
block your line, dive-bomb the inside, make mistakes and rubber-band just
enough to keep the field close for a whole race.

- **6 original circuits** — Neon Bay Loop (clear night, fast sweepers),
  Harbor Serpent (rain-slick S-curves), Volcano Ridge (ember dusk, long
  straights, one hairpin), Crystal Docks (fog between the containers),
  Solar Dunes (sunset sand storm, drifting paradise) and Glacier Pass
  (aurora night, black ice). Each has its own shape, grip, weather,
  lighting and trackside decor.
- **8 drivers, 8 liveries** — distinct colours, spoilers, stripes and
  stats, plus AI personalities: blockers, late-brakers, rookies and
  metronomes. You drive the cyan VEX-9.
- **Drift boost** — steer hard at speed to slide; drifting fills the
  boost meter, banks score and builds a combo up to x8. Space spends it
  for a top-speed burst with flames and a speed-line vignette.
- **10 pickups on the racing line** — NITRO, TURBO, GRIP, AERO, SHIELD,
  BOOST CELL, SLIPSTREAM, PIT CREW, OVERDRIVE and BOOST SURGE. Each has
  its own timed effect, and rivals can grab them too.
- **Championship mode** — pick 3 circuits in order, race them for points
  (25-18-15-12-10-8-6-4), spend the drift points you earn in the garage
  between rounds on ENGINE, TIRES, BOOST TANK, AERO KIT, DRIFT KIT and
  NITRO FLOW upgrades, and take the trophy.
- **20 feats** — first win, hat trick, drift king, speed demon, last to
  first, clean sheet, rain master, triple crown, nitro junkie, overtake
  artist, golden lap, champion, perfect start, combo x8, photo finish,
  podium streak, plus v4: storm rider, rival down, maxed out, grand tour.
  Unlocked feats toast on screen and persist.
- **Real race rules** — lap counter, live positions, lap timer, best lap,
  checkpoints that stop shortcut laps, car-to-car collisions, off-track
  slowdown, slipstream drafting, wall scrapes with sparks, points table
  and a results screen with a score breakdown.
- **Feel** — countdown lights, a follow camera that pulls back with
  speed, screen shake, skid marks, drift smoke, boost flames, confetti,
  weather (rain, embers, fog, sand, snow), a synth engine hum pitched by
  speed, skid noise, a per-circuit bass-and-hats groove, and big event
  callouts (GO!, OVERTAKE!, DRIFT x8, PHOTO FINISH!, WEATHER SHIFT!).

## New in v4

- **Denser HUD** — two-row top bar: position, lap, race/best/last lap
  times, score, combo multiplier, drift-points bank, gap to the leader,
  season points, the season rival's gap, weather with a shift warning,
  difficulty, and the garage levels owned as pips. Boost meter, speed,
  top speed, combo timer bar, slipstream/off-track flags, live standings
  tower and minimap with pickups.
- **Difficulty select** — ROOKIE / PRO / APEX on the setup screen. APEX
  rivals are +6% faster with half the mistakes and pay x1.25 score;
  ROOKIE softens the field and pays x0.8.
- **Mid-race weather shifts** — Volcano Ridge breaks from embers into
  rain on lap 2, Solar Dunes blows clear, Glacier Pass thickens into
  fog. The grip changes with the sky, with a callout, flash and rumble.
- **Season rivalry** — the vault remembers a rival driver (the points
  leader, or whoever finished right ahead of you). The HUD tracks the
  gap to them live; beating them in a championship round counts toward
  the RIVAL DOWN feat and persists across sessions.
- **Meta-progression** — 20 feats, grand-tour tracking (a win on all 6
  circuits), rival-beats counter, and a garage-max feat for a level-3
  upgrade line.
- **Audio polish** — one synth track per circuit (118–148 BPM, own root
  and pattern), a four-gear engine voice with a boost whine, and new
  SFX: overtake whoosh, photo-finish sting, feat fanfare, weather-shift
  rumble. All synthesized, no samples.

## Controls

Arrows / WASD drive · Space boost · R respawn on the racing line ·
P pause · M mute · Enter confirm · mouse for menus · touch bar on mobile.

## Screenshots

Four staged peak moments, rendered by the game itself (`?shot=1..4`):
1. Volcano Ridge, final lap — pack battle, DRIFT x8 mid-drift, boost flame.
2. Harbor Serpent in the rain — P1 overtake in the slipstream, x5 combo.
3. Solar Dunes at sunset — photo finish at the line, confetti, x8 combo.
4. The results screen — full-field table, score breakdown, feats,
   rivalry and weather-shift lines.

## Run it

Serve `game/` with any static server and open `game/index.html`, or
`node serve.ts` from the kit. No build step, no network requests.

## What changed from v3

- HUD is two rows deep: gap to leader, season points, rival gap, drift
  bank, weather-shift warning, difficulty and garage pips join the bar.
- 20 feats (was 16); difficulty select (was none); weather shifts on 3
  circuits (was static weather); season rivalry with persistence (was
  none); per-circuit music tracks (was one race groove); engine voice
  gains gear steps + boost whine; 4 new SFX.
- 56 source files, modular by system (v3: 55 files).
