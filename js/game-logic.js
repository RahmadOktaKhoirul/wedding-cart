/* js/game-logic.js
 * Progres cerita dan mini-game bus tiga jalur.
 * Modul murni: dapat dipakai di browser maupun diuji di Node.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module !== null && module.exports) module.exports = api;
  if (root && typeof root === 'object') root.GameLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var SAVE_KEY = 'seberang-cerita-kita:v1';
  var PROGRESS_VERSION = 1;
  var MIN_CHAPTER = 0;
  var MAX_CHAPTER = 5;
  var MAX_HEARTS = 5;
  var MAX_STEP = 0.05;

  var PHASES = [
    'chat-first', 'chat-cats', 'chat-response', 'room-explore',
    'bus-intro', 'bus-play', 'bus-finished', 'ferry-intro', 'ferry-play', 'ferry-finished', 'ferry-walk', 'ferry-dialog',
    'meet-walk', 'meet-dialog', 'proposal-intro', 'proposal-choice',
    'proposal-response', 'chapter-complete', 'ending'
  ];
  var CHAPTER_START_PHASES = ['chat-first', 'chat-cats', 'bus-intro', 'ferry-intro', 'meet-walk', 'proposal-intro'];
  var CHAPTER_PHASES = [
    ['chat-first', 'chat-response', 'room-explore'],
    ['chat-cats', 'chat-response', 'room-explore'],
    ['bus-intro', 'bus-play', 'bus-finished'],
    ['ferry-intro', 'ferry-play', 'ferry-finished'],
    ['meet-walk', 'meet-dialog'],
    ['proposal-intro', 'proposal-choice', 'proposal-response']
  ];

  var LANE_Y = [165, 225, 285];
  var BUS_X = 100;
  var BUS_WIDTH = 104;
  var BUS_HEIGHT = 58;
  var BUS_CENTER_X = 152;
  var AUTO_SPEED = 95;
  var LANE_CHANGE_SPEED = 240;
  var HEART_AHEAD = 420;
  var HEART_GAP = 230;
  var HOLE_AHEAD = 560;
  var HOLE_GAP = 280;
  var HOLE_WIDTH = 46;
  var APPROACH_DURATION = 3.4;
  var GATE_X = 760;
  var GATE_FINISH_X = 520;
  var GATE_Y = 220;
  var GATE_SCALE = 0.78;
  var VIEW_WIDTH = 640;
  var MAX_OBJECTS = 1e9;

  var BUS_LIMITS = {
    distance: [0, MAX_OBJECTS], heartX: MAX_OBJECTS,
    busY: [LANE_Y[0], LANE_Y[2]], rngState: 4294967295,
    approach: [0, 1], slow: 2
  };

  function finite(value) { return typeof value === 'number' && Number.isFinite(value); }
  function clamp(value, min, max, fallback) {
    if (!finite(value)) return fallback;
    return Math.min(max, Math.max(min, value === 0 ? 0 : value));
  }
  function integer(value, min, max, fallback) {
    if (!finite(value)) return fallback;
    return Math.floor(clamp(value, min, max, fallback));
  }
  function object(value) { return typeof value === 'object' && value !== null && !Array.isArray(value); }
  function validPhase(value) { return typeof value === 'string' && PHASES.indexOf(value) !== -1; }
  function chapterNumber(value) { return integer(value, MIN_CHAPTER, MAX_CHAPTER, MIN_CHAPTER); }
  function normalizeDt(value) { return finite(value) ? clamp(value, 0, MAX_STEP, 0) : 0; }

  function phaseForChapter(index) { return CHAPTER_START_PHASES[chapterNumber(index)]; }
  function createProgress() {
    return {
      version: PROGRESS_VERSION, started: true, chapter: 0, phase: 'chat-first',
      completed: [], unlocked: 0, done: false, chatChoice: null,
      proposalChoice: null, bus: null, ferry: null, position: null
    };
  }

  function cleanCompleted(value) {
    if (!Array.isArray(value)) return [];
    var out = [];
    for (var i = 0; i < value.length; i++) {
      if (!finite(value[i])) continue;
      var n = Math.floor(value[i]);
      if (n >= 0 && n <= 5 && out.indexOf(n) === -1) out.push(n);
    }
    return out.sort(function (a, b) { return a - b; });
  }
  function cleanChoice(value) {
    if (typeof value === 'string') {
      var text = value.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 64);
      return text.length ? text : null;
    }
    if (finite(value)) return value < 0 || value > 99 ? null : Math.floor(value);
    return null;
  }
  function cleanPosition(value, chapter) {
    if (!object(value) || !finite(value.x) || !finite(value.y)) return null;
    var position = { x: clamp(value.x, -10000, 10000, 0), y: clamp(value.y, -10000, 10000, 0) };
    if (typeof value.scene === 'string' && value.scene.trim()) position.scene = value.scene.trim().slice(0, 32);
    if (chapter === 0 || chapter === 1) {
      var allowed = chapter === 0 ? ['chat-first', 'chat-response'] : ['chat-cats', 'chat-response'];
      if (allowed.indexOf(value.returnPhase) !== -1) position.returnPhase = value.returnPhase;
    }
    return position;
  }

  function validateProgress(raw) {
    var source = object(raw) ? raw : {};
    var progress = createProgress();
    var chapter = chapterNumber(source.chapter);
    progress.chapter = chapter;
    progress.started = source.started !== false;
    progress.completed = cleanCompleted(source.completed);
    progress.unlocked = integer(source.unlocked, 0, 5, 0);
    progress.completed.forEach(function (n) { progress.unlocked = Math.max(progress.unlocked, Math.min(5, n + 1)); });
    progress.chatChoice = cleanChoice(source.chatChoice);
    progress.proposalChoice = cleanChoice(source.proposalChoice);
    progress.bus = sanitizeBusSnapshot(source.bus);
    progress.ferry = sanitizeFerrySnapshot(source.ferry);
    progress.position = cleanPosition(source.position, chapter);
    var sourcePhase = validPhase(source.phase) ? source.phase : phaseForChapter(chapter);
    var canEnd = chapter === 5 && progress.completed.indexOf(5) !== -1;
    progress.done = canEnd && (source.done === true || sourcePhase === 'ending');
    if (progress.done) progress.phase = 'ending';
    else if (sourcePhase === 'chapter-complete' && progress.completed.indexOf(chapter) !== -1) progress.phase = 'chapter-complete';
    else if (CHAPTER_PHASES[chapter].indexOf(sourcePhase) !== -1) progress.phase = sourcePhase;
    else progress.phase = phaseForChapter(chapter);
    if (progress.phase === 'bus-finished' && !(progress.bus && progress.bus.finished && progress.bus.collected.every(Boolean))) progress.phase = 'bus-intro';
    if (progress.phase === 'ferry-finished' && !(progress.ferry && progress.ferry.finished)) progress.phase = 'ferry-intro';
    if (progress.phase === 'room-explore') {
      var allowedReturn = chapter === 0 ? ['chat-first', 'chat-response'] : ['chat-cats', 'chat-response'];
      if (!progress.position) progress.position = { x: 112, y: 242, returnPhase: phaseForChapter(chapter) };
      if (allowedReturn.indexOf(progress.position.returnPhase) === -1) progress.position.returnPhase = phaseForChapter(chapter);
    }
    return progress;
  }

  function completeChapter(progress, index) {
    var next = validateProgress(progress);
    if (!finite(index)) return next;
    var chapter = Math.floor(index);
    if (chapter < 0 || chapter > 5) return next;
    next.chapter = chapter;
    if (next.completed.indexOf(chapter) === -1) next.completed.push(chapter);
    next.completed.sort(function (a, b) { return a - b; });
    next.unlocked = Math.min(5, Math.max(next.unlocked, chapter + 1));
    next.phase = chapter === 5 ? 'ending' : 'chapter-complete';
    next.done = chapter === 5 ? true : next.done;
    next.position = null;
    next.bus = null;
    next.ferry = null;
    return next;
  }
  function advanceChapter(progress) {
    var next = validateProgress(progress);
    next.chapter = Math.min(5, next.chapter + 1);
    next.phase = phaseForChapter(next.chapter);
    next.position = null;
    next.bus = null;
    next.ferry = null;
    return next;
  }

  /* Snapshot lane-based. Save dari mekanik lompat lama direset dengan aman. */
  function defaultHeart(index) {
    var lane = index % 3;
    return { x: 0, y: LANE_Y[lane], lane: lane, collected: false, active: false, index: index };
  }
  function sanitizeHeart(raw, index) {
    var fallback = defaultHeart(index);
    if (!object(raw)) return fallback;
    var lane = integer(raw.lane, 0, 2, fallback.lane);
    var collected = raw.collected === true;
    return {
      x: clamp(raw.x, -BUS_LIMITS.heartX, BUS_LIMITS.heartX, 0), y: LANE_Y[lane], lane: lane,
      collected: collected, active: collected || raw.active === true, index: index
    };
  }
  function sanitizeHole(raw, index) {
    if (!object(raw)) return null;
    var lane = integer(raw.lane, 0, 2, 0);
    return {
      x: clamp(raw.x, -MAX_OBJECTS, MAX_OBJECTS, 0), y: LANE_Y[lane], lane: lane,
      width: clamp(raw.width, 30, 80, HOLE_WIDTH), hit: raw.hit === true,
      id: typeof raw.id === 'string' ? raw.id.slice(0, 40) : 'hole-' + index
    };
  }
  function sanitizeBusSnapshot(raw) {
    if (!object(raw) || raw.controlMode !== 'lanes') return null;
    var collected = [];
    var hearts = [];
    var rawHearts = Array.isArray(raw.hearts) ? raw.hearts : [];
    for (var i = 0; i < 5; i++) {
      var heart = sanitizeHeart(rawHearts[i], i);
      heart.collected = heart.collected || (Array.isArray(raw.collected) && raw.collected[i] === true);
      heart.active = heart.active || heart.collected;
      collected.push(heart.collected);
      hearts.push(heart);
    }
    var distance = clamp(raw.distance, 0, MAX_OBJECTS, 0);
    var laneIndex = integer(raw.laneIndex, 0, 2, 1);
    var approachProgress = clamp(raw.approachProgress, 0, 1, 0);
    var enough = collected.every(Boolean);
    var approaching = enough && (raw.approaching === true || approachProgress > 0);
    var finished = enough && raw.finished === true && approachProgress >= 1;
    var holes = [];
    if (Array.isArray(raw.holes)) raw.holes.slice(0, 10).forEach(function (hole, index) { var clean = sanitizeHole(hole, index); if (clean) holes.push(clean); });
    var laneBag = Array.isArray(raw.laneBag) ? raw.laneBag.slice(0, 3).map(function (lane) { return integer(lane, 0, 2, 0); }) : [];
    return {
      version: PROGRESS_VERSION, controlMode: 'lanes', distance: distance,
      laneIndex: laneIndex, busY: clamp(raw.busY, LANE_Y[0], LANE_Y[2], LANE_Y[laneIndex]),
      collected: collected, hearts: hearts, holes: holes,
      nextHeartX: clamp(raw.nextHeartX, distance, MAX_OBJECTS, distance + HEART_AHEAD),
      nextHoleX: clamp(raw.nextHoleX, distance, MAX_OBJECTS, distance + HOLE_AHEAD),
      laneBag: laneBag, rngState: integer(raw.rngState, 0, BUS_LIMITS.rngState, 123456789),
      approaching: approaching, approachProgress: approachProgress, finished: finished,
      approachElapsed: clamp(raw.approachElapsed, 0, APPROACH_DURATION, approachProgress * APPROACH_DURATION),
      finishDistance: finite(raw.finishDistance) && raw.finishDistance >= 0 ? clamp(raw.finishDistance, 0, MAX_OBJECTS, distance) : null,
      bumps: integer(raw.bumps, 0, 1e6, 0), slow: clamp(raw.slow, 0, BUS_LIMITS.slow, 0),
      elapsed: clamp(raw.elapsed, 0, MAX_OBJECTS, 0)
    };
  }

  /* BusCourse: maju otomatis, tiga jalur, hati acak, pendekatan dermaga. */
  function BusCourse(snapshot, options) {
    var opts = options || {};
    var seed = finite(opts.seed) ? opts.seed >>> 0 : Math.floor(Math.random() * 4294967296) >>> 0;
    this.rngState = seed;
    this.controlMode = 'lanes';
    this.distance = 0;
    this.laneIndex = 1;
    this.busY = LANE_Y[1];
    this.collected = [false, false, false, false, false];
    this.hearts = [0, 1, 2, 3, 4].map(defaultHeart);
    this.holes = [];
    this.laneBag = [];
    this.nextHeartX = HEART_AHEAD;
    this.nextHoleX = HOLE_AHEAD;
    this.approaching = false;
    this.approachProgress = 0;
    this.approachElapsed = 0;
    this.finished = false;
    this.finishDistance = null;
    this.bumps = 0;
    this.slow = 0;
    this.elapsed = 0;
    if (snapshot !== null && snapshot !== undefined) this.restore(snapshot);
    if (this.hearts.every(function (heart) { return !heart.active; }) && !this.approaching && !this.finished) {
      this._ensureHearts();
      this._ensureHoles();
    }
  }

  BusCourse.prototype._random = function () {
    this.rngState = (this.rngState + 0x6D2B79F5) >>> 0;
    var t = this.rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  BusCourse.prototype._randomLane = function () {
    if (!this.laneBag.length) {
      this.laneBag = [0, 1, 2];
      for (var i = 2; i > 0; i--) {
        var j = Math.floor(this._random() * (i + 1));
        var temp = this.laneBag[i]; this.laneBag[i] = this.laneBag[j]; this.laneBag[j] = temp;
      }
    }
    return this.laneBag.pop();
  };
  BusCourse.prototype.collectedCount = function () {
    return this.collected.filter(function (value) { return value === true; }).length;
  };
  BusCourse.prototype.setLane = function (index) {
    if (this.approaching || this.finished) return false;
    var lane = integer(index, 0, 2, this.laneIndex);
    if (lane === this.laneIndex) return false;
    this.laneIndex = lane;
    return true;
  };
  BusCourse.prototype.changeLane = function (delta) { return this.setLane(this.laneIndex + (delta < 0 ? -1 : 1)); };
  BusCourse.prototype.moveUp = function () { return this.changeLane(-1); };
  BusCourse.prototype.moveDown = function () { return this.changeLane(1); };
  BusCourse.prototype.isChangingLane = function () { return Math.abs(this.busY - LANE_Y[this.laneIndex]) > 0.5; };

  BusCourse.prototype._spawnHeart = function (slot, x) {
    var lane = this._randomLane();
    this.hearts[slot] = { x: x, y: LANE_Y[lane], lane: lane, active: true, collected: false, index: slot };
    this.nextHeartX = Math.max(this.nextHeartX, x + HEART_GAP + this._random() * 90);
  };
  BusCourse.prototype._ensureHearts = function () {
    if (this.approaching || this.finished) return;
    var remaining = 5 - this.collectedCount();
    var target = Math.min(3, remaining);
    var active = this.hearts.filter(function (heart) { return heart.active && !heart.collected; }).length;
    for (var slot = 0; slot < 5 && active < target; slot++) {
      if (this.collected[slot] || this.hearts[slot].active) continue;
      var x = Math.max(this.nextHeartX, this.distance + HEART_AHEAD + this._random() * 90);
      this._spawnHeart(slot, x);
      active++;
    }
  };
  BusCourse.prototype._spawnHole = function (x) {
    var lane = this._randomLane();
    var unsafe = this.hearts.some(function (heart) { return heart.active && !heart.collected && heart.lane === lane && Math.abs(heart.x - x) < 140; });
    if (unsafe) lane = (lane + 1 + Math.floor(this._random() * 2)) % 3;
    this.holes.push({ x: x, y: LANE_Y[lane], lane: lane, width: HOLE_WIDTH, hit: false, id: Math.round(x) + ':' + lane });
    this.nextHoleX = Math.max(this.nextHoleX, x + HOLE_GAP + this._random() * 100);
  };
  BusCourse.prototype._ensureHoles = function () {
    this.holes = this.holes.filter(function (hole) { return hole.x - this.distance > -110; }, this);
    if (this.approaching || this.finished) return;
    while (this.holes.length < 4) {
      var x = Math.max(this.nextHoleX, this.distance + HOLE_AHEAD + this._random() * 100);
      this._spawnHole(x);
    }
  };
  BusCourse.prototype._collectHearts = function () {
    var centerX = this.getBusX() + BUS_WIDTH / 2;
    for (var i = 0; i < 5; i++) {
      var heart = this.hearts[i];
      if (!heart.active || heart.collected) continue;
      if (Math.abs(heart.x - this.distance - centerX) < 45 && Math.abs(this.busY - heart.y) < 24) {
        heart.collected = true;
        this.collected[i] = true;
      }
    }
  };
  BusCourse.prototype._respawnMissedHearts = function () {
    for (var i = 0; i < 5; i++) {
      var heart = this.hearts[i];
      if (!heart.active || heart.collected || heart.x - this.distance > -90) continue;
      var lane = this._randomLane();
      heart.lane = lane; heart.y = LANE_Y[lane];
      heart.x = this.distance + 520 + this._random() * 180;
      this.nextHeartX = Math.max(this.nextHeartX, heart.x + HEART_GAP);
    }
  };
  BusCourse.prototype._checkHoles = function () {
    var centerX = this.getBusX() + BUS_WIDTH / 2;
    for (var i = 0; i < this.holes.length; i++) {
      var hole = this.holes[i];
      if (hole.hit || Math.abs(hole.x - this.distance - centerX) >= 43 || Math.abs(this.busY - hole.y) >= 24) continue;
      hole.hit = true; this.bumps++; this.slow = 0.45;
    }
  };
  BusCourse.prototype._startApproach = function () {
    this.approaching = true;
    this.approachProgress = 0;
    this.approachElapsed = 0;
    this.laneIndex = 0;
    this.holes = [];
    this.hearts.forEach(function (heart) { if (!heart.collected) heart.active = false; });
    this.slow = 0;
  };
  BusCourse.prototype.step = function (dt) {
    var delta = normalizeDt(dt);
    if (!delta || this.finished) return this;
    this.elapsed += delta;
    this.slow = Math.max(0, this.slow - delta);
    var targetY = LANE_Y[this.laneIndex];
    var difference = targetY - this.busY;
    this.busY += Math.sign(difference) * Math.min(Math.abs(difference), LANE_CHANGE_SPEED * delta);
    if (this.approaching) {
      this.approachElapsed += delta;
      this.approachProgress = Math.min(1, this.approachProgress + delta / APPROACH_DURATION);
      this.distance += AUTO_SPEED * 1.6 * delta;
      if (this.approachProgress >= 1) {
        this.finished = true; this.finishDistance = this.distance; this.busY = LANE_Y[0]; this.slow = 0;
      }
      return this;
    }
    this.distance += AUTO_SPEED * (this.slow > 0 ? 0.55 : 1) * delta;
    this._collectHearts();
    this._respawnMissedHearts();
    if (this.collectedCount() >= 5) this._startApproach();
    else {
      this._checkHoles();
      this._ensureHearts();
      this._ensureHoles();
    }
    return this;
  };
  BusCourse.prototype.getBusX = function () {
    var p = this.approachProgress;
    return BUS_X + 320 * p * p * (3 - 2 * p);
  };
  BusCourse.prototype.getVisibleHearts = function () {
    var distance = this.distance;
    return this.hearts.map(function (heart, index) {
      return { x: heart.x - distance, y: LANE_Y[heart.lane], lane: heart.lane, collected: heart.collected, active: heart.active, index: index };
    });
  };
  BusCourse.prototype.getVisibleHoles = function () {
    var distance = this.distance;
    return this.holes.map(function (hole) { return { x: hole.x - distance, y: LANE_Y[hole.lane], lane: hole.lane, width: hole.width, hit: hole.hit }; });
  };
  BusCourse.prototype.getGate = function () {
    var p = this.approachProgress;
    var ease = p * p * (3 - 2 * p);
    var visible = this.approaching || this.finished;
    return {
      x: visible ? GATE_X + (GATE_FINISH_X - GATE_X) * ease : GATE_X,
      y: GATE_Y, scale: GATE_SCALE, visible: visible,
      barrierOpen: this.finished ? 1 : clamp((p - 0.1) / 0.6, 0, 1, 0),
      arrived: this.finished, approachProgress: p
    };
  };
  BusCourse.prototype.getFinish = function () { return this.getGate(); };
  BusCourse.prototype.snapshot = function () {
    return {
      version: PROGRESS_VERSION, controlMode: 'lanes', distance: this.distance,
      laneIndex: this.laneIndex, busY: this.busY, collected: this.collected.slice(),
      hearts: this.hearts.map(function (heart) { return { x: heart.x, y: LANE_Y[heart.lane], lane: heart.lane, active: heart.active, collected: heart.collected, index: heart.index }; }),
      holes: this.holes.map(function (hole) { return { x: hole.x, y: LANE_Y[hole.lane], lane: hole.lane, width: hole.width, hit: hole.hit, id: hole.id }; }),
      nextHeartX: this.nextHeartX, nextHoleX: this.nextHoleX, laneBag: this.laneBag.slice(), rngState: this.rngState,
      approaching: this.approaching, approachProgress: this.approachProgress, approachElapsed: this.approachElapsed,
      finished: this.finished, finishDistance: this.finishDistance, bumps: this.bumps, slow: this.slow, elapsed: this.elapsed
    };
  };
  BusCourse.prototype.restore = function (snapshot) {
    var clean = sanitizeBusSnapshot(snapshot);
    if (!clean) return this;
    Object.keys(clean).forEach(function (key) { this[key] = clean[key]; }, this);
    return this;
  };

  /* Gameplay kapal: runner tiga jalur di laut, finis berdasarkan jarak. */
  var FERRY_LANES_X = [200, 320, 440];
  var BOAT_Y = 286;
  var BOAT_WIDTH = 48;
  var BOAT_HEIGHT = 76;
  var FERRY_SPEED = 95;
  var ROUTE_LENGTH = 1800;
  var LAND_START = 1296;
  var DOCK_DURATION = 3;
  var FERRY_HEART_COUNT = 7;
  var FERRY_LIMITS = { distance: [0, MAX_OBJECTS], x: [FERRY_LANES_X[0], FERRY_LANES_X[2]], boatY: [130, 300] };

  function sanitizeFerrySnapshot(raw) {
    if (!object(raw) || raw.controlMode !== 'ferry-runner') return null;
    var distance = clamp(raw.distance, 0, MAX_OBJECTS, 0);
    var laneIndex = integer(raw.laneIndex, 0, 2, 1);
    var hearts = [];
    if (Array.isArray(raw.hearts)) raw.hearts.slice(0, 12).forEach(function (heart, index) {
      if (!object(heart)) return;
      var lane = integer(heart.lane, 0, 2, index % 3);
      hearts.push({
        at: clamp(heart.at, -MAX_OBJECTS, MAX_OBJECTS, distance + 300), lane: lane,
        x: FERRY_LANES_X[lane], active: heart.active === true, collected: heart.collected === true, index: index
      });
    });
    var obstacles = [];
    if (Array.isArray(raw.obstacles)) raw.obstacles.slice(0, 15).forEach(function (obstacle) {
      if (!object(obstacle)) return;
      var lane = integer(obstacle.lane, 0, 2, 0);
      obstacles.push({
        at: clamp(obstacle.at, -MAX_OBJECTS, MAX_OBJECTS, distance + 400), lane: lane,
        kind: obstacle.kind === 'island' ? 'island' : 'rock', hit: obstacle.hit === true
      });
    });
    var dockProgress = clamp(raw.dockProgress, 0, 1, 0);
    var docking = (raw.docking === true || raw.finished === true) && distance >= ROUTE_LENGTH;
    if (!docking) dockProgress = 0;
    return {
      version: PROGRESS_VERSION, controlMode: 'ferry-runner', distance: distance,
      laneIndex: laneIndex, boatX: clamp(raw.boatX, FERRY_LIMITS.x[0], FERRY_LIMITS.x[1], FERRY_LANES_X[laneIndex]),
      boatY: clamp(raw.boatY, FERRY_LIMITS.boatY[0], FERRY_LIMITS.boatY[1], BOAT_Y),
      hearts: hearts, obstacles: obstacles, heartsCollected: integer(raw.heartsCollected, 0, 99, hearts.filter(function (h) { return h.collected; }).length),
      nextHeartAt: clamp(raw.nextHeartAt, -MAX_OBJECTS, MAX_OBJECTS, distance + 300),
      nextObstacleAt: clamp(raw.nextObstacleAt, distance, MAX_OBJECTS, distance + 400),
      laneBag: Array.isArray(raw.laneBag) ? raw.laneBag.slice(0, 3).map(function (lane) { return integer(lane, 0, 2, 0); }) : [],
      rngState: integer(raw.rngState, 0, 4294967295, 246813579),
      docking: docking, dockProgress: dockProgress, finished: raw.finished === true && docking && dockProgress >= 1,
      boatStartX: clamp(raw.boatStartX, FERRY_LIMITS.x[0], FERRY_LIMITS.x[1], FERRY_LANES_X[laneIndex]),
      boatStartY: clamp(raw.boatStartY, FERRY_LIMITS.boatY[0], FERRY_LIMITS.boatY[1], BOAT_Y),
      bumps: integer(raw.bumps, 0, 1e6, 0), slow: clamp(raw.slow, 0, 2, 0), elapsed: clamp(raw.elapsed, 0, MAX_OBJECTS, 0)
    };
  }

  function FerryCourse(snapshot, options) {
    var opts = options || {};
    this.rngState = finite(opts.seed) ? opts.seed >>> 0 : Math.floor(Math.random() * 4294967296) >>> 0;
    this.controlMode = 'ferry-runner';
    this.routeLength = ROUTE_LENGTH;
    this.landStart = LAND_START;
    this.distance = 0;
    this.laneIndex = 1;
    this.boatX = FERRY_LANES_X[1];
    this.boatY = BOAT_Y;
    this.hearts = [];
    this.obstacles = [];
    this.heartsCollected = 0;
    this.nextHeartAt = 220;
    this.nextObstacleAt = 330;
    this.laneBag = [];
    this.docking = false;
    this.dockProgress = 0;
    this.finished = false;
    this.boatStartX = this.boatX;
    this.boatStartY = this.boatY;
    this.bumps = 0;
    this.slow = 0;
    this.elapsed = 0;
    if (snapshot !== null && snapshot !== undefined) this.restore(snapshot);
    if (!this.hearts.length && !this.docking && !this.finished) this._createHearts();
    if (!this.obstacles.length && !this.docking && !this.finished) this._ensureObstacles();
  }
  FerryCourse.prototype._random = function () {
    this.rngState = (this.rngState + 0x6D2B79F5) >>> 0;
    var t = this.rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  FerryCourse.prototype._randomLane = function () {
    if (!this.laneBag.length) {
      this.laneBag = [0, 1, 2];
      for (var i = 2; i > 0; i--) {
        var j = Math.floor(this._random() * (i + 1));
        var temp = this.laneBag[i]; this.laneBag[i] = this.laneBag[j]; this.laneBag[j] = temp;
      }
    }
    return this.laneBag.pop();
  };
  FerryCourse.prototype._createHearts = function () {
    var at = 220;
    for (var i = 0; i < FERRY_HEART_COUNT; i++) {
      var lane = this._randomLane();
      at += this._random() * 60;
      this.hearts.push({ at: at, lane: lane, x: FERRY_LANES_X[lane], active: true, collected: false, index: i });
      at += 210;
    }
    this.nextHeartAt = at;
  };
  FerryCourse.prototype._spawnObstacle = function (at) {
    var lane = this._randomLane();
    var unsafe = this.hearts.some(function (heart) { return heart.active && !heart.collected && heart.lane === lane && Math.abs(heart.at - at) < 120; });
    if (unsafe) lane = (lane + 1 + Math.floor(this._random() * 2)) % 3;
    this.obstacles.push({ at: at, lane: lane, kind: this._random() < 0.6 ? 'rock' : 'island', hit: false });
    this.nextObstacleAt = at + 190 + this._random() * 90;
  };
  FerryCourse.prototype._ensureObstacles = function () {
    this.obstacles = this.obstacles.filter(function (obstacle) { return obstacle.at - this.distance > -100; }, this);
    if (this.docking || this.finished) return;
    while (this.nextObstacleAt < this.distance + 500 && this.nextObstacleAt < ROUTE_LENGTH + 50) {
      this._spawnObstacle(this.nextObstacleAt);
    }
  };
  FerryCourse.prototype.setLane = function (index) {
    if (this.docking || this.finished) return false;
    var lane = integer(index, 0, 2, this.laneIndex);
    if (lane === this.laneIndex) return false;
    this.laneIndex = lane;
    return true;
  };
  FerryCourse.prototype.changeLane = function (delta) { return this.setLane(this.laneIndex + (delta < 0 ? -1 : 1)); };
  FerryCourse.prototype.moveLeft = function () { return this.changeLane(-1); };
  FerryCourse.prototype.moveRight = function () { return this.changeLane(1); };
  FerryCourse.prototype.isChangingLane = function () { return Math.abs(this.boatX - FERRY_LANES_X[this.laneIndex]) > 0.5; };
  FerryCourse.prototype._collectHearts = function () {
    for (var i = 0; i < this.hearts.length; i++) {
      var heart = this.hearts[i];
      if (!heart.active || heart.collected) continue;
      if (Math.abs(heart.at - this.distance) < 32 && Math.abs(this.boatX - FERRY_LANES_X[heart.lane]) < 40) {
        heart.collected = true; this.heartsCollected++;
      }
    }
  };
  FerryCourse.prototype._checkObstacles = function () {
    for (var i = 0; i < this.obstacles.length; i++) {
      var obstacle = this.obstacles[i];
      if (obstacle.hit || Math.abs(obstacle.at - this.distance) >= 34 || Math.abs(this.boatX - FERRY_LANES_X[obstacle.lane]) >= 38) continue;
      obstacle.hit = true; this.bumps++; this.slow = 0.45;
    }
  };
  FerryCourse.prototype._startDocking = function () {
    this.docking = true;
    this.dockProgress = 0;
    this.boatStartX = this.boatX;
    this.boatStartY = this.boatY;
    this.obstacles = [];
    this.hearts.forEach(function (heart) { if (!heart.collected) heart.active = false; });
    this.slow = 0;
  };
  FerryCourse.prototype.step = function (dt) {
    var delta = normalizeDt(dt);
    if (!delta || this.finished) return this;
    this.elapsed += delta;
    this.slow = Math.max(0, this.slow - delta);
    if (this.docking) {
      this.dockProgress = Math.min(1, this.dockProgress + delta / DOCK_DURATION);
      var p = this.dockProgress, ease = p * p * (3 - 2 * p);
      this.boatX = this.boatStartX + (320 - this.boatStartX) * ease;
      this.boatY = this.boatStartY + (180 - this.boatStartY) * ease;
      if (this.dockProgress >= 1) { this.finished = true; this.distance = ROUTE_LENGTH; }
      return this;
    }
    var targetX = FERRY_LANES_X[this.laneIndex];
    var difference = targetX - this.boatX;
    this.boatX += Math.sign(difference) * Math.min(Math.abs(difference), 300 * delta);
    this.distance += FERRY_SPEED * (this.slow > 0 ? 0.6 : 1) * delta;
    this.hearts.forEach(function (heart) { if (!heart.collected && heart.at - this.distance < -90) heart.active = false; }, this);
    this._collectHearts();
    this._checkObstacles();
    if (this.distance >= ROUTE_LENGTH) {
      this.distance = ROUTE_LENGTH;
      this._startDocking();
    } else this._ensureObstacles();
    return this;
  };
  FerryCourse.prototype.getBoat = function () {
    return { x: this.boatX, y: this.boatY, laneIndex: this.laneIndex, changing: this.isChangingLane(), docking: this.docking, dockProgress: this.dockProgress, finished: this.finished };
  };
  FerryCourse.prototype.getVisibleHearts = function () {
    var distance = this.distance;
    return this.hearts.map(function (heart, index) { return { x: FERRY_LANES_X[heart.lane], y: BOAT_Y - (heart.at - distance), lane: heart.lane, active: heart.active, collected: heart.collected, index: index }; });
  };
  FerryCourse.prototype.getVisibleObstacles = function () {
    var distance = this.distance;
    return this.obstacles.map(function (obstacle) { return { x: FERRY_LANES_X[obstacle.lane], y: BOAT_Y - (obstacle.at - distance), lane: obstacle.lane, kind: obstacle.kind, hit: obstacle.hit }; });
  };
  FerryCourse.prototype._landProgress = function () {
    if (this.docking || this.finished) return 1;
    return clamp((this.distance - LAND_START) / (ROUTE_LENGTH - LAND_START), 0, 1, 0);
  };
  FerryCourse.prototype.getIsland = function () {
    var visible = this.distance >= LAND_START || this.docking || this.finished;
    var p = this._landProgress();
    return { visible: visible, x: 320, y: -180 + 280 * p, scale: 0.7 + 0.3 * p, landProgress: p, dockX: 320, dockY: 180, dockProgress: this.dockProgress, arrived: this.finished };
  };
  FerryCourse.prototype.snapshot = function () {
    return {
      version: PROGRESS_VERSION, controlMode: 'ferry-runner', distance: this.distance,
      laneIndex: this.laneIndex, boatX: this.boatX, boatY: this.boatY, heartsCollected: this.heartsCollected,
      hearts: this.hearts.map(function (heart, index) { return { at: heart.at, lane: heart.lane, x: FERRY_LANES_X[heart.lane], active: heart.active, collected: heart.collected, index: index }; }),
      obstacles: this.obstacles.map(function (obstacle) { return { at: obstacle.at, lane: obstacle.lane, kind: obstacle.kind, hit: obstacle.hit }; }),
      nextHeartAt: this.nextHeartAt, nextObstacleAt: this.nextObstacleAt, laneBag: this.laneBag.slice(), rngState: this.rngState,
      docking: this.docking, dockProgress: this.dockProgress, finished: this.finished,
      boatStartX: this.boatStartX, boatStartY: this.boatStartY, bumps: this.bumps, slow: this.slow, elapsed: this.elapsed
    };
  };
  FerryCourse.prototype.restore = function (snapshot) {
    var clean = sanitizeFerrySnapshot(snapshot);
    if (!clean) return this;
    Object.keys(clean).forEach(function (key) { this[key] = clean[key]; }, this);
    return this;
  };

  var FERRY_CONFIG = {
    laneX: FERRY_LANES_X.slice(), laneCount: 3, boatY: BOAT_Y, boatWidth: BOAT_WIDTH, boatHeight: BOAT_HEIGHT,
    autoSpeed: FERRY_SPEED, routeLength: ROUTE_LENGTH, landStart: LAND_START, dockDuration: DOCK_DURATION,
    heartCount: FERRY_HEART_COUNT, obstacleWidth: 58, obstacleHeight: 44
  };

  var BUS_CONFIG = {
    busX: BUS_X, busWidth: BUS_WIDTH, busHeight: BUS_HEIGHT, centerX: BUS_CENTER_X,
    laneY: LANE_Y.slice(), laneCount: 3, laneChangeSpeed: LANE_CHANGE_SPEED,
    roadTop: 130, roadBottom: 320, autoSpeed: AUTO_SPEED,
    slowFactor: 0.55, slowDuration: 0.45, maxStep: MAX_STEP,
    heartAhead: HEART_AHEAD, heartGap: HEART_GAP, holeAhead: HOLE_AHEAD, holeGap: HOLE_GAP, holeWidth: HOLE_WIDTH,
    approachDuration: APPROACH_DURATION, gateX: GATE_X, gateFinishX: GATE_FINISH_X, gateY: GATE_Y, gateScale: GATE_SCALE
  };
  var ATTENDANCE_VALUES = ['hadir', 'ragu', 'tidak'];

  function buildRsvpDoc(input) {
    var name = String(input && input.name != null ? input.name : '').trim().slice(0, 40);
    var message = String(input && input.message != null ? input.message : '').trim().slice(0, 240);
    if (!name || !message) return null;
    var attendance = ATTENDANCE_VALUES.indexOf(input && input.attendance) >= 0 ? input.attendance : 'hadir';
    var timestamp = input && typeof input.timestamp === 'number' && isFinite(input.timestamp) ? input.timestamp : Date.now();
    return { name: name, message: message, attendance: attendance, createdAt: Math.round(timestamp), source: 'invitation' };
  }

  function mergeWishes(local, cloud) {
    var combined = [];
    var seen = Object.create(null);
    function push(list) {
      (list || []).forEach(function (wish) {
        if (!wish || typeof wish.name !== 'string' || typeof wish.message !== 'string') return;
        var key = wish.name + '::' + wish.message;
        if (seen[key]) return;
        seen[key] = true;
        combined.push(wish);
      });
    }
    push(local);
    push(cloud);
    combined.sort(function (a, b) {
      var av = typeof a.createdAt === 'number' ? a.createdAt : 0;
      var bv = typeof b.createdAt === 'number' ? b.createdAt : 0;
      return bv - av;
    });
    return combined;
  }

  function toWaNumber(raw) {
    var digits = String(raw == null ? '' : raw).replace(/\D/g, '');
    if (!digits) return '';
    if (digits.indexOf('62') === 0) return digits;
    if (digits.indexOf('0') === 0) return '62' + digits.slice(1);
    if (digits.indexOf('8') === 0) return '62' + digits;
    return digits;
  }

  function renderTemplate(template, name, link) {
    return String(template == null ? '' : template)
      .split('{NAMA}').join(String(name == null ? '' : name))
      .split('{LINK}').join(String(link == null ? '' : link));
  }

  function parseBulkGuests(text) {
    var rows = [];
    String(text == null ? '' : text).split('\n').forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var parts = trimmed.split('|');
      var name = (parts[0] || '').trim();
      if (!name) return;
      rows.push({ name: name.slice(0, 40), phone: (parts[1] || '').trim().slice(0, 25) });
    });
    return rows;
  }

  function defaultBroadcastTemplate(config) {
    var c = config || {};
    var bride = (c.couple && c.couple.bride && c.couple.bride.short) || 'Renata';
    var groom = (c.couple && c.couple.groom && c.couple.groom.short) || 'Rahmad';
    var dateLine = '';
    var iso = c.meta && c.meta.premiereDate;
    if (typeof iso === 'string') {
      var m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) dateLine = m[3] + ' . ' + m[2] + ' . ' + m[1];
    }
    if (!dateLine && c.meta && c.meta.premiereLabel) dateLine = String(c.meta.premiereLabel);
    return [
      'Assalamualaikum Wr. Wb.',
      '',
      'Kepada Yth. Bapak/Ibu/Saudara/i ',
      '*{NAMA}*',
      '',
      'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:',
      '',
      '*' + bride + ' & ' + groom + '*',
      dateLine,
      '',
      'Berikut link undangan kami, untuk info lengkap dan detail acara bisa kunjungi : ',
      '{LINK}',
      '',
      'Kehadiran serta doa restu dari Bapak/Ibu/Saudara/i merupakan suatu kebahagiaan bagi kami.',
      'Atas perhatiannya kami ucapkan terimakasih.',
      '',
      'Wassalamualaikum Warahmatullahi Wabarakatuh'
    ].join('\n');
  }

  return {
    SAVE_KEY: SAVE_KEY, MAX_HEARTS: MAX_HEARTS, createProgress: createProgress,
    validateProgress: validateProgress, completeChapter: completeChapter, advanceChapter: advanceChapter,
    phaseForChapter: phaseForChapter, BusCourse: BusCourse, FerryCourse: FerryCourse,
    PROGRESS_VERSION: PROGRESS_VERSION, PHASES: PHASES.slice(), CHAPTER_START_PHASES: CHAPTER_START_PHASES.slice(),
    MIN_CHAPTER: MIN_CHAPTER, MAX_CHAPTER: MAX_CHAPTER, CHAPTER_COUNT: 6,
    BUS_CONFIG: BUS_CONFIG, FERRY_CONFIG: FERRY_CONFIG, isValidPhase: validPhase, sanitizeBusSnapshot: sanitizeBusSnapshot, sanitizeFerrySnapshot: sanitizeFerrySnapshot,
    buildRsvpDoc: buildRsvpDoc, mergeWishes: mergeWishes,
    toWaNumber: toWaNumber, renderTemplate: renderTemplate, parseBulkGuests: parseBulkGuests, defaultBroadcastTemplate: defaultBroadcastTemplate
  };
});
