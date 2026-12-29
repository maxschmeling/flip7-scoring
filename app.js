const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const avatar = index => {
  const { color, art } = avatars[index];
  return `<svg class="avatar" viewBox="0 0 64 64" style="background:${color}" aria-hidden="true">${art}</svg>`;
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stateKey = 'flip7-scoreboard-v8';
const savedPlayersKey = 'flip7-saved-players';
const target = 200;

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    $('#storageWarning').hidden = false;
    return null;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $('#storageWarning').hidden = false;
  }
}

function newGame(players = []) {
  return { players, roundScores: {}, currentRound: 1 };
}

const state = load(stateKey) || newGame();
state.players ??= [];
state.roundScores ??= {};
state.currentRound = Math.max(1, Number(state.currentRound) || 1);
state.players.forEach((player, index) => player.avatar ??= index % avatars.length);
const save = () => store(stateKey, state);

// Keep the most recent spelling and portrait. Scores belong to game-specific IDs.
const nameKey = player => player.name.trim().normalize().toLowerCase();
function uniquePlayers(players) {
  const names = new Map();
  for (const player of players) {
    if (typeof player?.name !== 'string') continue;
    const key = nameKey(player);
    if (!key || names.has(key)) continue;
    const { name, avatar } = player;
    names.set(key, { name: name.trim(), avatar: Number.isInteger(avatar) && avatars[avatar] ? avatar : 0 });
  }
  return [...names.values()];
}

const storedPlayers = load(savedPlayersKey);
let savedPlayers = Array.isArray(storedPlayers) ? uniquePlayers(storedPlayers) : [];
const savePlayers = () => store(savedPlayersKey, savedPlayers);
// Import the current game once. An empty saved list means the user cleared it.
if (storedPlayers === null && state.players.length) {
  savedPlayers = uniquePlayers(state.players.filter(player => !/^Player \d+$/.test(player.name)));
  savePlayers();
}

// Keep player edits separate until the entire lineup is confirmed.
let lineup = [];
let selectedPlayer;
let managingPlayers;
const playerList = $('#playerList');
const playerPicks = $('#playerPicks');
const managePlayers = $('#managePlayers');
const hasScores = (player, rounds) => Object.values(rounds).some(round => Object.hasOwn(round, player.id));

function appendPlayer(saved) {
  const index = avatars.findIndex((_, i) => !lineup.some(player => player.avatar === i));
  lineup.push({
    id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
    name: saved?.name ?? '',
    avatar: saved?.avatar ?? (index < 0 ? lineup.length % avatars.length : index),
  });
}

function showSetup() {
  const editing = state.players.length > 0;
  lineup = (state.lineup || state.players).map(player => ({ ...player }));
  if (!lineup.length) {
    const slots = savedPlayers.length ? 1 : 3;
    for (let i = 0; i < slots; i++) appendPlayer();
  }
  // Saving an unrelated edit must not restore forgotten names or generated labels.
  if (editing) {
    const remembered = new Set(savedPlayers.map(nameKey));
    for (const player of lineup) {
      if (!remembered.has(nameKey(player))) player.forgottenName = nameKey(player);
    }
  }
  $('#setupTitle').textContent = editing ? 'Edit players' : 'Who’s playing?';
  $('#start span').textContent = editing ? 'Save players' : 'Start game';
  $('#start use').setAttribute('href', editing ? '#check' : '#arrow');
  $('#cancelSetup').hidden = !editing;
  $('#game').hidden = true;
  $('#setup').hidden = false;
  renderSavedPlayers();
  renderLineup();
  window.scrollTo(0, 0);
}

function saveLineup() {
  if (!state.players.length) {
    state.lineup = lineup;
    save();
  }
}

function togglePlayer(saved, match) {
  if (match) {
    lineup.splice(lineup.indexOf(match), 1);
    if (!lineup.length) appendPlayer();
  } else {
    // Never give a returning player another player's scores or unfinished draft.
    const empty = lineup.find(player => !player.name.trim() && !state.players.some(p => p.id === player.id));
    if (empty) Object.assign(empty, saved);
    else appendPlayer(saved);
  }
  resizeLineup();
}

function updatePicks() {
  if (managingPlayers) return;
  const selected = new Map(lineup.map(player => [nameKey(player), player]));
  savedPlayers.forEach((saved, index) => {
    const match = selected.get(nameKey(saved));
    const button = playerPicks.children[index];
    button.setAttribute('aria-pressed', !!match);
    button.disabled = !!match && (hasScores(match, state.roundScores) || hasScores(match, state.drafts || {}));
    button.querySelector('.icon use').setAttribute('href', match ? '#check' : '#plus');
    button.onclick = () => togglePlayer(saved, match);
  });
}

function forgetPlayer(index) {
  const key = nameKey(savedPlayers[index]);
  for (const player of lineup) {
    if (nameKey(player) === key) player.forgottenName = key;
  }
  savedPlayers.splice(index, 1);
  savePlayers();
  saveLineup();
  renderSavedPlayers(savedPlayers.length > 0);
  (playerPicks.children[index] || playerPicks.lastElementChild || $('#addPlayer')).focus();
}

function renderSavedPlayers(managing = false) {
  managingPlayers = managing;
  $('#savedPlayers').hidden = !savedPlayers.length;
  managePlayers.textContent = managingPlayers ? 'Done' : 'Manage';
  managePlayers.setAttribute('aria-pressed', managingPlayers);
  $('#deleteHint').hidden = !managingPlayers;
  playerPicks.replaceChildren();
  savedPlayers.forEach((player, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `${avatar(player.avatar)}<span></span>${icon(managingPlayers ? 'trash' : 'plus')}`;
    button.querySelector('span').textContent = player.name;
    if (managingPlayers) {
      button.setAttribute('aria-label', `Delete ${player.name} from saved players`);
      button.onclick = () => forgetPlayer(index);
    }
    playerPicks.appendChild(button);
  });
  updatePicks();
}

managePlayers.onclick = () => renderSavedPlayers(!managingPlayers);

function renderLineup() {
  playerList.replaceChildren();
  lineup.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'player';
    row.innerHTML = `
      <button type="button" class="portrait" title="Change avatar">${avatar(player.avatar)}</button>
      <input maxlength="24" placeholder="Player ${index + 1}" aria-label="Player ${index + 1} name" enterkeyhint="next">
      <button type="button" class="remove">${icon('close')}</button>`;
    const input = row.querySelector('input');
    const picture = row.querySelector('.portrait');
    const remove = row.querySelector('.remove');
    input.value = player.name;
    function updateLabels() {
      const name = player.name.trim() || input.placeholder;
      picture.setAttribute('aria-label', `Change avatar for ${name}, currently ${avatars[player.avatar].name}`);
      remove.setAttribute('aria-label', `Remove ${name}`);
    }
    updateLabels();
    input.oninput = () => {
      player.name = input.value;
      updateLabels();
      updatePicks();
      saveLineup();
    };
    input.onkeydown = event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      const next = row.nextElementSibling;
      if (next) next.querySelector('input').focus();
      else $('#start').focus();
    };
    picture.onclick = () => {
      selectedPlayer = index;
      for (const [i, option] of [...$('#choices').children].entries()) {
        option.setAttribute('aria-pressed', i === player.avatar);
      }
      $('#picker').showModal();
    };
    // Players with recorded rounds keep their identity and history.
    remove.hidden = hasScores(player, state.roundScores) || lineup.length === 1;
    remove.onclick = () => {
      lineup.splice(index, 1);
      resizeLineup();
    };
    playerList.appendChild(row);
  });
}

function resizeLineup() {
  const top = playerList.getBoundingClientRect().top;
  saveLineup();
  updatePicks();
  renderLineup();
  const offset = top - playerList.getBoundingClientRect().top;
  if (offset && !reducedMotion.matches) {
    $('#setup').animate([{ transform: `translateY(${offset}px)` }, { transform: 'none' }],
      { duration: 260, easing: 'ease-out' });
  }
}

avatars.forEach((item, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = avatar(index);
  button.setAttribute('aria-label', item.name);
  button.onclick = () => {
    lineup[selectedPlayer].avatar = index;
    saveLineup();
    $('#picker').close();
    renderLineup();
    playerList.children[selectedPlayer].querySelector('button').focus({ preventScroll: true });
  };
  $('#choices').appendChild(button);
});

$('#addPlayer').onclick = () => {
  appendPlayer();
  resizeLineup();
  const row = playerList.lastElementChild;
  row.classList.add('enter');
  row.querySelector('input').focus();
  $('#start').scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
};
$('#playersForm').onsubmit = event => {
  event.preventDefault();
  const recent = lineup.filter(player => nameKey(player) !== player.forgottenName);
  savedPlayers = uniquePlayers([...recent, ...savedPlayers]);
  savePlayers();
  delete state.lineup;
  state.players = lineup.map(({ forgottenName, ...player }, index) => ({
    ...player, name: player.name.trim() || `Player ${index + 1}`,
  }));
  save();
  showGame();
};
$('#editPlayers').onclick = showSetup;
$('#cancelSetup').onclick = () => showGame();

// Saved scores drive the standings. Drafts can survive navigation and reloads
// without changing a total or marking an all-zero round as complete.
const isSaved = round => Object.hasOwn(state.roundScores, round);
const nextOpen = () => Math.max(0, ...Object.keys(state.roundScores)) + 1;
const roundInputs = $('#roundInputs');
const chart = $('#chart');

function showGame() {
  $('#setup').hidden = true;
  $('#game').hidden = false;
  renderChart();
  renderRound();
  window.scrollTo(0, 0);
}

function renderChart(animate = false) {
  const players = state.players.map(player => ({
    ...player,
    total: Object.values(state.roundScores).reduce((sum, scores) => sum + Number(scores[player.id] || 0), 0),
  })).sort((a, b) => b.total - a.total);

  const oldRows = new Map();
  if (animate && !reducedMotion.matches) {
    for (const row of chart.children) {
      oldRows.set(row.dataset.id, {
        top: row.getBoundingClientRect().top,
        total: Number(row.querySelector('.score').textContent),
        width: row.querySelector('.bar').style.width,
      });
    }
  }

  chart.replaceChildren();
  const first = players[0];
  const tied = first.total === players[1]?.total;
  const showRanks = players.some(player => player.total !== 0);
  let rank = 1;
  players.forEach((player, i) => {
    if (i && players[i - 1].total !== player.total) rank = i + 1;
    const leader = showRanks && rank === 1;
    const row = document.createElement('div');
    row.className = leader ? 'standing leader' : 'standing';
    row.dataset.id = player.id;
    row.setAttribute('role', 'listitem');
    row.innerHTML = `
      <span class="rank" role="img" aria-label="Rank ${rank}">${leader ? icon('crown') : showRanks ? rank : '–'}</span>
      ${avatar(player.avatar)}
      <div class="progress">
        <div class="name"></div>
        <div class="bar-shell"><div class="bar"></div></div>
      </div>
      <span class="score">${player.total}</span>`;
    row.querySelector('.name').textContent = player.name;
    row.querySelector('.bar').style.width = Math.max(0, Math.min(100, player.total / target * 100)) + '%';
    chart.appendChild(row);
  });

  const won = first.total >= target && !tied;
  $('#result').hidden = first.total < target;
  $('#game').classList.toggle('won', won);
  $('#newGame').hidden = won;
  if (first.total >= target) {
    const count = Object.keys(state.roundScores).length;
    $('#resultAvatar').innerHTML = (tied ? '' : avatar(first.avatar)) + icon('crown');
    $('#resultTitle').textContent = tied ? 'It’s a tie!' : `${first.name} wins!`;
    $('#resultDetails').textContent = tied
      ? `Tied at ${first.total} points. Play another round to decide the winner.`
      : `${first.total} points in ${count} ${count === 1 ? 'round' : 'rounds'}`;
    $('#playAgain').hidden = tied;
    if (animate && won && $('#result').dataset.winner !== first.id) celebrate();
  }
  $('#result').dataset.winner = won ? first.id : '';

  for (const row of chart.children) {
    const before = oldRows.get(row.dataset.id);
    if (!before) continue;
    const offset = before.top - row.getBoundingClientRect().top;
    const score = row.querySelector('.score');
    const bar = row.querySelector('.bar');
    if (offset) {
      row.animate([{ transform: `translateY(${offset}px)` }, { transform: 'none' }],
        { duration: 480, easing: 'cubic-bezier(.22,.78,.33,1)' });
    }
    if (before.total !== Number(score.textContent)) {
      bar.animate([{ width: before.width }, { width: bar.style.width }], { duration: 600, easing: 'ease-out' });
      score.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], 420);
    }
  }
}

function renderRound() {
  const round = state.currentRound;
  $('#roundLabel').textContent = `Round ${round}`;
  $('#prevRound').disabled = round === 1;
  const scores = state.drafts?.[round] || state.roundScores[round] || {};
  roundInputs.replaceChildren();
  state.players.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'entry';
    row.innerHTML = `
      ${avatar(player.avatar)}
      <label for="points-${index}"></label>
      <div class="stepper">
        <button type="button">${icon('minus')}</button>
        <input type="number" id="points-${index}" min="-999" max="999" step="1" inputmode="numeric">
        <button type="button">${icon('plus')}</button>
      </div>`;
    row.querySelector('label').textContent = player.name;
    const input = row.querySelector('input');
    const [minus, plus] = row.querySelectorAll('button');
    minus.setAttribute('aria-label', `Subtract one point from ${player.name}`);
    plus.setAttribute('aria-label', `Add one point to ${player.name}`);
    input.setAttribute('aria-label', `${player.name}, round ${round} score`);
    input.dataset.playerId = player.id;
    input.enterKeyHint = index === state.players.length - 1 ? 'done' : 'next';
    input.value = scores[player.id] ?? 0;
    function updateLimits() {
      minus.disabled = input.valueAsNumber <= Number(input.min);
      plus.disabled = input.valueAsNumber >= Number(input.max);
    }
    updateLimits();
    function change() {
      updateLimits();
      updateDraft();
    }
    minus.onclick = () => { input.stepDown(); change(); };
    plus.onclick = () => { input.stepUp(); change(); };
    input.oninput = change;
    input.onfocus = () => {
      if (input.value === '0') input.value = '';
      // Let touch browsers position the caret before selecting the old score.
      else {
        const value = input.value;
        input.select();
        setTimeout(() => {
          if (document.activeElement === input && input.value === value) input.select();
        }, 0);
      }
    };
    input.onblur = () => {
      if (input.value === '' && !input.validity.badInput) input.value = '0';
    };
    input.onkeydown = event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      if (input.reportValidity()) (row.nextElementSibling?.querySelector('input') || $('#saveRound')).focus();
    };
    roundInputs.appendChild(row);
  });
  updateActions();
  renderHistory();
}

function readScores() {
  return Object.fromEntries([...roundInputs.querySelectorAll('input')].map(input =>
    [input.dataset.playerId, Number(input.value || 0)]));
}

function updateDraft() {
  const round = state.currentRound;
  const hadDraft = !!state.drafts?.[round];
  const original = state.roundScores[round] || {};
  const scores = readScores();
  const changed = Object.keys(scores).some(id => scores[id] !== (original[id] ?? 0));
  if (changed) {
    state.drafts ??= {};
    state.drafts[round] = scores;
  } else if (state.drafts) {
    delete state.drafts[round];
  }
  if (hadDraft !== changed) renderHistory();
  updateActions();
  save();
}

function reviewing() {
  return isSaved(state.currentRound) && !state.drafts?.[state.currentRound];
}

function updateActions() {
  const saved = isSaved(state.currentRound);
  $('#cancelRound').hidden = !state.drafts?.[state.currentRound];
  $('#saveRound span').textContent = reviewing() ? `Back to round ${nextOpen()}` : saved ? 'Save changes' : 'Save round';
  $('#saveRound use').setAttribute('href', reviewing() ? '#arrow' : '#check');
}

function renderHistory() {
  const history = $('#roundHistory');
  history.replaceChildren();
  const rounds = new Set([nextOpen(), state.currentRound, ...Object.keys(state.roundScores).map(Number),
    ...Object.keys(state.drafts || {}).map(Number)]);
  $('#currentRound').hidden = state.currentRound === nextOpen();
  for (const round of [...rounds].sort((a, b) => a - b)) {
    const button = document.createElement('button');
    const saved = isSaved(round);
    const draft = state.drafts?.[round];
    button.type = 'button';
    button.className = draft ? 'draft' : saved ? 'saved' : '';
    button.innerHTML = `${saved ? icon('check') : ''}Round ${round}${draft ? ' · Draft' : ''}`;
    button.setAttribute('aria-label', `Round ${round}, ${draft ? 'unsaved edits' : saved ? 'saved' : 'not scored'}`);
    if (state.currentRound === round) button.setAttribute('aria-current', 'step');
    button.onclick = () => goToRound(round);
    history.appendChild(button);
  }
}

function goToRound(round) {
  state.currentRound = round;
  save();
  renderRound();
  const panel = $('.rounds');
  if (panel.getBoundingClientRect().top < 0 || panel.getBoundingClientRect().top >= window.innerHeight) {
    panel.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  roundInputs.classList.add('slide');
}

roundInputs.onanimationend = () => roundInputs.classList.remove('slide');
$('#prevRound').onclick = () => goToRound(state.currentRound - 1);
$('#nextRound').onclick = () => goToRound(state.currentRound + 1);
$('#currentRound').onclick = () => goToRound(nextOpen());
$('#cancelRound').onclick = () => {
  delete state.drafts[state.currentRound];
  goToRound(state.currentRound);
};

$('#roundForm').onsubmit = event => {
  event.preventDefault();
  if (reviewing()) return goToRound(nextOpen());
  const round = state.currentRound;
  const editing = isSaved(round);
  state.roundScores[round] = readScores();
  if (state.drafts) delete state.drafts[round];
  if (!editing) {
    do { state.currentRound++; } while (isSaved(state.currentRound));
  }
  renderChart(true);
  goToRound(state.currentRound);
  if (!$('#result').hidden) window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  notify(`Round ${round} ${editing ? 'updated' : 'saved'}`);
};

let toastTimer;
function notify(message) {
  const toast = $('#toast');
  clearTimeout(toastTimer);
  toast.innerHTML = icon('check');
  toast.append(message);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
}

function celebrate() {
  if (reducedMotion.matches) return;
  const confetti = $('.confetti');
  confetti.replaceChildren();
  const colors = ['#ffca36', '#fa715d', '#5ddcba', '#6dbbff', '#b28af5'];
  for (let i = 0; i < 85; i++) {
    const piece = document.createElement('i');
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[i % colors.length];
    confetti.appendChild(piece);
    piece.animate([
      { transform: 'translateY(0)' },
      { transform: `translate(${Math.random() * 220 - 110}px, 110vh) rotate(${Math.random() * 900}deg) rotateX(900deg)` },
    ], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 520 }).onfinish = () => piece.remove();
  }
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  };
}
$('#help').onclick = () => $('#guide').showModal();
$('#newGame').onclick = $('#playAgain').onclick = () => $('#reset').showModal();
function restart(keepPlayers) {
  $('#reset').close();
  $('#toast').classList.remove('show');
  $('.confetti').replaceChildren();
  delete state.drafts;
  Object.assign(state, newGame(keepPlayers ? state.players : []));
  save();
  if (keepPlayers) showGame();
  else showSetup();
}
$('#clearBtn').onclick = () => restart(false);
$('#rematch').onclick = () => restart(true);

// Short, optional percussive feedback. No audio context until the user opts in.
let audio;
let sound = load('flip7-sound') === true;
function updateSound() {
  $('#sound').setAttribute('aria-pressed', sound);
  $('#sound').title = sound ? 'Mute sound' : 'Turn sound on';
  $('#sound use').setAttribute('href', sound ? '#audible' : '#muted');
}
$('#sound').hidden = !window.AudioContext;
$('#sound').onclick = () => {
  sound = !sound;
  store('flip7-sound', sound);
  updateSound();
};
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!sound || !button) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const time = audio.currentTime;
  const pop = audio.createOscillator();
  const gain = audio.createGain();
  pop.frequency.setValueAtTime(button.classList.contains('primary') ? 780 : 480, time);
  pop.frequency.exponentialRampToValueAtTime(140, time + .075);
  gain.gain.setValueAtTime(.085, time);
  gain.gain.exponentialRampToValueAtTime(.0001, time + .085);
  pop.connect(gain).connect(audio.destination);
  pop.start(time);
  pop.stop(time + .09);
});

updateSound();
if (state.players.length) showGame();
else showSetup();
