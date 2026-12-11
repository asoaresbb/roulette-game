# roulette-game

A push-your-luck game for two players on a fairground wheel, in plain JavaScript, HTML and CSS.

![A game in progress: Player 1 has 13 points and 5 this round, Player 2 has 17, and the wheel has stopped on 5](docs/screenshot.png)

## How to play

- Spin the wheel and add the number to your round.
- Land on 0 or 9 and you lose the round, and it's the other player's turn.
- Hold to bank your round into your total and pass the turn.
- First to 50 wins.

## Features

- The wheel is drawn in SVG by the script: ten numbered sectors, brass pegs on the rim and a red pointer that shakes as if clicking over them while the wheel turns.
- Every spin turns forward from where the last one stopped (four full turns plus the way to the chosen sector), so it always spins the same way and lands under the pointer.
- The score only changes when the wheel stops, and the buttons are disabled while it turns.
- A message line says what happened, and is announced by screen readers.
- The last eight spins as chips, with the losing ones marked.
- 6 and 9 are underlined so they read the right way up.
- With reduced motion turned on in the system, the wheel jumps to the result.
- On small screens the wheel goes first, with the two players side by side under it.

## Running

Open `index.html` in a browser. There is no build step. The fonts come from Google Fonts; without a connection the game falls back to the system font.

## Structure

| File | What it does |
| --- | --- |
| `index.html` | The page: players, wheel, buttons and message |
| `style.css` | The look, and the layout for small screens |
| `script.js` | Draws the wheel and runs the game |

## Context

Personal project. It started in April 2026 from the Pig Game exercise in Jonas Schmedtmann's [The Complete JavaScript Course](https://github.com/jonasschmedtmann/complete-javascript-course), where two players roll a die; I swapped the die for a wheel and changed the rules.

The December 2026 rewrite (the SVG wheel, the new look and the spin fix) was vibe coded: I described what I wanted to an AI assistant, Claude, and played and reviewed the result, but didn't write that code by hand.

## Licence

MIT for this code. The fonts, [Bungee](https://fonts.google.com/specimen/Bungee) and [Work Sans](https://fonts.google.com/specimen/Work+Sans), are under the SIL Open Font License 1.1.
