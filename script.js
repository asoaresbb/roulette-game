'use strict';

// A push-your-luck game for two players on a fairground wheel. Each spin adds its number to
// the round; 0 or 9 loses the round and passes the turn. Hold banks the round. First to 50 wins.

const TARGET = 50;
const LOSING = [0, 9];
// The numbers around the wheel, clockwise from the pointer. The two losing numbers sit apart.
const SECTORS = [0, 5, 2, 7, 4, 9, 1, 6, 3, 8];
const SECTOR_DEG = 360 / SECTORS.length;
const LOSING_COLOUR = '#2b2622';
const COLOURS = ['#d2402f', '#2a8c82', '#e9b44c', '#f3e9d2'];
const LIGHT_COLOURS = ['#e9b44c', '#f3e9d2']; // these get dark numbers
const TURNS = 4;
const SPIN_MS = 3200;

const wheel = document.querySelector('.wheel-spin');
const pointer = document.querySelector('.pointer');
const btnSpin = document.querySelector('.btn--spin');
const btnHold = document.querySelector('.btn--hold');
const btnNew = document.querySelector('.btn-new');
const message = document.querySelector('.message');
const historyEl = document.querySelector('.history-values');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let totals, round, active, playing, spinning, history;
let rotation = 0; // accumulated, so every spin turns forward from where the last one stopped

// ---------- the wheel, drawn once as SVG ----------

const SVG = 'http://www.w3.org/2000/svg';
function svg(tag, attributes, parent) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
  parent.append(el);
  return el;
}

// A point on a circle, with 0 degrees at the top (where the pointer is), clockwise.
function onCircle(radius, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
}

function drawWheel() {
  svg('circle', { r: 108, class: 'rim' }, wheel);
  let colour = 0;
  SECTORS.forEach((number, i) => {
    const centre = i * SECTOR_DEG;
    const [x1, y1] = onCircle(96, centre - SECTOR_DEG / 2);
    const [x2, y2] = onCircle(96, centre + SECTOR_DEG / 2);
    const loses = LOSING.includes(number);
    const fill = loses ? LOSING_COLOUR : COLOURS[colour++ % COLOURS.length];
    svg('path', { d: `M0 0 L${x1} ${y1} A96 96 0 0 1 ${x2} ${y2} Z`, fill, class: 'sector' }, wheel);

    const [tx, ty] = onCircle(70, centre);
    const label = svg('text', {
      x: tx,
      y: ty,
      class: number === 6 || number === 9 ? 'number number--marked' : 'number',
      fill: LIGHT_COLOURS.includes(fill) ? LOSING_COLOUR : '#f3e9d2',
      transform: `rotate(${centre} ${tx} ${ty})`,
    }, wheel);
    label.textContent = number;
    if (loses) {
      const [lx, ly] = onCircle(46, centre);
      const word = svg('text', { x: lx, y: ly, class: 'lose', transform: `rotate(${centre} ${lx} ${ly})` }, wheel);
      word.textContent = 'lose';
    }
  });
  // 6 and 9 are underlined, as on dice and pool balls, so they read the right way up.
  // The pegs on the rim, one between each pair of sectors: the pointer clicks over them.
  for (let i = 0; i < SECTORS.length; i++) {
    const [px, py] = onCircle(101, i * SECTOR_DEG - SECTOR_DEG / 2);
    svg('circle', { cx: px, cy: py, r: 3.2, class: 'peg' }, wheel);
  }
  svg('circle', { r: 18, class: 'hub' }, wheel);
}

// ---------- the game ----------

function newGame() {
  totals = [0, 0];
  round = 0;
  active = 0;
  playing = true;
  spinning = false;
  history = [];
  for (const p of [0, 1]) {
    document.getElementById(`total--${p}`).textContent = 0;
    document.getElementById(`round--${p}`).textContent = 0;
    document.querySelector(`.player--${p}`).classList.remove('player--winner');
  }
  document.querySelector('.player--0').classList.add('player--active');
  document.querySelector('.player--1').classList.remove('player--active');
  historyEl.replaceChildren();
  say('Player 1 starts. Press Spin.');
  updateButtons();
}

function say(text) {
  message.textContent = text;
}

function activeName() {
  return `Player ${active + 1}`;
}

function updateButtons() {
  btnSpin.disabled = !playing || spinning;
  btnHold.disabled = !playing || spinning || round === 0;
}

function switchPlayer() {
  document.getElementById(`round--${active}`).textContent = 0;
  round = 0;
  active = 1 - active;
  document.querySelector('.player--0').classList.toggle('player--active');
  document.querySelector('.player--1').classList.toggle('player--active');
}

function spin() {
  if (!playing || spinning) return;
  spinning = true;
  updateButtons();
  say(`${activeName()} spins…`);

  const index = Math.floor(Math.random() * SECTORS.length);
  // Turn forward to the chosen sector: whole turns, plus what is missing from where it is now.
  const target = (360 - index * SECTOR_DEG) % 360;
  const missing = (target - (rotation % 360) + 360) % 360;
  rotation += 360 * TURNS + missing;

  const duration = reducedMotion.matches ? 150 : SPIN_MS;
  wheel.style.transition = `transform ${duration}ms cubic-bezier(0.15, 0.6, 0.2, 1)`;
  wheel.style.transform = `rotate(${rotation}deg)`;
  if (!reducedMotion.matches) pointer.classList.add('pointer--ticking');

  setTimeout(() => stopped(SECTORS[index]), duration);
}

function stopped(number) {
  spinning = false;
  pointer.classList.remove('pointer--ticking');

  history.unshift(number);
  if (history.length > 8) history.pop();
  historyEl.replaceChildren(
    ...history.map((n) => {
      const chip = document.createElement('span');
      chip.className = 'chip' + (LOSING.includes(n) ? ' chip--lose' : '');
      chip.textContent = n;
      return chip;
    }),
  );

  if (LOSING.includes(number)) {
    const who = activeName();
    const lost = round;
    switchPlayer();
    say(`${number}: ${who} loses ${lost} ${lost === 1 ? 'point' : 'points'}. ${activeName()}'s turn.`);
  } else {
    round += number;
    document.getElementById(`round--${active}`).textContent = round;
    say(`${number}! ${activeName()} has ${round} this round. Spin again or hold.`);
  }
  updateButtons();
}

function hold() {
  if (!playing || spinning || round === 0) return;
  totals[active] += round;
  document.getElementById(`total--${active}`).textContent = totals[active];

  if (totals[active] >= TARGET) {
    playing = false;
    document.getElementById(`round--${active}`).textContent = 0;
    const player = document.querySelector(`.player--${active}`);
    player.classList.add('player--winner');
    player.classList.remove('player--active');
    say(`${activeName()} wins with ${totals[active]}! Press New game to play again.`);
  } else {
    const who = activeName();
    const banked = round;
    switchPlayer();
    say(`${who} banks ${banked}. ${activeName()}'s turn.`);
  }
  updateButtons();
}

drawWheel();
newGame();
btnSpin.addEventListener('click', spin);
btnHold.addEventListener('click', hold);
btnNew.addEventListener('click', () => {
  if (!spinning) newGame();
});
