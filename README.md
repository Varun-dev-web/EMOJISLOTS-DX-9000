# 🎰 EmojiSlots DX-9000 — 3-Reel Arcade Slot Machine

**EmojiSlots DX-9000** is a hyper-polished, browser-native 3-reel retro arcade slot machine built with **zero external dependencies**—no npm packages, no CDNs, no external fonts, no images, and no audio files. Double-click `index.html` and play immediately.

---

## 🏗️ Engineering Architecture (Same Four-File Project Structure)

```text
EmojiSlots-DX9000/
├── index.html   # Pure semantic HTML5 skeleton (zero inline CSS / zero inline JS)
├── style.css    # 3D skeuomorphic-meets-cyberpunk cabinet, design tokens, lighting & animations
├── script.js    # State machine, spin algorithm, procedural Web Audio synth & 60fps Canvas VFX
└── README.md    # Project overview, payout reference & operator's manual
```

### Core Execution Algorithm (`spin()`)
1. **Immediate Concurrency Lock & Bet Deduction:** Line 1 of `spin()` executes `spinBtn.disabled = true` to eliminate multi-click race conditions, checks `score >= 10`, deducts `10` credits from the `100`-credit starting balance, and animates the LED scoreboard.
2. **Interval Shuffling (`75ms`):** Applies `.rolling` (`filter: blur(2px); transform: scale(0.97);` with vertical motion trails and drum speedlines) and runs `setInterval(..., 75)` to rapidly cycle native UTF-8 emojis across `#reel-1`, `#reel-2`, and `#reel-3` alongside procedural ratchet ticks.
3. **Halt & Reveal (`1500ms`):** Fires `setTimeout` at `1500ms` to execute `clearInterval()`, strips `.rolling`, locks the 3 final emojis with staggered spring recoil bounce physics, and plays a 3-step mechanical stop sound.
4. **Jackpot Audit & Safe Re-Enable:** Evaluates `r1 === r2 && r2 === r3` (`+100` guaranteed baseline jackpot plus mega/comedic tiers) and re-enables `spinBtn` **strictly inside the `setTimeout` callback** if `score >= 10`, otherwise launches the Emergency Bankruptcy Bailout sequence.

---

## 🎨 "Peak UI" Visual Highlights

- **3D Tabletop Cyber-Vegas Cabinet:** Layered metallic 24k gold bezels, brushed gunmetal titanium control deck, Phillips-head corner screws, and an interactive external **3D chrome mechanical pull-lever**.
- **30-Bulb Chasing Marquee Crown:** Animated 3-phase theater bulb chase whose tempo and glow adapt dynamically to the machine's mood.
- **5-State Dynamic Atmospheric Lighting (`data-mood`):**
  - `idle` (Vegas Gold & Violet)
  - `rolling` (Hyper-Cyber Cyan & Magenta)
  - `jackpot` (Emerald & Prismatic Gold Overdrive)
  - `fever` (Molten Orange & Solar Gold)
  - `danger` (Emergency Crimson Alert)
- **3D Cylindrical Backlit Reel Drums:** Curved shading gradients, dimmed ghost-peek edge symbols, acrylic glass reflections (`backdrop-filter`), and luminous laser payline arrows.
- **Hardware Controls & Juice:** Extruded 3D Sanwa `SPIN` plunger with spring compression and mechanically depressed `:disabled` state, toggleable **CRT Scanline** overlay, 60fps `<canvas>` confetti/emoji fountains, floating combat-text popups, smooth rolling LED digits, and cabinet shake/glitch FX.

---

## 🤪 9 Comedic Arcade Mechanics

1. **🤖 S.A.S.S.-9000 Sentient AI Ticker:** Sarcastic dot-matrix AI with reactive facial expressions that roasts losing streaks, impatient button mashing, near-misses, smacks, and lucky jackpots.
2. **👊 Smack the Cabinet & TILT Lockout:** Physically whack the machine for a chance to knock loose a `+5` coin or prime a **⚡ Lucky Jolt**—but push the TILT meter to `100%` and trigger a 4-second red alarm lockout!
3. **🔥 Fever Overdrive (2x Multiplier):** Every spin builds cabinet heat (`0–100%`). At `100%`, **FEVER OVERDRIVE** engages for **3 Spins**, doubling all payouts!
4. **🎲 Chaotic "Arcade Gremlin" Modifiers:**
   - **🌶️ Spicy Spin:** Any `🌶️` on the reels awards `+15` Hot Sauce Cash.
   - **🤡 Circus Spin:** Total losses trigger a double clown honk and a humiliating `+5` Participation Nose refund.
   - **🧲 Magnetic Reels:** Boosted symbol attraction for matches and nail-biting near-misses.
   - **👻 Cursed Glitch:** Chromatic aberration glitch filter—win anything while cursed for a `+50` Exorcism Bonus!
5. **🏆 Tiered Jackpots, Pairs & Secret Combos:** See the Payout Matrix below.
6. **💔 Reel 3 Betrayal Drama:** When Reel 1 and Reel 2 match but Reel 3 ruins the triple, Reel 3 gets crimson-spotlighted with a wobble, floating `BETRAYAL!` text, and a sad trombone slide (while still awarding the consolation pair).
7. **💸 Desperate Bankruptcy Bailout Modal:** When credits drop below `10`, choose between:
   - **🛋️ Shake the Couch Cushions:** A frantic 5-second rapid-click/Space mini-game shaking flying quarters, pizza, and socks out of a sofa (`50–150+` credits).
   - **📜 Shady Luigi's Loan Waiver:** Instant `+100` credits with an animated slamming `APPROVED!` stamp and an `IN DEBT` badge (cleared upon reaching `200` credits).
   - **🔄 Insert Fresh Quarter:** Clean restart to `100` credits.
8. **🎖️ Hall of Shame & Glory Achievements:** 8 unlockable toast achievements plus persistent `localStorage` lifetime stats (High Score, Total Spins, Jackpots, Smacks).
9. **🗣️ Idle Cabinet Banter:** If left alone, S.A.S.S. pipes up with context-aware jokes about your balance, active Fever spins, or lifetime spin count—then politely shuts up during gameplay and menus.

The project remains exactly four files: `index.html`, `style.css`, `script.js`, and `README.md`. The cabinet also respects the operating system's reduced-motion preference.

---

## 💰 Payout Matrix *(Doubled During 2x Fever Overdrive!)*

| Combination | Tier Name | Base Payout |
| :--- | :--- | :---: |
| `7️⃣ 7️⃣ 7️⃣` | Ultimate Legend Jackpot | **+250** |
| `💎 💎 💎` | Diamond Heist Jackpot | **+175** |
| **Any 3 Matching** | Classic 3-Reel Jackpot | **+100** |
| `💀 💀 💀` | Task Failed Successfully (+ AI Meltdown) | **+100** |
| `🔔 + 💎 + ⭐` *(any order)* | Secret Combo: Bling Ring | **+35** |
| `🍒 + 🍋 + 🍇` *(any order)* | Secret Combo: Fruit Salad | **+30** |
| **2× Premium** (`7️⃣ 💎 ⭐ 🔔`) | Shiny Pair Consolation | **+15** |
| **2× Standard** *(any other pair)* | Diet Jackpot Consolation | **+10** |

---

## 🔊 Procedural Web Audio Synthesizer

All sound effects are synthesized live via the native Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, `DynamicsCompressorNode`, and procedural noise buffers) inside `ArcadeSynth` in `script.js`:
- Crisp microswitch click & lever yank
- `75ms` band-passed drum ratchet ticks
- 3-step rising mechanical reel-stop thunks
- Polyphonic 3-voice 8-bit jackpot fanfare + coin cascade
- Chromatic resonant sad-trombone slide (`D4 → C#4 → C4 → B3`)
- Dual-oscillator clown honk, cabinet smack thump, TILT alarm klaxon, Fever synth riser, couch pops, and loan stamp thud

---

## ⌨️ Controls & Quick Start

1. Download and unzip the project (or place `index.html`, `style.css`, and `script.js` in the same folder).
2. Double-click **`index.html`** in any modern browser (Chrome, Edge, Firefox, Safari).

| Input | Action |
| :--- | :--- |
| **`SPIN` Button / Pull Lever / `Space`** | Spin the 3 reels (`-10` credits) — also shakes sofa during Couch Bailout |
| **`👊 SMACK` Button / `T`** | Smack the cabinet (risk TILT for loose coins or Lucky Jolt) |
| **`📋 INFO` Button / `P`** | Open/Close Paytable, Chaos Manual & Achievements |
| **`📺 CRT` Button / `C`** | Toggle retro CRT scanlines |
| **`🔊 SFX` Button / `M`** | Mute / Unmute procedural Web Audio synth |
| **`25¢` Coin Return** | Secret arcade easter egg |
