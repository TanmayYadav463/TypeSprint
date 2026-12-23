'use strict';

// TypeSprint: a complete browser-based typing speed test.
// No database or backend is needed. Personal best and theme use localStorage.

const WORDS = `the of and to in a is that for it on with as you this be are at or have from by not they an but we can what all one about there when which their will would make like time just know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us great between need large often hand high place hold turn help tell home world school keep last begin while might never life always write put end does another three long small next big group start seem country point own found study still learn should hard really important read right too mean old same open best try soon city sound every light much together word under story without grow before move night change play sentence many different little idea quick about typing accuracy speed keyboard computer practice focus improve result restart timer random words simple clean website test track personal record progress better method train fingers consistent daily minutes quiet attention browser screen learn type skill accuracy quicker careful steady practice repeat develop strong enough find correct error each question answer clear type good technology future software project creative design coding logic function input output feature application user easy process complete modern digital responsive beautiful experience online offline mobile desktop reliable useful tool strong keyboard screen click enter space fast slow smart enjoy work practice learn grow think move save improve focus result amount correct problem solve build simple effective helpful clear useful rapid skill habit`;

const wordPool = [...new Set(WORDS.split(/\s+/))];
const el = (id) => document.getElementById(id);
const wordsBox = el('typingWords');
const input = el('typingInput');
const timerDisplay = el('timeDisplay');
const wpmDisplay = el('wpmDisplay');
const accuracyDisplay = el('accuracyDisplay');
const errorsDisplay = el('errorsDisplay');
const statusDisplay = el('testStatus');

let duration = 30;
let remaining = duration;
let words = [];
let running = false;
let finished = false;
let startedAt = 0;
let intervalId = null;
let typed = '';
let previousWpm = 0;

// Safely read saved settings (some private browsers restrict localStorage).
function getSaved(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* still works without saving */ }
}
function clearSaved(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

// Use multiple text chunks so even long tests never run out of words.
function randomWords(count = 420) {
  const output = [];
  let last = '';
  for (let i = 0; i < count; i++) {
    let next;
    do { next = wordPool[Math.floor(Math.random() * wordPool.length)]; } while (next === last);
    output.push(next);
    last = next;
  }
  return output;
}

function safeNumber(number) { return Number.isFinite(number) ? number : 0; }
function wordStats(text) {
  // Index-by-index character comparison includes spaces, missed characters and extras.
  const expected = words.join(' ');
  let correct = 0;
  let errors = 0;
  for (let i = 0; i < text.length; i++) {
    if (i < expected.length && text[i] === expected[i]) correct++;
    else errors++;
  }
  return { correct, errors, total: text.length };
}

function getElapsedSeconds() {
  if (!startedAt) return 0;
  return Math.min(duration, (performance.now() - startedAt) / 1000);
}

function updateStats() {
  const { correct, errors, total } = wordStats(typed);
  const elapsed = getElapsedSeconds();
  // Standard net WPM formula: correctly typed characters / 5 / minutes.
  const wpm = elapsed > 0 ? Math.round((correct / 5) / (elapsed / 60)) : 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
  previousWpm = safeNumber(wpm);
  wpmDisplay.innerHTML = `${previousWpm} <span class="unit">WPM</span>`;
  accuracyDisplay.innerHTML = `${accuracy}<span class="unit">%</span>`;
  errorsDisplay.textContent = errors;
  return { correct, errors, accuracy, wpm: previousWpm };
}

function renderWords() {
  const fragment = document.createDocumentFragment();
  const expected = words.join(' ');
  let charIndex = 0;
  const currentWord = typed.split(' ').length - 1;
  const previousWordCount = Math.min(words.length, currentWord);
  // Render all words and character spans only when starting a new test.
  words.forEach((word, wi) => {
    const wordEl = document.createElement('span');
    wordEl.className = 'word';
    wordEl.dataset.wordIndex = wi;
    for (const ch of word) {
      const character = document.createElement('span');
      character.className = 'char';
      character.textContent = ch;
      character.dataset.charIndex = charIndex++;
      wordEl.appendChild(character);
    }
    fragment.appendChild(wordEl);
    // Each space belongs to the preceding word so space errors are visible.
    if (wi < words.length - 1) {
      const space = document.createElement('span');
      space.className = 'char space';
      space.textContent = ' ';
      space.dataset.charIndex = charIndex++;
      fragment.appendChild(space);
    }
  });
  wordsBox.replaceChildren(fragment);
  paintCharacters();
}

function paintCharacters() {
  const expected = words.join(' ');
  const characters = wordsBox.querySelectorAll('.char');
  const limit = Math.min(typed.length, characters.length);
  // Only update DOM classes; no untrusted HTML is inserted.
  characters.forEach((node, index) => {
    node.classList.toggle('correct', index < limit && typed[index] === expected[index]);
    node.classList.toggle('incorrect', index < limit && typed[index] !== expected[index]);
    node.classList.toggle('current', !finished && index === typed.length);
  });
  const cursor = wordsBox.querySelector('.char.current');
  if (cursor) {
    const word = cursor.closest('.word');
    const target = word || cursor;
    // Scroll the text viewport down only as the active line advances.
    const y = target.offsetTop;
    const lineHeight = parseFloat(getComputedStyle(wordsBox).lineHeight) || 45;
    wordsBox.scrollTop = Math.max(0, y - lineHeight * 0.55);
  }
}

function startTimer() {
  if (running || finished) return;
  running = true;
  startedAt = performance.now();
  statusDisplay.textContent = 'Test in progress';
  intervalId = setInterval(tick, 80);
}

function tick() {
  const elapsed = getElapsedSeconds();
  remaining = Math.max(0, Math.ceil(duration - elapsed));
  timerDisplay.innerHTML = `${remaining}<span class="unit">s</span>`;
  updateStats();
  if (elapsed >= duration) finishTest();
}

function finishTest() {
  if (finished) return;
  // Stop clock before metrics and results are computed.
  if (intervalId !== null) clearInterval(intervalId);
  intervalId = null;
  running = false;
  finished = true;
  input.disabled = true;
  remaining = Math.max(0, Math.ceil(duration - getElapsedSeconds()));
  timerDisplay.innerHTML = `${remaining}<span class="unit">s</span>`;
  const stats = updateStats();
  paintCharacters();
  statusDisplay.textContent = 'Test completed';
  el('resultWpm').textContent = stats.wpm;
  el('resultAccuracy').textContent = `${stats.accuracy}%`;
  el('resultCorrect').textContent = stats.correct;
  el('resultErrors').textContent = stats.errors;
  const best = Number(getSaved('typesprint-best-wpm') || 0);
  if (stats.wpm > best) {
    save('typesprint-best-wpm', String(stats.wpm));
    el('resultMessage').textContent = 'New personal best! Keep up the great work.';
  } else {
    el('resultMessage').textContent = 'Every session is progress. Practice again to improve your score.';
  }
  updateBest();
  el('resultPanel').classList.remove('hidden');
}

function resetTest(focusInput = false) {
  if (intervalId !== null) clearInterval(intervalId);
  intervalId = null;
  running = false;
  finished = false;
  startedAt = 0;
  typed = '';
  previousWpm = 0;
  remaining = duration;
  words = randomWords();
  input.disabled = false;
  input.value = '';
  timerDisplay.innerHTML = `${duration}<span class="unit">s</span>`;
  statusDisplay.textContent = 'Ready when you are';
  el('resultPanel').classList.add('hidden');
  renderWords();
  updateStats();
  wordsBox.scrollTop = 0;
  if (focusInput) input.focus();
}

function updateBest() {
  const best = Number(getSaved('typesprint-best-wpm') || 0);
  el('bestWpm').innerHTML = `${best || '—'} <span>WPM</span>`;
  el('bestCaption').textContent = best ? 'Your fastest completed typing test.' : 'Complete a test to set your record.';
}

input.addEventListener('input', () => {
  if (finished) return;
  // A trailing line break from mobile keyboards is treated as a space.
  const next = input.value.replace(/[\r\n\t]/g, ' ').replace(/ {2,}/g, ' ');
  if (next !== input.value) input.value = next;
  if (!running && next.length > 0) startTimer();
  typed = next.slice(0, words.join(' ').length);
  if (typed !== input.value) input.value = typed;
  paintCharacters();
  updateStats();
  if (typed.length >= words.join(' ').length) finishTest();
});

// Prevent pasted text from counting as actual typing.
input.addEventListener('paste', (event) => event.preventDefault());
input.addEventListener('drop', (event) => event.preventDefault());

el('resetBtn').addEventListener('click', () => resetTest(true));
el('tryAgainBtn').addEventListener('click', () => {
  resetTest(true);
  el('typingInput').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
for (const button of document.querySelectorAll('.time-option')) {
  button.addEventListener('click', () => {
    duration = Number(button.dataset.seconds);
    document.querySelectorAll('.time-option').forEach((b) => b.classList.toggle('selected', b === button));
    resetTest(true);
  });
}

el('clearBestBtn').addEventListener('click', () => {
  clearSaved('typesprint-best-wpm');
  updateBest();
});

function applyTheme(theme) {
  document.documentElement.classList.toggle('light', theme === 'light');
  el('themeToggle').textContent = theme === 'light' ? '☾' : '☀';
  save('typesprint-theme', theme);
}
el('themeToggle').addEventListener('click', () => {
  applyTheme(document.documentElement.classList.contains('light') ? 'dark' : 'light');
});

// Press Alt + R anywhere to restart.
document.addEventListener('keydown', (event) => {
  if (event.altKey && event.key.toLowerCase() === 'r') {
    event.preventDefault();
    resetTest(true);
  }
});

applyTheme(getSaved('typesprint-theme') === 'light' ? 'light' : 'dark');
updateBest();
resetTest();
