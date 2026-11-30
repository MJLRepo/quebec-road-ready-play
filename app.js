'use strict';

const icons = {
  signpost:'<path d="M12 21V3m0 2h6l3 3-3 3H5V5h7Zm0 9H5l-3 3 3 3h7"/>',
  intersection:'<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6M12 4v2m0 12v2M4 12h2m12 0h2"/>',
  eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  steps:'<path d="M3 20h6v-5h6v-5h6V4M4 11l5-5m-5 0h5v5"/>',
  list:'<path d="M9 5h12M9 12h12M9 19h12M3 5l1 1 2-2m-3 8 1 1 2-2m-3 8 1 1 2-2"/>',
  wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3.5 10.5l6.5 1.2m10.5-1.2L14 11.7M12 14v7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag:'<path d="M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
  star:'<path d="m12 2 2.6 6.5 7 .5-5.4 4.6 1.8 6.8-6-3.7-6 3.7 1.8-6.8L2.4 9l7-.5Z"/>',
  lock:'<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  pedestrian:'<circle cx="12" cy="4" r="2"/><path d="m9 21 3-6 3 6m-3-6v-6m-6 4 6-4 5 3"/>',
  parked:'<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M7 8h10M7 17h10"/>',
  cone:'<path d="m12 3 5 15H7l5-15ZM5 20h14M9 13h6"/>',
  bike:'<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 5-8 4 8H5m9 0 2-12h4M8 8h5"/>',
  bus:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M5 8h14M5 15h14M8 18h1m6 0h1"/>',
  door:'<rect x="9" y="2" width="10" height="20" rx="3"/><path d="M9 8h10M9 17h10M9 10l-6 4v4l6-3"/>'
};
const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
const hazardIconLabels = {
  pedestrian:'Pedestrian',
  parked:'Parked car',
  cone:'Traffic cone',
  bike:'Cyclist',
  bus:'School bus',
  door:'Opening car door'
};
const main = document.querySelector('main');
const key = 'quebec-road-ready-v1';
const empty = {xp:0, attempts:[], drives:[], milestones:[], solved:[], bestStreak:0, missed:[]};
const allItems = [...questions, ...sequences, ...hazards];
const reviewGame = {id:'review', title:'Retry missed questions', icon:'list', tone:'peach'};
const itemById = new Map(allItems.map((item) => [item.id,item]));
let guestProgress = normalizedProgress(null);
let state;
let storageAvailable = true;
let round = null;
try { guestProgress = normalizedProgress(JSON.parse(localStorage.getItem(key) || '{}')); } catch { storageAvailable = false; }
loadProgress(guestProgress);

function allowedNumber(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function normalizedProgress(value) {
  const data = value && typeof value === 'object' ? value : {};
  const list = (name) => Array.isArray(data[name]) ? data[name] : [];
  return {
    xp:allowedNumber(data.xp) ? data.xp : 0,
    bestStreak:allowedNumber(data.bestStreak) ? data.bestStreak : 0,
    attempts:list('attempts').filter((entry) => entry && gameMeta(entry.game) &&
      allowedNumber(entry.total) && entry.total > 0 && allowedNumber(entry.correct) && entry.correct <= entry.total)
      .map(({game, total, correct, sections: scores}) => ({
        game, total, correct,
        ...(Array.isArray(scores) ? {sections:scores.filter((score) => score && sections.some(({id}) => id === score.id) &&
          allowedNumber(score.total) && score.total > 0 && allowedNumber(score.correct) && score.correct <= score.total)
          .map(({id,total,correct}) => ({id,total,correct}))} : {})
      })),
    drives:list('drives').filter((drive) => drive && typeof drive.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(drive.date) &&
      Number.isFinite(Date.parse(drive.date)) && allowedNumber(drive.minutes) && drive.minutes > 0 && drive.minutes <= 600 &&
      Number.isInteger(drive.skill) && Boolean(skills[drive.skill]))
      .map(({date,minutes,skill,notes}) => ({date,minutes,skill,notes:typeof notes === 'string' ? notes.slice(0,400) : ''})),
    milestones:[...new Set(list('milestones').filter((id) => Number.isInteger(id) && Boolean(stages[id])))],
    solved:[...new Set(list('solved').filter((id) => itemById.has(id)))],
    missed:[...new Set(list('missed').filter((id) => itemById.has(id)))],
    savedRound:data.savedRound && typeof data.savedRound === 'object' && !Array.isArray(data.savedRound) ? data.savedRound : null
  };
}

function gameMeta(game) {
  return game === 'review' ? reviewGame : games.find((entry) => entry.id === game);
}

function optionList(item) {
  return item.options || item.steps || item.items;
}

function isCorrect(item, value) {
  if (item.steps) return Array.isArray(value) && item.steps.every((step, index) => step === value[index]);
  return value === (item.items ? item.items[0][1] : item.answer);
}

function currentProgress() {
  const savedRound = round && !round.done ? {
    game:round.meta.id, index:round.index,
    items:round.items.map((item) => ({id:item.id, order:item.choices.map((choice) => optionList(item).indexOf(choice))})),
    answers:round.answers.map(({value}) => value),
    selected:round.selected
  } : null;
  return {...state, savedRound};
}

function loadProgress(value) {
  const {savedRound, ...progress} = normalizedProgress(value);
  state = progress;
  round = restoreRound(savedRound);
}

function restoreRound(saved) {
  if (!saved || !gameMeta(saved.game) || !Array.isArray(saved.items) || !Array.isArray(saved.answers) || !allowedNumber(saved.index) ||
      saved.index >= saved.items.length || saved.items.length > 24 ||
      ![saved.index, saved.index + 1].includes(saved.answers.length)) return null;
  const items = [];
  for (const entry of saved.items) {
    const item = itemById.get(entry?.id);
    if (!item || !Array.isArray(entry.order)) return null;
    const options = optionList(item);
    if (entry.order.length !== options.length || new Set(entry.order).size !== options.length ||
        !entry.order.every((index) => Number.isInteger(index) && index >= 0 && index < options.length)) return null;
    items.push({...item, choices:entry.order.map((index) => options[index])});
  }
  if (new Set(items.map(({id}) => id)).size !== items.length ||
      (saved.game === 'mock' && !sections.every(({id}) => items.filter((item) => examSection(item) === id).length === 8))) return null;
  const selected = Array.isArray(saved.selected) ? saved.selected : [];
  const answers = [];
  let streak = 0;
  let bestStreak = 0;
  for (const [index, value] of saved.answers.entries()) {
    const item = items[index];
    const valid = item.steps
      ? Array.isArray(value) && value.length === item.steps.length && new Set(value).size === value.length && value.every((step) => item.steps.includes(step))
      : item.items ? item.items.some(([,label]) => label === value) : item.options.includes(value);
    if (!valid) return null;
    const correct = isCorrect(item, value);
    answers.push({value, correct});
    streak = correct ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }
  if (selected.length && (!items[saved.index].steps || new Set(selected).size !== selected.length ||
      !selected.every((step) => items[saved.index].steps.includes(step)))) return null;
  return {meta:gameMeta(saved.game), items, index:saved.index, answers, selected, done:false, earned:0, streak, bestStreak};
}

function save() {
  const progress = currentProgress();
  if (cloud.active) {
    queueProfileSave(progress);
  } else {
    guestProgress = progress;
    try { localStorage.setItem(key, JSON.stringify(guestProgress)); storageAvailable = true; } catch { storageAvailable = false; }
  }
  document.querySelector('#header-xp').textContent = state.xp + ' XP';
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
}

function sourceLink(id) {
  const [label, url] = sources[id];
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
}

function artwork() {
  return '<div class="hero-art" aria-hidden="true"><div class="art-orbit"></div><div class="art-road"></div><div class="art-line"></div><div class="art-sign sign-stop">ARRÊT</div><div class="art-sign sign-speed"><small>MAXIMUM</small><b>50</b></div><div class="art-sign sign-yield"></div><span class="art-spark spark-one">✦</span><span class="art-spark spark-two">✧</span><span class="art-spark spark-three">✦</span></div>';
}

function gameCard(game) {
  const best = state.attempts.filter((attempt) => attempt.game === game.id).reduce((value, attempt) => Math.max(value, attempt.correct / attempt.total), -1);
  return '<article class="game-card"><div class="game-card-top"><span class="game-icon ' + game.tone + '">' + icon(game.icon) + '</span><span class="type">' + game.type + '</span></div><h3>' + game.title + '</h3><p>' + game.description + '</p><div class="game-card-bottom"><button class="button small secondary" data-start="' + game.id + '">Play now<span class="sr-only"> · ' + game.title + '</span></button>' + (best >= 0 ? '<small>Best ' + Math.round(best * 100) + '%</small>' : '') + '</div></article>';
}

function gameList() { return '<div class="game-grid">' + games.map(gameCard).join('') + '</div>'; }

function resumePanel() {
  if (!round || round.done) return '';
  return '<section class="panel resume-panel"><div><h2>Pick up where you left off</h2><p>' +
    round.meta.title + ' · Question ' + (round.index + 1) + ' of ' + round.items.length +
    '</p></div><a class="button primary" href="#round">Resume round</a></section>';
}

function reviewButton() {
  const count = state.missed.length;
  return count ? '<button class="button secondary" data-start="review">Retry missed questions (' + count + ')</button>' : '';
}

function studyCoverage() {
  const lastTest = state.attempts.findLast((attempt) => attempt.game === 'mock' && attempt.sections);
  return '<section class="panel section"><h2>Knowledge test study progress</h2><p>Mastery counts questions you have answered correctly at least once. The SAAQ requires 75% in each test section. ' + sourceLink('exam') + '</p><div class="study-sections">' +
    sections.map(({id, label, game, source}) => {
      const items = questions.filter((item) => examSection(item) === id);
      const correct = items.filter((item) => state.solved.includes(item.id)).length;
      const latest = lastTest?.sections.find((entry) => entry.id === id);
      return '<article><h3>' + label + '</h3><p>' + correct + ' of ' + items.length + ' mastered</p><progress aria-label="' + label + ' mastery" max="' + items.length + '" value="' + correct + '"></progress>' +
        (latest ? '<p>Latest practice test: ' + latest.correct + '/' + latest.total + '</p>' : '') + '<button class="button small secondary" data-start="' + game + '">Practise<span class="sr-only"> ' + label + '</span></button> ' + sourceLink(source) + '</article>';
    }).join('') + '</div>' + (state.missed.length ? '<div class="round-actions">' + reviewButton() + '</div>' : '') + '</section>';
}

function totals() {
  return {minutes:state.drives.reduce((sum, drive) => sum + drive.minutes, 0), correct:state.attempts.reduce((sum, attempt) => sum + attempt.correct, 0), answered:state.attempts.reduce((sum, attempt) => sum + attempt.total, 0)};
}

function stats() {
  const {minutes} = totals();
  const cards = [
    ['star','blue',state.xp + ' XP','Experience earned'],['flag','peach',state.attempts.length,'Rounds completed'],
    ['clock','mint',Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm','Supervised practice'],['wheel','lavender',state.milestones.length + '/' + stages.length,'Licence milestones']
  ];
  return '<div class="stats">' + cards.map(([symbol, tone, value, label]) => '<div class="stat"><span class="stat-icon ' + tone + '">' + icon(symbol) + '</span><div><strong>' + value + '</strong><small>' + label + '</small></div></div>').join('') + '</div>';
}

function roadmap() {
  return '<section class="panel roadmap"><div class="section-heading"><div><h2>Licence roadmap</h2><p>Check off each milestone as you complete it with your driving school or the SAAQ.</p></div></div><ol>' + stages.map(([title, detail], index) => '<li><label><input type="checkbox" data-stage="' + index + '"' + (state.milestones.includes(index) ? ' checked' : '') + '><span><strong>' + title + '</strong><small>' + detail + '</small></span></label></li>').join('') + '</ol><p class="resource-link">' + sourceLink('licence') + '</p></section>';
}

function dashboard() {
  return '<section class="hero"><div class="hero-content"><span class="eyebrow">QUÉBEC DRIVING PRACTICE</span><h1>Get road<br>ready<span>.</span></h1><p>Learn the rules, play the scenarios, and track your progress from your learner’s licence to the road test and beyond.</p><div class="hero-actions"><button class="button primary" data-start="learner">Start practising</button><a class="button ghost" href="#practice">Log a drive</a></div></div>' + artwork() + '</section>' + resumePanel() + stats() + '<section class="section"><div class="section-heading"><div><h2>Practice arcade</h2><p>Pick a skill and play a round.</p></div></div>' + gameList() + '</section><div class="section">' + roadmap() + '</div>';
}

function title(heading, description) {
  return '<div class="page-heading"><h1>' + heading + '</h1><p>' + description + '</p></div>';
}

function progress() {
  const {correct, answered} = totals();
  const level = Math.floor(state.xp / 50) + 1;
  const badges = [
    ['First Drive','Finish your first round.',state.attempts.length > 0],
    ['Clean Run','Score 100% in a round.',state.attempts.some((attempt) => attempt.correct === attempt.total)],
    ['Road Time','Log a supervised drive.',state.drives.length > 0],
    ['Arcade Tour','Finish every activity.',games.every((game) => state.attempts.some((attempt) => attempt.game === game.id))]
  ];
  return title('Your progress','See how your practice adds up, online and behind the wheel.') + stats() +
    '<section class="panel section"><h2>Level ' + level + '</h2><p>' + (50 - state.xp % 50) + ' XP to the next level · ' + (answered ? Math.round(correct / answered * 100) + '% overall accuracy' : 'Accuracy appears after your first round') + ' · Best streak ' + state.bestStreak + '</p><progress aria-label="XP towards the next level" max="50" value="' + state.xp % 50 + '"></progress><p class="muted">Earn 10 XP the first time you answer an item correctly in a completed round.</p></section>' +
    studyCoverage() + '<section class="section"><div class="section-heading"><h2>Badges</h2></div><div class="badges">' + badges.map(([label, text, unlocked]) => '<article class="panel badge"><span class="game-icon ' + (unlocked ? 'peach' : 'blue') + '">' + icon(unlocked ? 'star' : 'lock') + '</span><h3>' + label + '</h3><p>' + text + '</p><small>' + (unlocked ? 'Earned' : 'Locked') + '</small></article>').join('') + '</div></section>' + '<div class="section">' + roadmap() + '</div>';
}

function today() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

function displayDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-CA', {dateStyle:'medium'});
}

function practice() {
  const {minutes} = totals();
  const drives = [...state.drives].sort((a, b) => b.date.localeCompare(a.date));
  return title('Practice log','Record supervised sessions and build a record of the skills you’ve practised.') +
    '<div class="practice-layout"><section class="panel"><h2>Log a supervised drive</h2><form id="drive-form"><div class="form-row"><label>Date<input name="date" type="date" required value="' + today() + '" max="' + today() + '"></label><label>Minutes<input name="minutes" type="number" inputmode="numeric" min="1" max="600" step="1" placeholder="45" required></label></div><label>Skill practised<select name="skill" required><option value="">Choose a skill</option>' + skills.map((skill, index) => '<option value="' + index + '">' + skill + '</option>').join('') + '</select></label><label>Notes <span class="muted">(optional)</span><textarea name="notes" rows="3" maxlength="400" placeholder="What went well? What will you work on next?"></textarea></label><button class="button primary" type="submit">Save drive</button></form><p class="resource-link">' + sourceLink('workbook') + '</p></section>' +
    '<section class="panel"><h2>Drive history</h2><p>' + drives.length + ' ' + (drives.length === 1 ? 'session' : 'sessions') + ' · ' + Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm total</p>' + (drives.length ? '<ul class="drive-list">' + drives.map((drive) => '<li><strong>' + skills[drive.skill] + '</strong><small>' + displayDate(drive.date) + ' · ' + drive.minutes + ' min</small>' + (drive.notes ? '<p>' + safe(drive.notes) + '</p>' : '') + '</li>').join('') + '</ul>' : '<div class="empty-state"><span class="stat-icon mint">' + icon('wheel') + '</span><p>Your first drive will appear here.</p></div>') + '</section></div>';
}

function resources() {
  return title('Official resources','Use these Québec government and SAAQ references alongside your practice.') + '<section class="panel"><ul class="resource-list">' + Object.keys(sources).map((id) => '<li>' + sourceLink(id) + '</li>').join('') + '</ul><p>Road Ready is an independent study companion. For your next licensing step, check the SAAQ requirements.</p></section>';
}

function start(game) {
  const meta = gameMeta(game);
  if (!meta) return;
  if (round && !round.done && !window.confirm('Start a new round and replace the unfinished round?')) return;
  const masteredLast = new Set(state.solved.filter((id) => !state.missed.includes(id)));
  const practicePool = (items, count) => shuffle(items)
    .sort((a,b) => Number(masteredLast.has(a.id)) - Number(masteredLast.has(b.id))).slice(0, count);
  const learnerGroups = [
    ['vehicle-setup','tyre-pressure','loose-objects','backing-scan'],
    ['blind','following-gap','rear-close','curve-speed'],
    ['stop','yield','flash-red','yellow-centre','round-enter','four-way'],
    ['drowsiness','learner-alcohol','phone-red','snow','hydroplane'],
    ['school','accompany','curfew']
  ];
  const pools = {
    signs: () => practicePool(questions.filter((item) => examSection(item) === 'signs'), 8),
    decisions: () => practicePool(questions.filter((item) => examSection(item) === 'rules'), 8),
    skills: () => practicePool(questions.filter((item) => examSection(item) === 'skills'), 8),
    hazards: () => shuffle(hazards),
    sequence: () => shuffle(sequences),
    learner: () => shuffle(learnerGroups.flatMap((ids) => practicePool(questions.filter((item) => ids.includes(item.id)), 2))),
    mock: () => sections.flatMap(({id}) => shuffle(questions.filter((item) => examSection(item) === id)).slice(0, 8)),
    review: () => shuffle(allItems.filter((item) => state.missed.includes(item.id))).slice(0, 12)
  };
  const items = pools[game]().map((item) => ({...item, choices:shuffle(optionList(item))}));
  if (!items.length) return;
  round = {meta, items, index:0, answers:[], selected:[], done:false, earned:0, streak:0, bestStreak:0};
  save();
  if (location.hash !== '#round') location.hash = 'round';
  else render(true);
}

function signArt(sign) {
  const contents = {stop:'ARRÊT', yield:'', speed:'<small>MAXIMUM</small><b>50</b>', crosswalk:icon('pedestrian'), 'no-right':'<b>↱</b><i></i>'};
  const labels = {stop:'Red octagonal sign reading ARRÊT', yield:'Inverted white triangle with a broad red border', speed:'White sign reading MAXIMUM 50', crosswalk:'Pedestrian crossing sign', 'no-right':'Sign showing a right-turn arrow crossed out beside a red traffic light'};
  const signals = {'flash-red':'Flashing red traffic light', 'flash-amber':'Flashing yellow traffic light', 'steady-amber':'Steady yellow traffic light', 'steady-green':'Steady green traffic light'};
  if (signals[sign]) {
    return '<div class="sign-stage"><div class="study-signal ' + sign + '" role="img" aria-label="' + signals[sign] + '"><i></i><i></i><i></i></div></div>';
  }
  const newSigns = {
    'rail-lights':['Railway crossing lights flashing red','<b>×</b><span><i></i><i></i></span>'],
    work:['Orange diamond with a road work symbol', '<b>⚒</b>'],
    curve:['Yellow diamond with a curved arrow pointing up and right','<b>↱</b>'],
    'no-entry':['Red disc with a horizontal white bar',''],
    slow:['Orange triangle with a red border fixed to the back of a vehicle',''],
    'dashed-white':['Broken white line between travel lanes','<i></i>'],
    'solid-yellow':['Solid yellow line in the middle of a road','<i></i>'],
    'double-yellow':['Two solid yellow centre lines','<i></i><i></i>'],
    'bike-box':['Overhead view of a green rectangle with a white bicycle symbol between the solid white vehicle stop line and a striped crosswalk','<span class="bike-box-crosswalk"></span><span class="bike-box-marking">' + icon('bike') + '</span>'],
    'red-x':['Red X illuminated above the lane','<b>×</b>']
  };
  if (newSigns[sign]) {
    const [label, art] = newSigns[sign];
    return '<div class="sign-stage"><div class="study-sign study-' + sign + '" role="img" aria-label="' + label + '">' + art + '</div></div>';
  }
  return '<div class="sign-stage"><div class="sign-display sign-' + sign + '" role="img" aria-label="' + labels[sign] + '">' + contents[sign] + '</div></div>';
}

function scene(item, answered) {
  const markers = item.choices.map(([symbol, label, left, top], index) => '<button type="button" class="hotspot hotspot-' + symbol + (answered && item.items[0][0] === symbol ? ' correct' : '') + (answered && answered.value === label && !answered.correct ? ' wrong' : '') + '" style="--x:' + left + ';--y:' + top + '" data-answer="' + index + '" aria-label="' + safe(label) + '" title="' + safe(label) + '"' + (answered ? ' disabled' : '') + '>' + icon(symbol) + '</button>').join('');
  const keyItems = item.choices.map(([symbol]) =>
    '<li><span class="scene-key-icon hotspot-' + symbol + '">' + icon(symbol) + '</span>' + safe(hazardIconLabels[symbol]) + '</li>'
  ).join('');
  return '<div class="scene"><div class="scene-park"></div><div class="scene-road"></div><div class="scene-crosswalk"></div>' + markers +
    '</div><section class="scene-key"><h3>Icon legend</h3><ul role="list">' + keyItems + '</ul></section>';
}

function sequence(item, answered) {
  const displayed = answered ? answered.value : round.selected;
  return '<div class="sequence-selection"><p class="muted">' + (displayed.length ? 'Your order' : 'Tap each step in the order you would do it.') + '</p><ol>' + displayed.map((step) => '<li>' + safe(step) + '</li>').join('') + '</ol></div>' +
    (answered ? '' : '<div class="options">' + item.choices.map((step, index) => '<button class="option" data-step="' + index + '"' + (displayed.includes(step) ? ' disabled' : '') + '>' + safe(step) + '</button>').join('') + '</div><div class="round-actions"><button class="button secondary" data-action="undo"' + (displayed.length ? '' : ' disabled') + '>Undo last step</button><button class="button primary" data-action="check-order"' + (displayed.length === item.steps.length ? '' : ' disabled') + '>Check order</button></div>');
}

function feedback(item, answer) {
  return '<div class="feedback ' + (answer.correct ? 'right' : 'incorrect') + '" tabindex="-1" id="feedback"><strong>' + (answer.correct ? 'Correct' : 'Keep practising') + '</strong>' +
    (!answer.correct && item.steps ? '<ol>' + item.steps.map((step) => '<li>' + safe(step) + '</li>').join('') + '</ol>' : '') + '<p>' + item.reason + '</p>' + sourceLink(item.source) + '</div>';
}

function session() {
  if (!round) return title('Practice arcade','Choose an activity to start a round.') + gameList();
  if (round.done) return results();
  const {meta, items, index, answers, streak} = round;
  const item = items[index];
  const answered = answers[index];
  const isMock = meta.id === 'mock';
  const reveal = isMock ? null : answered;
  const sectionLabel = isMock ? sections.find(({id}) => id === examSection(item)).label : '';
  let interaction;
  if (item.steps) interaction = sequence(item, reveal);
  else if (item.items) interaction = scene(item, reveal);
  else interaction = (item.sign ? signArt(item.sign) : '') + '<div class="options">' + item.choices.map((option, position) => {
    const result = reveal && option === item.answer ? ' correct' : reveal && option === reveal.value ? ' wrong' : '';
    return '<button class="option' + result + (isMock && answered?.value === option ? ' selected' : '') + '" data-answer="' + position + '"' + (answered ? ' disabled' : '') + '><span>' + String.fromCharCode(65 + position) + '</span>' + safe(option) + '</button>';
  }).join('') + '</div>';
  return '<div class="round-shell"><a class="back-link" href="#games">‹ All activities</a><section class="panel round-panel"><div class="round-meta"><span class="game-icon ' + meta.tone + '">' + icon(meta.icon) + '</span><h1>' + meta.title + '</h1></div><div class="round-count"><span>Question ' + (index + 1) + ' of ' + items.length + '</span><span>' + (isMock ? sectionLabel : 'Streak ' + streak) + '</span></div><progress aria-label="Round progress" max="' + items.length + '" value="' + answers.length + '"></progress><h2>' + item.prompt + '</h2>' + interaction + (reveal ? feedback(item, reveal) : '') + (answered ? '<div class="round-actions"><button id="next" class="button primary" data-action="next">' + (index === items.length - 1 ? 'See results' : 'Next question') + '</button></div>' : '') + '</section></div>';
}

function record(value) {
  if (!round || round.done || round.answers[round.index]) return;
  const item = round.items[round.index];
  const correct = isCorrect(item,value);
  round.answers.push({value, correct});
  round.streak = correct ? round.streak + 1 : 0;
  round.bestStreak = Math.max(round.bestStreak, round.streak);
  save();
  render();
  document.querySelector('#feedback, #next')?.focus();
}

function next() {
  if (!round?.answers[round.index]) return;
  if (round.index < round.items.length - 1) {
    round.index++;
    round.selected = [];
    save();
    return render(true);
  }
  round.done = true;
  const solved = round.items.filter((item, index) => round.answers[index].correct).map((item) => item.id);
  const missed = round.items.filter((item, index) => !round.answers[index].correct).map((item) => item.id);
  const distinct = solved.filter((id) => !state.solved.includes(id));
  round.earned = distinct.length * 10;
  state.xp += round.earned;
  state.solved.push(...distinct);
  state.missed = [...new Set([...state.missed.filter((id) => !solved.includes(id)), ...missed])];
  state.bestStreak = Math.max(state.bestStreak, round.bestStreak);
  if (round.meta.id === 'mock') {
    round.sectionScores = sections.map(({id}) => {
      const items = round.items.filter((item) => examSection(item) === id);
      return {id, total:items.length, correct:items.filter((item) => solved.includes(item.id)).length};
    });
  }
  state.attempts.push({game:round.meta.id, correct:solved.length, total:round.items.length, sections:round.sectionScores});
  save();
  render(true);
}

function results() {
  const correct = round.answers.filter((answer) => answer.correct).length;
  const scorecard = round.sectionScores ? '<section class="panel section"><h2>Practice test results by section</h2><p>' +
    (round.sectionScores.every(({correct, total}) => correct / total >= .75)
      ? 'You reached the 75% practice benchmark in all three sections.'
      : 'Keep studying any section below 75%, even if your overall score is higher.') + '</p><ul class="section-scores">' +
    round.sectionScores.map(({id, correct, total}) => '<li><span>' + sections.find((section) => section.id === id).label +
      '</span><strong>' + correct + '/' + total + ' · ' + (correct / total >= .75 ? 'Benchmark met' : 'Needs practice') + '</strong></li>').join('') +
    '</ul><p class="resource-link">' + sourceLink('exam') + '</p></section>' : '';
  return '<div class="round-shell"><section class="panel result-hero"><span class="game-icon mint">' + icon('flag') + '</span><h1>Round complete</h1><p>' + round.meta.title + '</p><div class="result-score">' + correct + '<small> / ' + round.items.length + '</small></div><p>+' + round.earned + ' XP · Best streak ' + round.bestStreak + '</p><div class="round-actions">' + (round.meta.id === 'review' ? '' : '<button class="button primary" data-start="' + round.meta.id + '">Play again</button>') + reviewButton() + '<a class="button secondary" href="#progress">View progress</a></div></section>' + scorecard + '<section class="panel section"><h2>Answer review</h2><div class="review">' +
    round.items.map((item, index) => {
      const answer = round.answers[index];
      const solution = item.steps?.join(' → ') || item.items?.[0][1] || item.answer;
      return '<article><span class="' + (answer.correct ? 'review-right' : 'review-wrong') + '">' + (answer.correct ? 'Correct' : 'Review') + '</span><h3>' + item.prompt + '</h3>' + (item.sign ? signArt(item.sign) : '') + (!answer.correct ? '<p><strong>Your answer</strong> ' + safe([answer.value].flat().join(' → ')) + '</p>' : '') + '<p><strong>Correct answer</strong> ' + safe(solution) + '</p><p>' + item.reason + '</p>' + sourceLink(item.source) + '</article>';
    }).join('') + '</div></section></div>';
}

const routes = {
  dashboard,
  games:() => title('Practice arcade', 'Play focused mini-games or take a 24-question practice test.') + resumePanel() + gameList() + studyCoverage(),
  progress, practice, resources, round:session, profiles:accountPage
};

function render(focus = false) {
  const route = location.hash.slice(1);
  const page = Object.hasOwn(routes, route) ? route : 'dashboard';
  document.querySelectorAll('nav a').forEach((link) => {
    if (link.hash === '#' + (page === 'round' ? 'games' : page)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('#header-xp').textContent = state.xp + ' XP';
  accountHeader();
  const notice = !cloud.active && !storageAvailable ? '<p class="storage-warning" role="status">Browser storage is unavailable. Guest progress may be lost when this page closes.</p>' : '';
  main.innerHTML = notice + routes[page]();
  document.querySelector('.site-footer span').textContent = cloud.active ? 'Road Ready · Synced learner profile' : 'Road Ready · Guest progress saved in this browser';
  if (focus) {
    main.focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
}

main.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const {start:startId, answer, step, action, accountAction:profileAction, profile} = button.dataset;
  if (profileAction) return accountAction(profileAction).catch(showAccountError);
  if (profile) {
    button.disabled = true;
    return selectProfile(profile).catch(showAccountError).finally(() => { button.disabled = false; });
  }
  if (startId) return start(startId);
  if (!round || round.done) return;
  const item = round.items[round.index];
  if (answer !== undefined) return record(item.items ? item.choices[Number(answer)][1] : item.choices[Number(answer)]);
  if (action === 'next') return next();
  if (action === 'check-order' && round.selected.length === item.steps.length) return record([...round.selected]);
  if (step !== undefined || action === 'undo') {
    if (step !== undefined) round.selected.push(item.choices[Number(step)]);
    else round.selected.pop();
    save();
    render();
    const target = round.selected.length === item.steps.length
      ? '[data-action="check-order"]' : '[data-step]:not([disabled])';
    main.querySelector(target)?.focus();
  }
});

main.addEventListener('change', (event) => {
  const index = event.target.dataset.stage;
  if (index === undefined) return;
  state.milestones = state.milestones.filter((value) => value !== Number(index));
  if (event.target.checked) state.milestones.push(Number(index));
  save();
  render();
  main.querySelector('[data-stage="' + index + '"]')?.focus({preventScroll:true});
});

main.addEventListener('submit', (event) => {
  if (['credentials-form','profile-form'].includes(event.target.id)) {
    event.preventDefault();
    const button = event.target.querySelector('button[type="submit"]');
    button.disabled = true;
    const submit = event.target.id === 'credentials-form' ? submitCredentials : createProfile;
    submit(event.target).catch(showAccountError).finally(() => { button.disabled = false; });
    return;
  }
  if (event.target.id !== 'drive-form') return;
  event.preventDefault();
  const data = new FormData(event.target);
  const date = data.get('date');
  const minutes = Number(data.get('minutes'));
  const skill = Number(data.get('skill'));
  if (!date || date > today() || !Number.isInteger(minutes) || minutes < 1 || minutes > 600 || data.get('skill') === '' || !skills[skill]) return;
  state.drives.unshift({date, minutes, skill, notes:data.get('notes').trim()});
  save();
  render();
  const notice = document.createElement('p');
  notice.className = 'form-notice';
  notice.tabIndex = -1;
  notice.setAttribute('role', 'status');
  notice.textContent = 'Drive saved.';
  document.querySelector('#drive-form').after(notice);
  notice.focus();
});

window.addEventListener('hashchange', () => render(true));
window.addEventListener('online', () => { if (cloud.active && cloud.dirty) syncProfile(); });
render();
initAccount();
