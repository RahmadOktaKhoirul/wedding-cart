(function () {
  'use strict';
  const Logic = window.GameLogic;
  const UI = window.GameUI;
  const Story = window.GameStory;
  const Art = window.PixelArt;
  const icon = UI.icon;
  const escape = UI.escape;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const movementPhases = new Set(['meet-walk', 'room-explore']);
  const RSVP_SAVE_KEY = 'seberang-cerita-kita:rsvp-v1';
  const ROTATE_TIP_KEY = 'seberang-cerita-kita:rotate-tip';

  class StoryGameApp {
    constructor() {
      this.story = Story;
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.stage = document.getElementById('game-stage');
      this.overlay = document.getElementById('stage-overlay');
      this.hud = document.getElementById('scene-hud');
      this.hint = document.getElementById('interaction-hint');
      this.toastElement = document.getElementById('scene-toast');
      this.touchControls = document.getElementById('touch-controls');
      this.modal = document.getElementById('game-modal');
      this.modalContent = document.getElementById('modal-content');
      this.invitation = document.getElementById('invitation-overlay');
      this.invitationCanvas = document.getElementById('invitation-canvas');
      this.invitationIntro = document.getElementById('invitation-intro');
      this.invitationLetter = document.getElementById('invitation-letter');
      this.invitationOpen = false;
      this.invitationOpenedOnce = false;
      this.rsvpForm = document.getElementById('rsvp-form');
      this.rsvpName = document.getElementById('rsvp-name');
      this.rsvpMessage = document.getElementById('rsvp-message');
      this.wishList = document.getElementById('wish-list');
      this.wishes = [];
      this.cloudWishes = [];
      this.rsvpCloudMode = 'auto';
      this.attendanceLabels = { hadir: 'Hadir', ragu: 'Masih Ragu', tidak: 'Tidak Hadir' };
      this._firebasePromise = null;
      this.audio = new window.CozyAudio();
      this.mode = 'menu';
      this.progress = null;
      this.savedProgress = null;
      this.storageAvailable = true;
      this.paused = false;
      this.bus = null;
      this.ferry = null;
      this.player = { x: 200, y: 260, direction: 'down', moving: false };
      this.renata = { x: 490, y: 220 };
      this.meetingStep = 0;
      this.destination = null;
      this.keys = new Set();
      this.touchDirection = null;
      this.time = 0;
      this.lastFrame = 0;
      this.saveTimer = 0;
      this.toastTimer = 0;
      this.particles = [];
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.modalReturnFocus = null;
      this.busHeartCount = -1;
      this.returnChatPhase = 'chat-first';
      this.bokuPetTimer = 0;
      this.bokuPetCount = 0;
      this.lastBusLane = -1;
      this.lastBusApproach = false;
      this.ferryHeartCount = -1;
      this.lastFerryLane = -1;
      this.lastFerryDocking = false;
      this.lastFerryPercent = -1;
      this.replyPending = false;
      this.replyTimer = 0;
      this.messageEntrance = 0;
      this.bindEvents();
      this.loadProgress();
      UI.drawPortraits(document);
      this.render();
      this.initInvitation();
      this.frame = this.frame.bind(this);
      window.requestAnimationFrame(this.frame);
    }

    get chapter() { return this.progress ? this.story.chapters[this.progress.chapter] : null; }
    get phase() { return this.mode === 'menu' ? 'menu' : this.progress ? this.progress.phase : 'menu'; }
    get viewProgress() { return this.mode === 'menu' ? this.savedProgress : this.progress; }

    bindEvents() {
      document.addEventListener('click', event => {
        const control = event.target.closest('button[data-action]');
        if (!control || control.disabled) return;
        this.handleAction(control.dataset.action, control);
      });
      document.getElementById('guide-button').addEventListener('click', () => this.openGuide());
      document.getElementById('help-small').addEventListener('click', () => this.openGuide());
      document.getElementById('album-button').addEventListener('click', () => this.openAlbum());
      document.getElementById('sound-button').addEventListener('click', () => this.toggleSound());
      document.getElementById('story-notes-button').addEventListener('click', () => this.openStoryNotes());
      document.getElementById('brand-home').addEventListener('click', () => this.showMenu());
      document.getElementById('pause-button').addEventListener('click', () => this.togglePause());
      document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
      this.modal.addEventListener('close', () => {
        this.keys.clear();
        this.touchDirection = null;
        this.audio.setPaused(this.paused || document.hidden);
        if (this.modalReturnFocus && this.modalReturnFocus.isConnected && !this.modalReturnFocus.hidden) {
          this.modalReturnFocus.focus({ preventScroll: true });
        } else if (this.mode === 'playing') {
          this.canvas.focus({ preventScroll: true });
        }
      });
      this.modal.addEventListener('click', event => {
        if (event.target !== this.modal) return;
        const rect = this.modal.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) this.closeModal();
      });
      this.hint.addEventListener('click', () => this.interact());
      this.canvas.addEventListener('pointerdown', event => this.onCanvasPointer(event));
      window.addEventListener('keydown', event => this.onKeyDown(event));
      window.addEventListener('keyup', event => this.keys.delete(event.code));
      window.addEventListener('blur', () => this.clearInput());
      document.addEventListener('visibilitychange', () => {
        this.clearInput();
        if (document.hidden && this.mode === 'playing' && !this.paused && !this.modal.open) {
          this.paused = true;
          this.render();
        }
        this.audio.setPaused(this.paused || this.modal.open || document.hidden);
        if (document.hidden) this.saveProgress();
      });
      window.addEventListener('beforeunload', () => this.saveProgress());
      window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => { this.reducedMotion = event.matches; });
      this.touchControls.querySelectorAll('[data-direction]').forEach(button => {
        button.addEventListener('pointerdown', event => {
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          this.touchDirection = button.dataset.direction;
          this.destination = null;
        });
        const release = () => { if (this.touchDirection === button.dataset.direction) this.touchDirection = null; };
        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
        button.addEventListener('lostpointercapture', release);
      });
      document.getElementById('touch-action').addEventListener('click', () => this.interact());
      document.getElementById('bus-lane-up').addEventListener('click', () => this.changeBusLane(-1));
      document.getElementById('bus-lane-down').addEventListener('click', () => this.changeBusLane(1));
      document.getElementById('ferry-lane-left').addEventListener('click', () => this.changeFerryLane(-1));
      document.getElementById('ferry-lane-right').addEventListener('click', () => this.changeFerryLane(1));
      this.rsvpForm?.addEventListener('submit', event => this.submitWish(event));
      document.getElementById('gift-list')?.addEventListener('click', event => {
        const button = event.target.closest('button[data-copy]');
        if (button) this.handleGiftCopy(button);
      });
      document.getElementById('rotate-tip-close')?.addEventListener('click', () => {
        try { window.localStorage.setItem(ROTATE_TIP_KEY, 'dismissed'); } catch (error) { /* abaikan */ }
        this.updateRotateTip();
      });
      window.matchMedia('(orientation: portrait)').addEventListener('change', () => this.updateRotateTip());
    }

    clearInput() { this.keys.clear(); this.touchDirection = null; this.player.moving = false; }

    loadProgress() {
      try {
        const raw = localStorage.getItem(Logic.SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.started) this.savedProgress = Logic.validateProgress(parsed);
        }
      } catch (_) { this.storageAvailable = false; }
    }

    saveProgress() {
      if (!this.progress || this.mode === 'menu') return;
      if (this.bus && this.progress.chapter === 2) this.progress.bus = this.bus.snapshot();
      if (this.ferry && this.progress.chapter === 3) this.progress.ferry = this.ferry.snapshot();
      if (this.phase === 'room-explore') this.progress.position = { x: this.player.x, y: this.player.y, returnPhase: this.returnChatPhase };
      else if (movementPhases.has(this.phase)) this.progress.position = { x: this.player.x, y: this.player.y };
      try {
        localStorage.setItem(Logic.SAVE_KEY, JSON.stringify(this.progress));
        this.savedProgress = Logic.validateProgress(this.progress);
        this.storageAvailable = true;
      } catch (_) {
        this.storageAvailable = false;
        this.savedProgress = Logic.validateProgress(this.progress);
      }
    }

    showMenu() {
      this.saveProgress();
      this.mode = 'menu';
      this.progress = null;
      this.bus = null;
      this.ferry = null;
      this.paused = false;
      this.destination = null;
      this.particles = [];
      this.clearInput();
      this.audio.setPaused(false);
      this.toastElement.hidden = true;
      this.render();
    }

    beginNewGame() {
      this.replyPending = false;
      this.replyTimer = 0;
      this.progress = Logic.createProgress();
      this.mode = 'playing';
      this.bus = null;
      this.paused = false;
      this.startChapter(0);
      this.audio.effect('choice');
    }

    resumeGame() {
      if (!this.savedProgress) return this.beginNewGame();
      this.replyPending = false;
      this.replyTimer = 0;
      this.progress = Logic.validateProgress(this.savedProgress);
      this.mode = this.progress.done ? 'ending' : 'playing';
      this.paused = false;
      if (this.progress.done) {
        this.progress.phase = 'ending';
        this.render();
        return;
      }
      this.startChapter(this.progress.chapter, true);
    }

    startChapter(index, resume) {
      this.replyPending = false;
      this.replyTimer = 0;
      this.progress.chapter = clamp(index, 0, 5);
      if (!resume) this.progress.phase = Logic.phaseForChapter(this.progress.chapter);
      this.mode = this.progress.done ? 'ending' : 'playing';
      this.bus = null;
      this.ferry = null;
      this.destination = null;
      this.particles = [];
      this.clearInput();
      this.renata = { x: 490, y: 220 };
      this.player = { x: 240, y: 273, direction: 'down', moving: false };
      if (index === 0 || index === 1) {
        this.player = { x: 112, y: 242, direction: 'down', moving: false };
        if (this.phase === 'room-explore') this.returnChatPhase = this.progress.position?.returnPhase || Logic.phaseForChapter(index);
        else if (['chat-first', 'chat-cats', 'chat-response'].includes(this.phase)) this.returnChatPhase = this.phase;
        else this.returnChatPhase = Logic.phaseForChapter(index);
      }
      if (index === 3) this.player = { x: 250, y: 268, direction: 'down', moving: false };
      if (index === 4) this.player = { x: 100, y: 250, direction: 'down', moving: false };
      if (index === 5) {
        this.player = { x: 455, y: 254, direction: 'down', moving: false };
        this.renata = { x: 530, y: 254 };
      }
      if (resume && this.progress.position && movementPhases.has(this.phase)) {
        const position = this.progress.position;
        if (Number.isFinite(position.x) && Number.isFinite(position.y)) {
          const bounds = this.getBounds();
          this.player.x = clamp(position.x, bounds.minX, bounds.maxX);
          this.player.y = clamp(position.y, bounds.minY, bounds.maxY);
        }
      }
      if (index === 4 && this.phase === 'meet-dialog') {
        this.player.x = 442;
        this.player.y = 235;
        this.player.direction = 'down';
      }
      this.meetingStep = 0;
      if (index === 2 && ['bus-play', 'bus-finished'].includes(this.phase)) {
        this.bus = new Logic.BusCourse(resume ? this.progress.bus : null);
        this.busHeartCount = this.bus.collected.filter(Boolean).length;
        this.lastBusLane = this.bus.laneIndex;
        this.lastBusApproach = this.bus.approaching;
      }
      if (index === 3 && ['ferry-play', 'ferry-finished'].includes(this.phase)) {
        this.ferry = new Logic.FerryCourse(resume ? this.progress.ferry : null);
        this.ferryHeartCount = this.ferry.heartsCollected;
        this.lastFerryLane = this.ferry.laneIndex;
        this.lastFerryDocking = this.ferry.docking;
        this.lastFerryPercent = -1;
      }
      if (this.progress.done) this.mode = 'ending';
      this.render();
      this.saveProgress();
      this.focusCurrentPhase();
      this.announce(this.chapter.objective);
    }

    setPhase(phase) {
      if (this.phase === 'room-explore' && phase !== 'room-explore') this.progress.position = null;
      if (phase !== 'chat-response') { this.replyPending = false; this.replyTimer = 0; }
      this.progress.phase = phase;
      this.destination = null;
      this.clearInput();
      if (phase === 'room-explore') {
        this.player = { x: 112, y: 242, direction: 'down', moving: false };
        this.bokuPetTimer = 0;
        this.showToast('Jelajahi kamar. Dekati Boku atau ponsel untuk berinteraksi.', 2800);
      }
      if (phase === 'bus-play') {
        this.bus = new Logic.BusCourse();
        this.busHeartCount = 0;
        this.lastBusLane = this.bus.laneIndex;
        this.lastBusApproach = false;
        this.showToast('Bus maju otomatis. Gunakan ↑↓ untuk pindah jalur.', 3000);
      }
      if (phase === 'ferry-play') {
        this.ferry = new Logic.FerryCourse();
        this.ferryHeartCount = 0;
        this.lastFerryLane = this.ferry.laneIndex;
        this.lastFerryDocking = false;
        this.lastFerryPercent = -1;
        this.showToast('Kapal maju otomatis. Gunakan ←→ untuk pindah jalur.', 3000);
      }
      if (phase === 'meet-dialog') {
        this.meetingStep = 0;
        this.player.direction = 'down';
      }
      if (phase === 'ending') this.mode = 'ending';
      this.render();
      this.saveProgress();
      this.focusCurrentPhase();
      this.announce(this.chapter ? this.chapter.objective : this.story.ending.description);
    }

    completeCurrentChapter() {
      this.finishRenataReply(false);
      const index = this.progress.chapter;
      this.progress = Logic.completeChapter(this.progress, index);
      this.bus = null;
      this.ferry = null;
      this.mode = this.progress.done ? 'ending' : 'playing';
      this.clearInput();
      this.destination = null;
      this.particles = [];
      this.render();
      this.saveProgress();
      this.audio.effect('complete');
      this.announce(index === 5 ? this.story.ending.description : `${this.chapter.title}. ${this.chapter.complete}`);
      this.focusCurrentPhase();
    }

    nextChapter() {
      if (this.phase !== 'chapter-complete') return;
      this.progress = Logic.advanceChapter(this.progress);
      this.mode = 'playing';
      this.paused = false;
      this.startChapter(this.progress.chapter, true);
    }

    render() {
      this.renderStage();
      this.renderHud();
      this.renderControls();
      this.renderJourney();
      document.body.classList.toggle('is-playing', this.mode === 'playing');
    }

    renderStage() {
      if (this._anchorPhase !== undefined && this._anchorPhase !== this.phase) {
        const frameTop = this.stage.getBoundingClientRect().top;
        if (frameTop < -8) window.scrollTo({ top: window.scrollY + frameTop - 8, behavior: this.reducedMotion ? 'auto' : 'smooth' });
      }
      this._anchorPhase = this.phase;
      this.hint.hidden = true;
      this.overlay.innerHTML = '';
      this.hud.innerHTML = '';
      this.stage.className = 'game-stage';
      if (this.mode === 'menu') {
        this.stage.classList.add('menu-stage');
        this.overlay.className = 'stage-overlay menu-overlay';
        this.renderMenu();
        this.canvas.setAttribute('aria-label', 'Desa pixel art di tepi selat. Menu Seberang Cerita Kita.');
        return;
      }
      if (this.paused && !this.modal.open) {
        this.stage.classList.add('has-dialog');
        this.overlay.className = 'stage-overlay pause-overlay';
        this.overlay.innerHTML = `<div class="pause-card"><h2>Dijeda sejenak</h2><p>Cerita dan perjalananmu menunggu di sini.</p>${UI.button('Lanjutkan', 'unpause')}${UI.button('Buka panduan', 'guide', 'secondary-button button-block')}</div>`;
        this.canvas.setAttribute('aria-label', 'Permainan dijeda.');
        return;
      }
      if (this.mode === 'ending') {
        this.stage.classList.add('has-ending');
        this.overlay.className = 'stage-overlay ending-overlay';
        this.renderEnding();
        this.canvas.setAttribute('aria-label', 'Rahmad dan Renata bersama di desa saat sore. Lamaran diterima.');
        return;
      }
      this.overlay.className = 'stage-overlay';
      switch (this.phase) {
        case 'chat-first': case 'chat-cats': case 'chat-response':
          this.stage.classList.add('has-chat', 'chat-room-stage');
          if (this.progress.chapter === 0) this.stage.classList.add('opening-chat-stage');
          if (this.phase === 'chat-response') this.stage.classList.add('chat-response-stage');
          this.overlay.classList.add('chat-overlay');
          this.renderChat();
          break;
        case 'room-explore':
          this.stage.classList.add('room-explore-stage', 'movement-stage');
          this.overlay.innerHTML = `<div class="room-walk-tip"><span>Elus Boku atau kembali ke ponsel.</span>${UI.button('Kembali ngobrol', 'return-chat', 'secondary-button', 'message')}</div>`;
          break;
        case 'bus-intro':
          this.stage.classList.add('has-dialog');
          this.overlay.classList.add('intro-overlay');
          this.overlay.innerHTML = `<div class="intro-card"><h2>${escape(this.chapter.title)}</h2><p>${escape(this.chapter.intro)}</p><div class="intro-objective">${escape(this.chapter.objective)}<br>${escape(this.chapter.instruction)}</div>${UI.button('Mulai perjalanan bus', 'begin-bus', 'primary-button button-block', 'arrow')}</div>`;
          break;
        case 'bus-play':
          break;
        case 'bus-finished':
          this.stage.classList.add('has-dialog', 'arrival-stage');
          this.overlay.classList.add('arrival-overlay');
          this.overlay.innerHTML = `<div class="arrival-card"><h2>Sampai di dermaga</h2><p>${escape(this.chapter.complete)}</p>${UI.button('Lanjut ke kapal', 'finish-bus', 'primary-button button-block', 'arrow')}</div>`;
          break;
        case 'ferry-intro':
          this.stage.classList.add('has-dialog');
          this.overlay.classList.add('intro-overlay');
          this.overlay.innerHTML = `<div class="intro-card"><h2>${escape(this.chapter.title)}</h2><p>${escape(this.chapter.intro)}</p><div class="intro-objective">${escape(this.chapter.objective)}<br>${escape(this.chapter.instruction)}</div>${UI.button('Mulai penyeberangan', 'begin-ferry', 'primary-button button-block', 'arrow')}</div>`;
          break;
        case 'ferry-play':
          break;
        case 'ferry-finished':
          this.stage.classList.add('has-dialog', 'arrival-stage');
          this.overlay.classList.add('arrival-overlay');
          this.overlay.innerHTML = `<div class="arrival-card"><h2>Bersandar di pulau</h2><p>${escape(this.chapter.complete)}</p>${UI.button('Lanjutkan perjalanan', 'finish-ferry', 'primary-button button-block', 'arrow')}</div>`;
          break;
        case 'meet-walk':
          this.stage.classList.add('movement-stage');
          break;
        case 'meet-dialog':
          this.renderDialog(this.chapter.dialog[this.meetingStep].speaker, this.chapter.dialog[this.meetingStep].text, UI.button(this.meetingStep === 0 ? 'Lanjut' : 'Lanjutkan kisah', this.meetingStep === 0 ? 'next-meeting' : 'finish-meeting', 'primary-button', 'arrow'));
          break;
        case 'proposal-intro':
          this.renderDialog('tata', this.chapter.intro, UI.button('Sampaikan perasaan', 'proposal-choices', 'primary-button', 'arrow'));
          break;
        case 'proposal-choice':
          this.renderDialog('tata', 'Apa yang ingin aku sampaikan kepada Renata?', this.choiceMarkup(this.chapter.choices, 'choose-proposal', true));
          break;
        case 'proposal-response': {
          const choice = this.selectedProposal();
          this.renderDialog('renata', choice.response, UI.button('Akhiri cerita', 'finish-proposal', 'primary-button', 'heart'));
          break;
        }
        case 'chapter-complete':
          this.stage.classList.add('has-dialog');
          this.overlay.classList.add('complete-overlay');
          this.overlay.innerHTML = `<div class="complete-card"><div class="complete-mark">${icon('heart')}</div><small>BABAK ${this.progress.chapter + 1} SELESAI</small><h2>${escape(this.chapter.memoryTitle)}</h2><p>${escape(this.chapter.complete)} Kenangannya tersimpan di album.</p>${UI.button(this.nextChapterLabel(), 'next-chapter', 'primary-button button-block', 'arrow')}</div>`;
          break;
      }
      UI.drawPortraits(this.stage);
      this.canvas.setAttribute('aria-label', this.sceneDescription());
    }

    renderMenu() {
      const saved = this.savedProgress;
      const action = saved ? 'resume' : 'new';
      const label = saved ? saved.done ? 'Buka kenangan' : this.story.opening.resumeButton : this.story.opening.startButton;
      this.overlay.innerHTML = `<div class="menu-card"><div class="menu-eyebrow">${icon('heart')}KISAH INTERAKTIF</div><h1>${escape(this.story.opening.headline)}</h1><p class="menu-description">${escape(this.story.opening.description)}</p>${UI.button(label, action, 'primary-button button-block', 'arrow')}${saved ? `<button class="text-button menu-restart" data-action="confirm-new">Mulai dari awal</button><p class="menu-save-note">${icon('check')}Progres perjalanan tersimpan.</p>` : ''}</div>`;
    }

    renderDialog(speaker, text, actions) {
      this.stage.classList.add('has-dialog');
      if (['proposal-intro', 'proposal-choice', 'proposal-response'].includes(this.phase)) this.stage.classList.add('proposal-stage');
      this.overlay.classList.add('dialog-overlay');
      this.overlay.innerHTML = UI.dialog(speaker, text, actions);
    }

    chatHeader() {
      return `<div class="chat-header"><div class="chat-header-title"><canvas width="64" height="64" data-portrait="tata" aria-label="Profil Rahmad"></canvas><div><h2>Ruang Kita</h2><small>Media sosial fiktif</small></div></div>${icon('message')}</div>`;
    }

    roomExploreButton() {
      return UI.button('Jelajahi kamar', 'room-explore', 'secondary-button room-explore-button', 'leaf');
    }

    beginRenataReply() {
      this.setPhase('chat-response');
      if (this.reducedMotion) return;
      this.replyPending = true;
      this.replyTimer = 0.8;
      this.renderStage();
      this.focusCurrentPhase();
      this.announce('Renata sedang membalas.');
    }

    finishRenataReply(show) {
      if (!this.replyPending) return;
      this.replyPending = false;
      this.replyTimer = 0;
      this.messageEntrance = 0.35;
      if (show && this.phase === 'chat-response') {
        this.renderStage();
        this.focusCurrentPhase();
        this.announce(this.progress.chapter === 0 ? this.chapter.replyResponse.text : this.selectedChat().response);
        this.saveProgress();
      }
    }

    typingMarkup() {
      return `<div class="chat-typing" role="status"><canvas width="64" height="64" data-portrait="renata" aria-label="Renata"></canvas><div><strong>Renata sedang membalas</strong><span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span></div></div>`;
    }

    renderChat() {
      let content = this.chatHeader();
      if (this.phase === 'chat-first') {
        content += `<p class="chat-intro">${escape(this.chapter.intro)}</p><div class="chat-messages">${this.chapter.messages.map(message => UI.message(message.speaker, message.text)).join('')}</div><div class="chat-actions">${UI.button('Balas sapaan', 'first-reply', 'primary-button', 'arrow')}${this.roomExploreButton()}</div>`;
      } else if (this.phase === 'chat-cats') {
        content += `<p class="chat-intro">${escape(this.chapter.intro)}</p><div class="cat-photo-strip"><div class="cat-photo"><canvas width="64" height="64" data-portrait="boku" aria-label="Boku, kucing putih bertotol hitam milik Rahmad"></canvas><div><strong>Boku</strong><small>Putih bertotol hitam</small></div></div><div class="cat-photo"><canvas width="64" height="64" data-portrait="momo" aria-label="Momo, kucing abu-abu milik Renata"></canvas><div><strong>Momo</strong><small>Abu-abu</small></div></div></div><p class="chat-question">Apa balasan Rahmad?</p><div class="chat-choices">${this.choiceMarkup(this.chapter.choices, 'choose-chat')}</div><div class="chat-actions">${this.roomExploreButton()}</div>`;
      } else if (this.progress.chapter === 0) {
        content += `<p class="chat-intro">Sapaan pertama telah menjadi awal cerita ini.</p><div class="chat-messages">${this.chapter.messages.map(message => UI.message(message.speaker, message.text)).join('')}${UI.message(this.chapter.reply.speaker, this.chapter.reply.text)}${this.replyPending ? this.typingMarkup() : UI.message('renata', this.chapter.replyResponse.text, this.messageEntrance > 0)}</div><div class="chat-actions">${this.replyPending ? '<button class="primary-button" disabled>Menunggu balasan…</button>' : UI.button('Lanjutkan cerita', 'finish-chat', 'primary-button', 'arrow')}${this.roomExploreButton()}</div>`;
      } else {
        const choice = this.selectedChat();
        content += `<p class="chat-intro">Dari kamar masing-masing, cerita tentang kucing membuat percakapan berlanjut.</p><div class="chat-messages">${UI.message('tata', choice.text)}${this.replyPending ? this.typingMarkup() : UI.message('renata', choice.response, this.messageEntrance > 0)}${this.replyPending ? '' : UI.message('tata', this.chapter.afterChat.text)}</div><div class="chat-actions">${this.replyPending ? '<button class="primary-button" disabled>Menunggu balasan…</button>' : UI.button('Lanjutkan perjalanan', 'finish-chat', 'primary-button', 'arrow')}${this.roomExploreButton()}</div>`;
      }
      this.overlay.innerHTML = `<div class="chat-panel">${content}</div>`;
      if (this.phase === 'chat-response') window.requestAnimationFrame(() => {
        const messages = this.overlay.querySelector('.chat-messages');
        if (messages) messages.scrollTop = messages.scrollHeight;
      });
    }

    choiceMarkup(choices, action, rose) {
      return `<div class="choice-list${rose ? ' rose-choices' : ''}">${choices.map((choice, index) => `<button class="choice-button" data-action="${action}:${escape(choice.id)}" aria-keyshortcuts="${index + 1}"><span class="choice-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${escape(choice.text)}</span></button>`).join('')}</div>`;
    }

    renderEnding() {
      this.overlay.innerHTML = `<div class="ending-card"><p class="ending-eyebrow">TATA &amp; RENATA</p><h1>${escape(this.story.ending.title)}</h1><p class="ending-description">${escape(this.story.ending.description)}</p>${UI.hearts(6)}<div class="ending-actions">${UI.button(this.story.ending.albumButton, 'album', 'primary-button button-block', 'heart')}<div class="ending-secondary-actions">${UI.button(this.story.ending.replayButton, 'confirm-new', 'secondary-button')}${UI.button('Unduh kartu', 'download', 'secondary-button', 'download')}</div></div></div>`;
    }

    renderHud() {
      if (this.mode === 'menu' || this.mode === 'ending') return;
      if (this.phase === 'bus-play') {
        const count = this.bus ? this.bus.collected.filter(Boolean).length : 0;
        const lane = this.bus ? this.bus.laneIndex + 1 : 2;
        const approaching = this.bus && this.bus.approaching;
        this.hud.innerHTML = `<div class="scene-chip">BABAK 3 / 6</div><div class="bus-hud"><span class="bus-hud-label">${count}/5 hati</span>${UI.hearts(count, 5)}<span class="bus-lane-label" id="bus-current-lane">${approaching ? 'Menuju dermaga…' : `Jalur ${lane}/3`}</span></div>`;
      } else if (this.phase === 'ferry-play') {
        const count = this.ferry ? this.ferry.heartsCollected : 0;
        const percent = this.ferry ? Math.min(100, Math.floor(this.ferry.distance / Logic.FERRY_CONFIG.routeLength * 100)) : 0;
        const docking = this.ferry && this.ferry.docking;
        this.hud.innerHTML = `<div class="scene-chip">BABAK 4 / 6</div><div class="boat-hud"><span class="boat-hud-label">${count} hati bonus</span><span class="boat-route">${docking ? 'Bersandar…' : percent + '% rute'}</span></div>`;
      } else if (this.phase === 'room-explore') {
        this.hud.innerHTML = `<div class="room-labels"><span class="room-tag tata-room">Kamar Rahmad</span><span class="room-tag renata-room">Kamar Renata</span></div>`;
      } else if (movementPhases.has(this.phase)) {
        this.hud.innerHTML = `<div class="objective-banner">${escape(this.chapter.walkPrompt)}</div>`;
      } else if (['chat-first', 'chat-cats', 'chat-response'].includes(this.phase) && !this.paused) {
        this.hud.innerHTML = `<div class="room-labels"><span class="room-tag tata-room">Kamar Rahmad</span><span class="room-tag renata-room">Kamar Renata</span></div>`;
      } else if (!this.paused) {
        this.hud.innerHTML = `<div class="scene-chip">BABAK ${this.progress.chapter + 1} / 6</div>`;
      }
    }

    renderControls() {
      const pauseButton = document.getElementById('pause-button');
      pauseButton.hidden = this.mode !== 'playing';
      pauseButton.innerHTML = `${icon(this.paused ? 'play' : 'pause')}<span>${this.paused ? 'Lanjut' : 'Jeda'}</span>`;
      this.updateRotateTip();
      const description = document.getElementById('control-description');
      if (this.mode === 'menu') {
        description.innerHTML = `<span class="keycap">Enter</span><span>Mulai cerita</span>`;
      } else if (this.mode === 'ending') {
        description.innerHTML = `<span class="keycap">6</span><span>Kenangan yang terangkai</span>`;
      } else if (this.paused) {
        description.innerHTML = `<span class="keycap">Esc</span><span>Lanjutkan permainan</span>`;
      } else if (this.phase === 'bus-play') {
        description.innerHTML = this.bus && this.bus.approaching ? `<span class="keycap">5 hati</span><span>Bus menuju gerbang dermaga</span>` : `<span class="keycap">↑ / ↓</span><span>Pindah jalur · Bus otomatis</span>`;
      } else if (this.phase === 'ferry-play') {
        description.innerHTML = this.ferry && this.ferry.docking ? `<span class="keycap">Pulau</span><span>Kapal bersandar di tujuan</span>` : `<span class="keycap">← / →</span><span>Pindah jalur · Hati bonus</span>`;
      } else if (this.phase === 'room-explore') {
        description.innerHTML = `<span class="keycap">WASD / ↑↓←→</span><span>Jelajahi kamar</span><span class="keycap">E</span><span>Interaksi</span>`;
      } else if (movementPhases.has(this.phase)) {
        description.innerHTML = `<span class="keycap">WASD / ↑↓←→</span><span>Bergerak</span><span class="keycap">E</span><span>Interaksi</span>`;
      } else {
        description.innerHTML = `<span class="keycap">Enter</span><span>${this.phase === 'chat-cats' || this.phase === 'proposal-choice' ? 'Pilih balasan' : 'Lanjutkan cerita'}</span>`;
      }
      const runnerPhase = this.phase === 'bus-play' || this.phase === 'ferry-play';
      const showTouch = this.mode === 'playing' && !this.paused && (movementPhases.has(this.phase) || runnerPhase);
      this.touchControls.hidden = !showTouch;
      document.getElementById('direction-pad').hidden = runnerPhase;
      document.getElementById('bus-lane-controls').hidden = this.phase !== 'bus-play';
      document.getElementById('ferry-lane-controls').hidden = this.phase !== 'ferry-play';
      document.querySelector('.touch-actions').hidden = runnerPhase;
      this.touchControls.classList.toggle('bus-mode', runnerPhase);
      const roomTouchLabel = this.phase === 'room-explore' && this.distanceTo(this.getNearestRoomHotspot()) < 30 ? this.getNearestRoomHotspot().label : 'Interaksi';
      document.getElementById('touch-action').innerHTML = `${icon('message')}<span>${roomTouchLabel}</span>`;
      this.updateBusLaneDisplay();
      this.updateFerryLaneDisplay();
    }

    updateFerryLaneDisplay() {
      if (this.phase !== 'ferry-play' || !this.ferry) return;
      const lane = this.ferry.laneIndex + 1;
      const docking = this.ferry.docking || this.ferry.finished;
      const label = document.getElementById('ferry-lane-label');
      const text = docking ? 'Bersandar' : `Jalur ${lane} / 3`;
      if (label && label.textContent !== text) label.textContent = text;
      document.getElementById('ferry-lane-left').disabled = docking || lane === 1;
      document.getElementById('ferry-lane-right').disabled = docking || lane === 3;
    }

    updateBusLaneDisplay() {
      if (this.phase !== 'bus-play' || !this.bus) return;
      const lane = this.bus.laneIndex + 1;
      const approaching = this.bus.approaching || this.bus.finished;
      const hudLane = document.getElementById('bus-current-lane');
      const touchLane = document.getElementById('bus-lane-label');
      const text = approaching ? 'Menuju dermaga' : `Jalur ${lane} / 3`;
      if (hudLane && hudLane.textContent !== text) hudLane.textContent = text;
      if (touchLane && touchLane.textContent !== text) touchLane.textContent = text;
      document.getElementById('bus-lane-up').disabled = approaching || lane === 1;
      document.getElementById('bus-lane-down').disabled = approaching || lane === 3;
    }

    renderJourney() {
      const progress = this.viewProgress;
      const completed = progress ? progress.completed : [];
      const current = this.mode === 'menu' ? progress ? progress.chapter : 0 : this.progress ? this.progress.chapter : 0;
      document.getElementById('progress-count').textContent = `${completed.length}/6`;
      document.getElementById('album-count').textContent = completed.length;
      document.getElementById('memory-hearts').innerHTML = Array.from({ length: 6 }, (_, index) => icon('heart', `icon${index < completed.length ? ' filled' : ''}`)).join('');
      document.getElementById('memory-caption').textContent = this.mode === 'ending' ? 'Enam kenangan, satu janji.' : completed.length ? `${completed.length} kenangan telah terangkai.` : 'Kenangan yang terangkai';
      document.getElementById('chapter-list').innerHTML = this.story.chapters.map((chapter, index) => {
        const done = completed.includes(index);
        const active = index === current && !done;
        const enabled = done || (this.mode === 'playing' && index === current) || (this.mode === 'menu' && !progress && index === 0) || (this.mode === 'menu' && progress && index === current && !progress.done);
        const state = done ? 'Kenangan tersimpan' : active ? 'Babak saat ini' : 'Belum terbuka';
        return `<li><button class="chapter-item${done ? ' completed' : ''}${active ? ' active' : ''}" data-action="chapter:${index}" ${enabled ? '' : 'disabled'} ${active ? 'aria-current="step"' : ''} aria-label="Babak ${index + 1}, ${escape(chapter.shortTitle)}. ${state}"><span class="chapter-number">${done ? icon('check') : String(index + 1).padStart(2, '0')}</span><span class="chapter-item-copy"><strong>${escape(chapter.shortTitle)}</strong><small>${escape(chapter.subtitle)}</small></span>${icon(done ? 'check' : active ? 'arrow' : 'lock', 'chapter-state-icon')}</button></li>`;
      }).join('');
    }

    sceneDescription() {
      if (this.mode === 'ending') return 'Rahmad dan Renata bersama di desa. Boku dan Momo menemani. Lamaran diterima.';
      const descriptions = {
        'chat-first': 'Dua kamar fiktif berdampingan. Rahmad berada di kamar kiri, Renata di kamar kanan, dan keduanya berkenalan melalui media sosial.',
        'chat-cats': 'Rahmad dan Renata mengobrol dari kamar masing-masing. Tampil Boku putih bertotol hitam, Momo abu-abu, serta dua pilihan balasan tentang kucing.',
        'room-explore': 'Rahmad dapat berjalan di kamarnya. Dekati Boku putih bertotol hitam untuk mengelusnya, atau ponsel untuk kembali mengobrol. Renata dan Momo tetap berada di kamar kanan.',
        'bus-intro': 'Jalan samping tiga jalur. Bus maju otomatis. Setelah lima hati, gerbang dermaga masuk dari sisi kanan dan bus bergerak ke arahnya.',
        'bus-play': 'Bus maju otomatis. Naik dan turun memindahkan tiga jalur untuk menghindari lubang dan mengambil hati acak. Setelah lima hati, gerbang masuk perlahan dari kanan, lalu bus bergerak ke kanan hingga tiba.',
        'bus-finished': 'Bus telah tiba di gerbang dermaga setelah lima hati terkumpul.',
        'ferry-intro': 'Laut tiga jalur. Kapal maju otomatis, menghindari batu dan pulau kecil, serta mengambil hati bonus. Daratan muncul menjelang ujung rute.',
        'ferry-play': 'Kapal berjalan dalam tiga jalur laut. Kiri dan kanan memindahkan jalur. Hindari batu dan pulau kecil; hati bonus dikumpulkan. Daratan tampil dari kejauhan menjelang finis berdasarkan jarak.',
        'ferry-finished': 'Daratan telah terlihat dan kapal bersandar di pulau tujuan.',
        'meet-walk': 'Renata terlihat di kejauhan di sisi kanan. Rahmad dapat berjalan mendekatinya.',
        'meet-dialog': 'Rahmad dan Renata bertemu untuk pertama kali.',
        'proposal-intro': 'Rahmad dan Renata bersama. Rahmad ingin menyampaikan cinta dan lamaran.',
        'proposal-choice': 'Dua pilihan kata cinta dan lamaran dari Rahmad kepada Renata.',
        'proposal-response': 'Renata merespons lamaran Rahmad dan menerimanya.',
        'chapter-complete': `Babak ${this.chapter ? this.chapter.title : ''} selesai. Kenangannya tersimpan.`
      };
      return this.paused ? 'Permainan dijeda sejenak.' : descriptions[this.phase] || 'Seberang Cerita Kita.';
    }

    focusCurrentPhase() {
      if (this.mode === 'menu' || this.modal.open) return;
      if (this.paused) return this.overlay.querySelector('[data-action="unpause"]')?.focus({ preventScroll: true });
      window.requestAnimationFrame(() => {
        if (this.modal.open || this.mode === 'menu') return;
        const firstChoice = this.overlay.querySelector('.choice-button');
        if (firstChoice) return firstChoice.focus({ preventScroll: true });
        if (this.phase === 'bus-play' || this.phase === 'ferry-play' || movementPhases.has(this.phase)) this.canvas.focus({ preventScroll: true });
        else this.overlay.querySelector('button[data-action]:not(:disabled)')?.focus({ preventScroll: true });
      });
    }

    announce(text) { document.getElementById('live-region').textContent = text; }
    showToast(text, duration) {
      this.toastElement.textContent = text;
      this.toastElement.hidden = false;
      this.toastTimer = (duration || 2200) / 1000;
      this.announce(text);
    }

    updateRotateTip() {
      const tip = document.getElementById('rotate-tip');
      if (!tip) return;
      let dismissed = false;
      try { dismissed = window.localStorage.getItem(ROTATE_TIP_KEY) === 'dismissed'; } catch (error) { dismissed = false; }
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const portrait = window.matchMedia('(orientation: portrait)').matches;
      tip.hidden = !(this.mode === 'playing' && !this.paused && coarse && portrait && !dismissed);
    }

    updateCountdown() {
      const box = document.getElementById('invitation-countdown');
      if (!box || !box.dataset.target) return;
      const target = Date.parse(box.dataset.target);
      if (Number.isNaN(target)) return;
      const diff = Math.max(0, target - Date.now());
      const values = {
        days: Math.floor(diff / 86400000),
        hours: Math.floor(diff / 3600000) % 24,
        minutes: Math.floor(diff / 60000) % 60,
        seconds: Math.floor(diff / 1000) % 60,
      };
      Object.keys(values).forEach(unit => {
        const element = box.querySelector(`[data-unit="${unit}"]`);
        if (!element) return;
        const next = String(values[unit]).padStart(2, '0');
        if (element.textContent === next) return;
        element.textContent = next;
        element.classList.remove('tick');
        void element.offsetWidth;
        element.classList.add('tick');
      });
      if (diff === 0) {
        const note = document.getElementById('countdown-note');
        if (note) note.textContent = 'Hari bahagia telah tiba! Selamat, Rahmad & Renata ♥';
      }
    }

    initInvitation() {
      if (!this.invitation) return;
      this.invitationOpen = true;
      this.invitation.hidden = false;
      this.invitation.dataset.state = 'closed';
      this.setPageInert(true);
      this.drawInvitationArt(false);
      this.applyWeddingConfig();
      this.applyGuestParam();
      this.renderInvitationContent();
      this.updateCountdown();
      this._countdownTimer = window.setInterval(() => this.updateCountdown(), 1000);
      window.requestAnimationFrame(() => this.invitation.querySelector('#invitation-open')?.focus({ preventScroll: true }));
    }

    setPageInert(inert) {
      const shell = document.querySelector('.app-shell');
      const skipLink = document.querySelector('.skip-link');
      if (shell) shell.inert = inert;
      if (skipLink) skipLink.inert = inert;
    }

    drawInvitationArt(open) {
      if (!this.invitationCanvas) return;
      const ctx = this.invitationCanvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, this.invitationCanvas.width, this.invitationCanvas.height);
      window.PixelArt.drawInvitation(ctx, this.invitationCanvas.width / 2, this.invitationCanvas.height / 2, { open });
    }

    openInvitation() {
      if (!this.invitation || !this.invitationOpen) return;
      this.invitationOpenedOnce = true;
      this.invitation.dataset.state = 'open';
      this.drawInvitationArt(true);
      this.invitationIntro.querySelector('.invitation-actions')?.setAttribute('hidden', '');
      this.invitationLetter.hidden = false;
      this.refreshGuestbook();
      window.requestAnimationFrame(() => this.invitationLetter.focus({ preventScroll: true }));
    }

    closeInvitation() {
      if (!this.invitation || !this.invitationOpen) return;
      this.invitationOpen = false;
      this.invitation.hidden = true;
      this.invitation.dataset.state = 'closed';
      this.setPageInert(false);
      window.requestAnimationFrame(() => {
        const menuButton = this.overlay.querySelector('.menu-card .primary-button');
        if (menuButton) menuButton.focus({ preventScroll: true });
        else this.canvas.focus({ preventScroll: true });
      });
    }

    startGameFromInvitation() {
      if (!this.invitation || !this.invitationOpen) return;
      const alreadyPlaying = this.mode === 'playing';
      this.closeInvitation();
      if (alreadyPlaying) return;
      window.requestAnimationFrame(() => {
        if (this.savedProgress) this.resumeGame();
        else this.beginNewGame();
      });
    }

    returnToInvitation() {
      this.reopenInvitation();
    }

    reopenInvitation() {
      if (!this.invitation) return;
      this.invitationOpen = true;
      this.invitation.hidden = false;
      this.invitation.dataset.state = this.invitationOpenedOnce ? 'open' : 'closed';
      this.setPageInert(true);
      this.refreshGuestbook();
      window.requestAnimationFrame(() => {
        const target = this.invitationOpenedOnce
          ? this.invitationLetter
          : this.invitation.querySelector('#invitation-open');
        target?.focus({ preventScroll: true });
      });
    }

    renderInvitationContent() {
      this.renderInvitationGallery();
      this.wishes = this.readWishes();
      this.renderWishes();
    }

    renderInvitationGallery() {
      const grid = document.getElementById('invitation-gallery');
      if (!grid || grid.childElementCount) return;
      const scenes = ['chat', 'chat', 'bus', 'ferry-runner', 'meeting', 'village-evening'];
      const photos = Array.isArray(window.PHOTO_LIST) ? window.PHOTO_LIST : [];
      const chapters = this.story.chapters;
      const slotCount = Math.max(chapters.length, photos.length);
      const source = document.createElement('canvas');
      source.width = 640;
      source.height = 360;
      const sourceCtx = source.getContext('2d');
      sourceCtx.imageSmoothingEnabled = false;
      const buildScene = (index, chapter) => {
        sourceCtx.clearRect(0, 0, source.width, source.height);
        window.PixelArt.drawBackground(sourceCtx, scenes[index % scenes.length] || 'village', { time: 0, reducedMotion: true });
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 90;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', `Kenangan ${index + 1}: ${chapter.memoryTitle}`);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(source, 0, 0, source.width, source.height, 0, 0, canvas.width, canvas.height);
        return canvas;
      };
      for (let index = 0; index < slotCount; index++) {
        const chapter = chapters[index % chapters.length];
        const figure = document.createElement('figure');
        figure.className = 'gallery-item';
        const photo = photos[index];
        if (photo && photo.src) {
          const img = document.createElement('img');
          img.className = 'gallery-photo';
          img.src = photo.src;
          img.alt = photo.title || `Foto kenangan ${index + 1}`;
          img.width = 160;
          img.height = 160;
          img.loading = 'lazy';
          img.addEventListener('error', () => {
            if (img.parentNode) img.replaceWith(buildScene(index, chapter));
          });
          figure.append(img);
        } else {
          figure.append(buildScene(index, chapter));
        }
        grid.append(figure);
      }
    }

    readWishes() {
      try {
        const stored = JSON.parse(window.localStorage.getItem(RSVP_SAVE_KEY) || '[]');
        if (!Array.isArray(stored)) return [];
        return stored
          .filter(wish => wish && typeof wish.name === 'string' && typeof wish.message === 'string')
          .map(wish => ({
            name: wish.name.trim().slice(0, 40),
            message: wish.message.trim().slice(0, 240),
            attendance: ['hadir', 'ragu', 'tidak'].includes(wish.attendance) ? wish.attendance : undefined,
            createdAt: Number.isFinite(wish.createdAt) ? wish.createdAt : 0,
          }))
          .filter(wish => wish.name && wish.message)
          .slice(-12);
      } catch (error) {
        return [];
      }
    }

    persistWishes() {
      try {
        window.localStorage.setItem(RSVP_SAVE_KEY, JSON.stringify(this.wishes));
      } catch (error) {
        // Penyimpanan tidak tersedia: ucapan tetap tampil selama sesi ini.
      }
    }

    renderWishes() {
      if (!this.wishList) return;
      this.wishList.textContent = '';
      const merged = window.GameLogic.mergeWishes(this.wishes, this.cloudWishes).slice(0, 12);
      merged.forEach(wish => {
        const item = document.createElement('li');
        item.className = 'wish-item';
        const head = document.createElement('div');
        head.className = 'wish-head';
        const person = document.createElement('span');
        person.className = 'wish-person';
        const name = document.createElement('strong');
        name.className = 'wish-name';
        name.textContent = wish.name;
        person.append(name);
        if (wish.attendance && this.attendanceLabels[wish.attendance]) {
          const badge = document.createElement('span');
          badge.className = 'wish-attendance';
          badge.dataset.attendance = wish.attendance;
          badge.textContent = this.attendanceLabels[wish.attendance];
          person.append(badge);
        }
        const heart = document.createElement('span');
        heart.className = 'wish-heart';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = '♥';
        head.append(person, heart);
        const text = document.createElement('p');
        text.className = 'wish-text';
        text.textContent = wish.message;
        item.append(head, text);
        this.wishList.append(item);
      });
    }

    submitWish(event) {
      event.preventDefault();
      const attendanceInput = this.rsvpForm?.querySelector('input[name="attendance"]:checked');
      const name = (this.rsvpName?.value || '').trim().slice(0, 40);
      const message = (this.rsvpMessage?.value || '').trim().slice(0, 240);
      if (!name || !message) return;
      const localWish = {
        name,
        attendance: attendanceInput ? attendanceInput.value : 'hadir',
        message,
        createdAt: Date.now(),
      };
      this.wishes = [...this.wishes, localWish].slice(-12);
      this.persistWishes();
      this.renderWishes();
      this.rsvpForm?.reset();
      const cloudDoc = window.GameLogic.buildRsvpDoc(localWish);
      if (cloudDoc) this.syncWishToCloud(cloudDoc);
    }

    rsvpCloudSetup() {
      if (this.rsvpCloudMode !== 'auto') return null;
      const rsvpConfig = (window.WEDDFLIX || {}).rsvp || {};
      const firebaseConfig = rsvpConfig.firebase;
      if (!firebaseConfig || !firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.databaseURL) return null;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
      return { config: firebaseConfig };
    }

    ensureFirebase() {
      if (!this._firebasePromise) this._firebasePromise = this.loadFirebase();
      return this._firebasePromise;
    }

    async loadFirebase() {
      const setup = this.rsvpCloudSetup();
      if (!setup) return null;
      try {
        const [appModule, databaseModule] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js'),
        ]);
        const app = appModule.initializeApp(setup.config, 'wedding-rsvp');
        const db = databaseModule.getDatabase(app, setup.config.databaseURL);
        return {
          db,
          ref: databaseModule.ref,
          onValue: databaseModule.onValue,
          push: databaseModule.push,
        };
      } catch (error) {
        console.warn('Firebase gagal dimuat; RSVP tetap tersimpan lokal.', error);
        this.rsvpCloudMode = 'off';
        return null;
      }
    }

    async refreshGuestbook() {
      if (this.rsvpCloudMode !== 'auto' || this._rsvpListener) return;
      const firebase = await this.ensureFirebase();
      if (!firebase || this._rsvpListener) return;
      this._rsvpListener = firebase.onValue(
        firebase.ref(firebase.db, 'rsvp'),
        snapshot => {
          const value = snapshot.val();
          const list = Array.isArray(value) ? value : (value && typeof value === 'object' ? Object.values(value) : []);
          this.cloudWishes = list
            .filter(wish => wish && typeof wish.name === 'string' && typeof wish.message === 'string')
            .map(wish => ({
              name: String(wish.name).trim().slice(0, 40),
              message: String(wish.message).trim().slice(0, 240),
              attendance: ['hadir', 'ragu', 'tidak'].includes(wish.attendance) ? wish.attendance : undefined,
              createdAt: Number.isFinite(wish.createdAt) ? wish.createdAt : 0,
            }))
            .filter(wish => wish.name && wish.message);
          this.renderWishes();
          const note = document.getElementById('rsvp-note');
          if (note) note.textContent = 'Ucapan dibagikan untuk semua tamu. Mengirim membutuhkan internet.';
        },
        error => {
          console.warn('Gagal memuat buku tamu Realtime Database; menampilkan ucapan lokal saja.', error);
          this.rsvpCloudMode = 'off';
          this.cloudWishes = [];
          if (this._rsvpListener) {
            try { this._rsvpListener(); } catch (cleanupError) { /* abaikan */ }
            this._rsvpListener = null;
          }
          this.renderWishes();
        }
      );
    }

    async syncWishToCloud(cloudDoc) {
      if (this.rsvpCloudMode !== 'auto') return false;
      const firebase = await this.ensureFirebase();
      if (!firebase) return false;
      try {
        await firebase.push(firebase.ref(firebase.db, 'rsvp'), cloudDoc);
        return true;
      } catch (error) {
        console.warn('Gagal mengirim ucapan ke Realtime Database; tetap tersimpan lokal.', error);
        this.rsvpCloudMode = 'off';
        return false;
      }
    }

    applyWeddingConfig() {
      const config = window.WEDDFLIX;
      if (!config) return;
      const ui = config.ui || {};
      const sections = ui.sections || {};
      const setText = (selector, text) => {
        const element = document.querySelector(selector);
        if (element && text) element.textContent = text;
      };
      setText('#invitation-open-label', ui.gateButton);
      setText('#invitation-skip-label', ui.gateSkip);
      setText('#invitation-play-label', (ui.buttons || {}).trailer);
      const couple = config.couple || {};
      const groom = couple.groom || {};
      const bride = couple.bride || {};
      const title = document.getElementById('invitation-title');
      if (title && groom.short && bride.short) {
        title.textContent = '';
        const amp = document.createElement('span');
        amp.setAttribute('aria-hidden', 'true');
        amp.textContent = '&';
        const heart = document.createElement('span');
        heart.className = 'title-heart';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = '♥';
        title.append(document.createTextNode(`${groom.short} `), amp, document.createTextNode(` ${bride.short} `), heart);
      }
      setText('#groom-name', groom.name);
      setText('#groom-parents', groom.parents);
      setText('#bride-name', bride.name);
      setText('#bride-parents', bride.parents);
      setText('#game-cta-note', `Mainkan game untuk mengetahui kisah cinta ${groom.short} dan ${bride.short}.`);
      const countdown = document.getElementById('invitation-countdown');
      if (countdown && config.meta && config.meta.premiereDate) countdown.dataset.target = config.meta.premiereDate;
      const countdownNote = document.getElementById('countdown-note');
      if (countdownNote) {
        const tag = (config.couple && config.couple.hashtag) || '';
        countdownNote.textContent = `Menuju hari bahagia ${groom.short} & ${bride.short}${tag ? ` ${tag}` : ''}`;
      }
      setText('#inv-opening-heading', sections.openingTitle);
      setText('#invitation-opening-text', sections.openingText);
      setText('#inv-closing-heading', sections.closingTitle);
      setText('#invitation-closing-text', sections.closingText);
      setText('#invitation-closing-lead', sections.closingLead);
      const signNames = document.getElementById('invitation-sign-names');
      if (signNames && groom.short && bride.short) signNames.textContent = `${groom.short} & ${bride.short}`;
      setText('#invitation-closing-hashtag', couple.hashtag);
      const labels = ui.rsvpForm || {};
      setText('#rsvp-name-label', labels.nameLabel);
      setText('#rsvp-message-label', labels.messageLabel);
      const nameInput = document.getElementById('rsvp-name');
      if (nameInput && labels.namePlaceholder) nameInput.placeholder = labels.namePlaceholder;
      const messageInput = document.getElementById('rsvp-message');
      if (messageInput && labels.messagePlaceholder) messageInput.placeholder = labels.messagePlaceholder;
      setText('#rsvp-attendance-label', labels.attendanceLabel);
      setText('#attendance-present', labels.present);
      setText('#attendance-unsure', labels.unsure);
      setText('#attendance-absent', labels.absent);
      this.attendanceLabels = {
        hadir: labels.present || 'Hadir',
        ragu: labels.unsure || 'Masih Ragu',
        tidak: labels.absent || 'Tidak Hadir',
      };
      this.renderInvitationEvents(config.events, sections);
      this.renderInvitationGift(config.gift, config.rsvp, sections, ui.buttons);
    }

    applyGuestParam() {
      let guest = '';
      try {
        guest = (new URLSearchParams(window.location.search).get('to') || '').trim().slice(0, 40);
      } catch (error) {
        guest = '';
      }
      if (!guest) return;
      const greeting = document.getElementById('invitation-guest');
      if (greeting) {
        greeting.textContent = `Kepada Yth. ${guest}`;
        greeting.hidden = false;
      }
      const nameInput = document.getElementById('rsvp-name');
      if (nameInput && !nameInput.value) nameInput.value = guest;
    }

    renderInvitationEvents(events, sections) {
      const grid = document.getElementById('invitation-events');
      if (!grid || !Array.isArray(events) || !events.length) return;
      grid.textContent = '';
      events.forEach(eventData => {
        const card = document.createElement('article');
        card.className = 'event-card';
        const type = document.createElement('span');
        type.className = 'event-type';
        type.textContent = eventData.type || '';
        const date = document.createElement('strong');
        date.className = 'event-date';
        date.textContent = eventData.dateLabel || '';
        const time = document.createElement('span');
        time.className = 'event-time';
        time.textContent = eventData.time || '';
        const venue = document.createElement('span');
        venue.className = 'event-venue';
        venue.textContent = eventData.venue || '';
        const address = document.createElement('span');
        address.className = 'event-address';
        address.textContent = eventData.address || '';
        card.append(type, date, time, venue, address);
        if (eventData.mapsUrl) {
          const link = document.createElement('a');
          link.className = 'event-map';
          link.href = eventData.mapsUrl;
          link.target = '_blank';
          link.rel = 'noopener';
          link.textContent = 'Buka Peta';
          card.append(link);
        }
        grid.append(card);
      });
      const note = document.getElementById('events-note');
      if (note && sections && sections.eventIntro) note.textContent = sections.eventIntro;
    }

    renderInvitationGift(gift, rsvpConfig, sections, buttons) {
      const section = document.getElementById('invitation-gift');
      if (!section || !gift) return;
      const heading = document.getElementById('inv-gift-heading');
      if (heading && sections && sections.giftTitleBefore) {
        heading.textContent = `${sections.giftTitleBefore} ${sections.giftTitleEmphasis || ''}`.trim();
      }
      const note = document.getElementById('gift-note');
      if (note && gift.note) note.textContent = gift.note;
      const list = document.getElementById('gift-list');
      const rows = [...(Array.isArray(gift.accounts) ? gift.accounts : []), ...(Array.isArray(gift.ewallet) ? gift.ewallet : [])];
      if (list && rows.length) {
        list.textContent = '';
        rows.forEach(row => {
          const numberValue = String(row.accountNumber || row.number || '');
          const item = document.createElement('div');
          item.className = 'gift-row';
          const bankLine = document.createElement('span');
          bankLine.className = 'gift-bank-line';
          if (row.logo) {
            const logo = document.createElement('img');
            logo.className = 'gift-logo';
            logo.src = String(row.logo).replace(/^\/+/, '');
            logo.alt = '';
            logo.setAttribute('aria-hidden', 'true');
            bankLine.append(logo);
          }
          const bank = document.createElement('strong');
          bank.className = 'gift-bank';
          bank.textContent = row.bank || '';
          bankLine.append(bank);
          const number = document.createElement('span');
          number.className = 'gift-number';
          number.textContent = numberValue;
          const holder = document.createElement('span');
          holder.className = 'gift-holder';
          holder.textContent = row.holder || '';
          const copy = document.createElement('button');
          copy.type = 'button';
          copy.className = 'gift-copy';
          copy.dataset.copy = numberValue;
          copy.textContent = 'Salin';
          item.append(bankLine, number, holder, copy);
          list.append(item);
        });
      }
      section.hidden = false;
    }

    async handleGiftCopy(button) {
      const value = button.dataset.copy || '';
      if (!value) return;
      const ok = await this.copyGiftText(value);
      const feedback = document.getElementById('copy-feedback');
      if (feedback) feedback.textContent = ok ? 'Nomor tersalin.' : 'Gagal menyalin — silakan salin manual.';
      if (ok) {
        const previous = button.textContent;
        button.textContent = 'Tersalin';
        window.setTimeout(() => {
          button.textContent = previous;
          if (feedback && feedback.textContent === 'Nomor tersalin.') feedback.textContent = '';
        }, 2500);
      }
    }

    copyGiftText(value) {
      const fallback = () => this.copyGiftViaArea(value);
      try {
        if (navigator.clipboard && window.isSecureContext) {
          return navigator.clipboard.writeText(value).then(() => true).catch(fallback);
        }
      } catch (error) {
        return Promise.resolve(fallback());
      }
      return Promise.resolve(fallback());
    }

    copyGiftViaArea(value) {
      try {
        const area = document.createElement('textarea');
        area.value = value;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch (error) {
        return false;
      }
    }

    handleAction(action) {
      const [name, value] = action.split(':');
      if (!['interact', 'download'].includes(name)) this.audio.effect('choice');
      if (['new', 'resume'].includes(name) && this.modal.open) this.closeModal();
      switch (name) {
        case 'invitation-open': this.openInvitation(); break;
        case 'invitation-play': this.startGameFromInvitation(); break;
        case 'invitation-back': this.returnToInvitation(); break;
        case 'invitation-skip': this.closeInvitation(); break;
        case 'new': this.beginNewGame(); break;
        case 'resume': this.resumeGame(); break;
        case 'confirm-new': this.openRestartConfirmation(); break;
        case 'restart-yes': this.closeModal(); this.beginNewGame(); break;
        case 'first-reply': this.beginRenataReply(); break;
        case 'room-explore': this.enterRoomExplore(); break;
        case 'return-chat': this.returnToChat(); break;
        case 'pet-boku': this.petBoku(); break;
        case 'finish-chat': this.completeCurrentChapter(); break;
        case 'choose-chat': {
          const choice = this.chapter.choices.find(item => item.id === value);
          if (!choice) return;
          this.progress.chatChoice = choice.id;
          this.beginRenataReply();
          break;
        }
        case 'begin-bus': this.setPhase('bus-play'); break;
        case 'bus-lane-up': this.changeBusLane(-1); break;
        case 'bus-lane-down': this.changeBusLane(1); break;
        case 'finish-bus': this.completeCurrentChapter(); break;
        case 'begin-ferry': this.setPhase('ferry-play'); break;
        case 'ferry-lane-left': this.changeFerryLane(-1); break;
        case 'ferry-lane-right': this.changeFerryLane(1); break;
        case 'finish-ferry': this.completeCurrentChapter(); break;
        case 'interact': this.interact(); break;
        case 'next-meeting': this.meetingStep = 1; this.renderStage(); this.focusCurrentPhase(); this.audio.effect('choice'); break;
        case 'finish-meeting': this.completeCurrentChapter(); break;
        case 'proposal-choices': this.setPhase('proposal-choice'); break;
        case 'choose-proposal': {
          const choice = this.chapter.choices.find(item => item.id === value);
          if (!choice) return;
          this.progress.proposalChoice = choice.id;
          this.setPhase('proposal-response');
          this.announce(`Renata: ${choice.response}`);
          break;
        }
        case 'finish-proposal': this.completeCurrentChapter(); break;
        case 'next-chapter': this.nextChapter(); break;
        case 'chapter': this.handleChapterClick(Number(value)); break;
        case 'album': this.openAlbum(); break;
        case 'memory': this.openMemory(Number(value)); break;
        case 'guide': this.openGuide(); break;
        case 'close-modal': this.closeModal(); break;
        case 'unpause': this.togglePause(); break;
        case 'download': this.downloadSouvenir(); break;
      }
    }

    handleChapterClick(index) {
      if (!Number.isInteger(index) || index < 0 || index > 5) return;
      const progress = this.viewProgress;
      if (progress && progress.completed.includes(index)) return this.openMemory(index);
      if (this.mode === 'menu' && !progress && index === 0) return this.beginNewGame();
      if (this.mode === 'menu' && progress && index === progress.chapter) return this.resumeGame();
      if (this.mode === 'playing' && this.progress.chapter === index) {
        this.canvas.focus({ preventScroll: true });
        this.showToast(this.chapter.objective);
      }
    }

    selectedChat() { return this.chapter.choices.find(choice => choice.id === this.progress.chatChoice) || this.chapter.choices[0]; }
    selectedProposal() { return this.chapter.choices.find(choice => choice.id === this.progress.proposalChoice) || this.chapter.choices[1]; }
    nextChapterLabel() {
      return ['Lanjut ke cerita kucing', 'Lanjut ke perjalanan bus', 'Lanjut ke penyeberangan', 'Lanjut ke pertemuan', 'Lanjut ke cinta dan lamaran'][this.progress.chapter] || 'Lanjutkan';
    }

    getBounds() {
      if (this.phase === 'room-explore') return { minX: 88, maxX: 168, minY: 236, maxY: 277 };
      if (this.phase === 'bus-play') return { minX: 0, maxX: 640, minY: 165, maxY: 285 };
      return { minX: 65, maxX: 575, minY: 200, maxY: 285 };
    }

    getRoomHotspots() {
      return [
        { kind: 'boku', x: 68, y: 273, targetX: 91, targetY: 273, label: 'Elus Boku' },
        { kind: 'phone', x: 150, y: 224, targetX: 150, targetY: 240, label: 'Kembali ngobrol' }
      ];
    }

    getNearestRoomHotspot() {
      return this.getRoomHotspots().sort((a, b) => this.distanceTo(a) - this.distanceTo(b))[0];
    }

    getHotspot() {
      if (this.phase === 'room-explore') return this.getNearestRoomHotspot();
      return { x: this.renata.x, y: this.renata.y, label: 'RENATA' };
    }

    distanceTo(point) { return Math.hypot(this.player.x - point.x, this.player.y - point.y); }

    enterRoomExplore() {
      if (!['chat-first', 'chat-cats', 'chat-response'].includes(this.phase)) return;
      this.finishRenataReply(false);
      this.returnChatPhase = this.phase;
      this.setPhase('room-explore');
    }

    returnToChat() {
      const allowed = this.progress.chapter === 0 ? ['chat-first', 'chat-response'] : ['chat-cats', 'chat-response'];
      if (!allowed.includes(this.returnChatPhase)) this.returnChatPhase = Logic.phaseForChapter(this.progress.chapter);
      this.setPhase(this.returnChatPhase);
    }

    petBoku() {
      this.destination = null;
      this.clearInput();
      this.bokuPetTimer = 2;
      this.bokuPetCount += 1;
      this.spawnHearts(68, 256, 6);
      this.audio.effect('heart');
      this.showToast('Boku senang dielus.', 1800);
      this.saveProgress();
    }

    activateRoomHotspot(hotspot) {
      if (hotspot.kind === 'phone') this.returnToChat();
      else this.petBoku();
    }

    interact() {
      if (this.paused || this.modal.open || !movementPhases.has(this.phase)) return;
      if (this.phase === 'room-explore') {
        const hotspot = this.getNearestRoomHotspot();
        if (this.distanceTo(hotspot) < 30) this.activateRoomHotspot(hotspot);
        else {
          this.destination = { x: hotspot.targetX, y: hotspot.targetY, kind: hotspot.kind };
          this.showToast(hotspot.kind === 'boku' ? 'Menuju Boku.' : 'Menuju ponsel.');
        }
        return;
      }
      if (this.distanceTo(this.getHotspot()) < 65) {
        this.setPhase('meet-dialog');
      } else {
        this.destination = this.getHotspot();
        this.showToast('Rahmad berjalan mendekati Renata.');
      }
    }

    changeBusLane(delta) {
      if (this.phase !== 'bus-play' || this.paused || this.modal.open || !this.bus) return;
      if (this.bus.changeLane(delta)) {
        this.audio.effect('choice');
        this.renderHud();
        this.updateBusLaneDisplay();
        this.saveProgress();
      }
    }

    changeFerryLane(delta) {
      if (this.phase !== 'ferry-play' || this.paused || this.modal.open || !this.ferry) return;
      if (this.ferry.changeLane(delta)) {
        this.audio.effect('choice');
        this.renderHud();
        this.updateFerryLaneDisplay();
        this.saveProgress();
      }
    }

    onCanvasPointer(event) {
      if (this.mode !== 'playing' || this.paused || this.modal.open) return;
      if (this.phase === 'ferry-play') {
        event.preventDefault();
        this.canvas.focus({ preventScroll: true });
        if (!this.ferry || this.ferry.docking) return;
        const rect = this.canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * 640;
        let lane = 0, distance = Infinity;
        Logic.FERRY_CONFIG.laneX.forEach((value, index) => { if (Math.abs(x - value) < distance) { distance = Math.abs(x - value); lane = index; } });
        if (this.ferry.setLane(lane)) { this.audio.effect('choice'); this.renderHud(); this.updateFerryLaneDisplay(); this.saveProgress(); }
        return;
      }
      if (this.phase === 'bus-play') {
        event.preventDefault();
        this.canvas.focus({ preventScroll: true });
        if (!this.bus || this.bus.approaching) return;
        const rect = this.canvas.getBoundingClientRect();
        const y = (event.clientY - rect.top) / rect.height * 360;
        let lane = 0, distance = Infinity;
        Logic.BUS_CONFIG.laneY.forEach((value, index) => { if (Math.abs(y - value) < distance) { distance = Math.abs(y - value); lane = index; } });
        if (this.bus.setLane(lane)) { this.audio.effect('choice'); this.renderHud(); this.updateBusLaneDisplay(); this.saveProgress(); }
        return;
      }
      if (!movementPhases.has(this.phase)) return;
      event.preventDefault();
      this.canvas.focus({ preventScroll: true });
      const rect = this.canvas.getBoundingClientRect();
        const point = {
          x: clamp((event.clientX - rect.left) / rect.width * 640, this.getBounds().minX, this.getBounds().maxX),
          y: clamp((event.clientY - rect.top) / rect.height * 360, this.getBounds().minY, this.getBounds().maxY)
        };
        this.destination = point;
      if (this.phase === 'room-explore') {
        const hotspot = this.getRoomHotspots().find(item => Math.hypot(point.x - item.x, point.y - item.y) < 35);
        if (hotspot) this.destination = { x: hotspot.targetX, y: hotspot.targetY, kind: hotspot.kind };
      }
      if (this.phase === 'meet-walk' && Math.hypot(point.x - this.renata.x, point.y - this.renata.y) < 70) this.destination = { x: this.renata.x - 35, y: this.renata.y + 12 };
    }

    onKeyDown(event) {
      if (this.modal.open || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      if (this.invitationOpen) {
        if (event.code === 'Escape') {
          event.preventDefault();
          if (!event.repeat) this.closeInvitation();
          return;
        }
        if (event.code === 'Tab') {
          const focusables = [...this.invitation.querySelectorAll('button, input, textarea')].filter(element => !element.disabled && element.offsetParent !== null && element.tabIndex >= 0);
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          return;
        }
        return;
      }
      if (event.code === 'Escape' || event.code === 'KeyP') {
        if (this.mode === 'playing') { event.preventDefault(); if (!event.repeat) this.togglePause(); }
        return;
      }
      if (this.paused) return;
      if (event.code === 'Enter' && !['BUTTON', 'A'].includes(event.target.tagName)) {
        event.preventDefault();
        if (this.mode === 'menu') return this.savedProgress ? this.resumeGame() : this.beginNewGame();
        if (this.mode === 'ending') return this.openAlbum();
        if (this.phase === 'chat-first') return this.setPhase('chat-response');
        if (this.phase === 'bus-intro') return this.setPhase('bus-play');
        if (this.phase === 'bus-finished') return this.completeCurrentChapter();
        if (this.phase === 'ferry-intro') return this.setPhase('ferry-play');
        if (this.phase === 'ferry-finished') return this.completeCurrentChapter();
        if (this.phase === 'meet-dialog') return this.handleAction(this.meetingStep === 0 ? 'next-meeting' : 'finish-meeting');
        if (this.phase === 'proposal-intro') return this.setPhase('proposal-choice');
        if (this.phase === 'proposal-response') return this.completeCurrentChapter();
        if (this.phase === 'chapter-complete') return this.nextChapter();
        if (this.phase === 'chat-response') return this.completeCurrentChapter();
        if (this.phase === 'chat-cats' || this.phase === 'proposal-choice') return this.showToast('Pilih salah satu balasan pada layar.');
        if (movementPhases.has(this.phase)) return this.interact();
      }
      if (this.phase === 'ferry-play' && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(event.code)) {
        event.preventDefault();
        this.changeFerryLane(event.code === 'ArrowLeft' || event.code === 'KeyA' ? -1 : 1);
        return;
      }
      if (this.phase === 'bus-play' && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) {
        event.preventDefault();
        this.changeBusLane(event.code === 'ArrowUp' || event.code === 'KeyW' ? -1 : 1);
        return;
      }
      if (movementPhases.has(this.phase)) {
        if (event.code === 'KeyE' && !event.repeat) { event.preventDefault(); this.interact(); return; }
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) {
          event.preventDefault();
          this.keys.add(event.code);
          this.destination = null;
        }
      }
      if (!event.repeat && ['chat-cats', 'proposal-choice'].includes(this.phase) && ['Digit1', 'Digit2'].includes(event.code)) {
        event.preventDefault();
        this.overlay.querySelectorAll('.choice-button')[event.code === 'Digit1' ? 0 : 1]?.click();
      }
    }

    togglePause() {
      if (this.mode !== 'playing' || this.modal.open) return;
      this.paused = !this.paused;
      this.clearInput();
      this.audio.setPaused(this.paused || document.hidden);
      this.render();
      this.saveProgress();
      if (this.paused) this.focusCurrentPhase();
      else this.canvas.focus({ preventScroll: true });
    }

    async toggleSound() {
      const button = document.getElementById('sound-button');
      const enabled = await this.audio.setEnabled(!this.audio.enabled);
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', enabled ? 'Matikan suara' : 'Aktifkan suara');
      document.getElementById('sound-icon').setAttribute('href', enabled ? '#i-volume' : '#i-muted');
      document.getElementById('sound-label').textContent = enabled ? 'Suara aktif' : 'Suara mati';
      if (enabled) this.showToast('Suara suasana aktif.');
      else if (!this.audio.available) this.showToast('Browser ini tidak menyediakan audio.');
      else this.showToast('Suara dimatikan.');
      this.announce(enabled ? 'Suara suasana aktif.' : 'Suara dimatikan.');
    }

    update(dt) {
      if (!this.paused && !this.modal.open && !document.hidden) {
        this.time += dt;
        if (this.mode === 'playing') {
          if (this.phase === 'bus-play' && this.bus) {
            const before = this.bus.collected.filter(Boolean).length;
            this.bus.step(dt);
            const count = this.bus.collected.filter(Boolean).length;
            if (count !== this.busHeartCount) {
              if (count > before) {
                this.audio.effect('heart');
                this.spawnHearts(this.bus.getBusX() + 52, this.bus.busY, 7);
                this.announce(`${count} dari lima hati terkumpul.`);
                if (count === 5) this.showToast('Lima hati terkumpul. Gerbang dermaga masuk dari kanan.', 2500);
              }
              this.busHeartCount = count;
              this.renderHud();
            }
            if (this.bus.laneIndex !== this.lastBusLane) {
              this.lastBusLane = this.bus.laneIndex;
              this.updateBusLaneDisplay();
            }
            if (this.bus.approaching !== this.lastBusApproach) {
              this.lastBusApproach = this.bus.approaching;
              this.renderHud();
              this.renderControls();
            }
            if (this.bus.finished) {
              this.progress.phase = 'bus-finished';
              this.destination = null;
              this.clearInput();
              this.audio.effect('complete');
              this.render();
              this.saveProgress();
              this.focusCurrentPhase();
            }
          } else if (this.phase === 'ferry-play' && this.ferry) {
            const before = this.ferry.heartsCollected;
            this.ferry.step(dt);
            if (this.ferry.heartsCollected !== this.ferryHeartCount) {
              if (this.ferry.heartsCollected > before) {
                this.audio.effect('heart');
                this.spawnHearts(this.ferry.boatX, this.ferry.boatY - 25, 5);
                this.announce(`${this.ferry.heartsCollected} hati bonus terkumpul.`);
              }
              this.ferryHeartCount = this.ferry.heartsCollected;
              this.renderHud();
            }
            if (this.ferry.laneIndex !== this.lastFerryLane) {
              this.lastFerryLane = this.ferry.laneIndex;
              this.updateFerryLaneDisplay();
            }
            if (this.ferry.docking !== this.lastFerryDocking) {
              this.lastFerryDocking = this.ferry.docking;
              this.showToast('Daratan terlihat. Kapal menuju dermaga pulau.', 2500);
              this.renderHud();
              this.renderControls();
            } else {
              const percent = Math.min(100, Math.floor(this.ferry.distance / Logic.FERRY_CONFIG.routeLength * 100));
              if (percent !== this.lastFerryPercent) { this.lastFerryPercent = percent; this.renderHud(); }
            }
            if (this.ferry.finished) {
              this.progress.phase = 'ferry-finished';
              this.destination = null;
              this.clearInput();
              this.audio.effect('complete');
              this.render();
              this.saveProgress();
              this.focusCurrentPhase();
            }
          } else if (movementPhases.has(this.phase)) this.updateMovement(dt);
          this.saveTimer += dt;
          if (this.saveTimer >= 2) { this.saveTimer = 0; this.saveProgress(); }
        }
        if (this.bokuPetTimer > 0) this.bokuPetTimer = Math.max(0, this.bokuPetTimer - dt);
        if (this.messageEntrance > 0) this.messageEntrance = Math.max(0, this.messageEntrance - dt);
        if (this.replyPending) {
          this.replyTimer -= dt;
          if (this.replyTimer <= 0) this.finishRenataReply(true);
        }
        this.updateParticles(dt);
        this.audio.update(dt);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.toastElement.hidden = true;
      }
    }

    updateMovement(dt) {
      const bounds = this.getBounds();
      const destinationKind = this.destination?.kind;
      let dx = 0, dy = 0;
      const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touchDirection === 'left';
      const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touchDirection === 'right';
      const up = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touchDirection === 'up';
      const down = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.touchDirection === 'down';
      dx = Number(right) - Number(left);
      dy = Number(down) - Number(up);
      if (!dx && !dy && this.destination) {
        dx = this.destination.x - this.player.x;
        dy = this.destination.y - this.player.y;
        if (Math.hypot(dx, dy) < 4) { this.destination = null; dx = dy = 0; }
      }
      const length = Math.hypot(dx, dy);
      this.player.moving = length > 0;
      if (!length) return;
      dx /= length; dy /= length;
      const distance = Math.min(108 * dt, this.destination && !this.keys.size && !this.touchDirection ? length : Infinity);
      this.player.x = clamp(this.player.x + dx * distance, bounds.minX, bounds.maxX);
      this.player.y = clamp(this.player.y + dy * distance, bounds.minY, bounds.maxY);
      this.player.direction = 'down';
      if (this.phase === 'room-explore') {
        const target = this.getRoomHotspots().find(hotspot => hotspot.kind === destinationKind);
        if (target && this.distanceTo(target) < 30) {
          this.destination = null;
          this.clearInput();
          this.activateRoomHotspot(target);
        }
        return;
      }
      if (this.distanceTo(this.getHotspot()) < 65) {
        this.destination = null;
        this.clearInput();
        if (this.phase === 'meet-walk') {
          this.setPhase('meet-dialog');
          this.audio.effect('complete');
        }
      }
    }

    spawnHearts(x, y, count) {
      if (this.reducedMotion) return;
      for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: (Math.random() - 0.5) * 65, vy: -25 - Math.random() * 35, life: 1.1, maxLife: 1.1 });
    }

    updateParticles(dt) {
      this.particles.forEach(particle => { particle.life -= dt; particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 14 * dt; });
      this.particles = this.particles.filter(particle => particle.life > 0);
    }

    drawFrame() {
      const ctx = this.ctx;
      const scene = this.mode === 'menu' ? 'village' : this.mode === 'ending' ? 'village-evening' : this.chapter ? this.chapter.scene : 'village';
      ctx.clearRect(0, 0, 640, 360);
      ctx.imageSmoothingEnabled = false;
      Art.drawBackground(ctx, scene, { time: this.reducedMotion ? 0 : this.time, distance: this.bus ? this.bus.distance : this.ferry ? this.ferry.distance : 0, reducedMotion: this.reducedMotion });
      if (this.mode === 'menu') {
        const float = this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 1.8));
        Art.drawCharacter(ctx, 'tata', 447, 278, { direction: 'down', frontFacing: true, step: 0 });
        Art.drawCharacter(ctx, 'renata', 514, 278, { direction: 'down', frontFacing: true, step: 0 });
        Art.drawCharacter(ctx, 'boku', 420, 291, { step: 0 });
        Art.drawCharacter(ctx, 'momo', 542, 291, { step: 0 });
        Art.drawHeart(ctx, 481, 225 + float, { scale: 1.1, filled: true });
      } else if (this.mode === 'ending') {
        Art.drawCharacter(ctx, 'tata', 448, 277, { direction: 'down', frontFacing: true, step: 0 });
        Art.drawCharacter(ctx, 'renata', 509, 277, { direction: 'down', frontFacing: true, step: 0 });
        Art.drawCharacter(ctx, 'boku', 421, 291, { step: 0 });
        Art.drawCharacter(ctx, 'momo', 538, 291, { step: 0 });
        Art.drawHeart(ctx, 479, 223 + (this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 1.8))), { scale: 1.1, filled: true });
      } else if (this.phase === 'room-explore') {
        Art.drawChatState(ctx, {
          exploring: true, activeSpeaker: 'renata', time: this.reducedMotion ? 0 : this.time, reducedMotion: this.reducedMotion,
          tata: { x: this.player.x, y: this.player.y, direction: 'down', moving: this.player.moving, step: this.walkStep() }
        });
        this.getRoomHotspots().forEach(hotspot => this.drawHotspot(ctx, hotspot.x, hotspot.y - (hotspot.kind === 'boku' ? 33 : 37), hotspot.kind === 'boku' ? 'BOKU' : 'PONSEL'));
        if (this.bokuPetTimer > 0) Art.drawHeart(ctx, 68, 248 + (this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 5))), { scale: 1, filled: true });
        const nearest = this.getNearestRoomHotspot();
        const touchLabel = this.distanceTo(nearest) < 30 ? nearest.label : 'Interaksi';
        const touchText = document.getElementById('touch-action').querySelector('span');
        if (touchText.textContent !== touchLabel) touchText.textContent = touchLabel;
        if (this.distanceTo(nearest) < 30 && !this.paused && !this.modal.open) this.showInteractionHint('E', nearest.label);
        else this.hideWalkHint();
      } else if (this.progress.chapter === 0 || this.progress.chapter === 1) {
        const activeSpeaker = this.phase === 'chat-response' && this.progress.chapter === 1 ? 'renata' : 'tata';
        Art.drawChatState(ctx, { activeSpeaker, typing: this.replyPending && activeSpeaker === 'renata', time: this.reducedMotion ? 0 : this.time, reducedMotion: this.reducedMotion });
      } else if (this.progress.chapter === 2) {
        this.drawBusScene(ctx);
      } else if (this.progress.chapter === 3) {
        this.drawFerryScene(ctx);
      } else if (this.progress.chapter === 4) {
        Art.drawCharacter(ctx, 'renata', this.renata.x, this.renata.y, { direction: 'down', frontFacing: true, step: 0 });
        this.drawWalkingCharacter(ctx);
        if (this.phase === 'meet-walk') {
          this.drawHotspot(ctx, this.renata.x, this.renata.y - 66, 'RENATA');
          if (this.distanceTo(this.renata) < 65 && !this.paused && !this.modal.open) this.showInteractionHint('E', 'Temui Renata');
          else this.hideWalkHint();
        } else this.hideWalkHint();
      } else if (this.progress.chapter === 5) {
        Art.drawCharacter(ctx, 'tata', this.player.x, this.player.y, { direction: 'down', frontFacing: true, step: 0 });
        Art.drawCharacter(ctx, 'renata', this.renata.x, this.renata.y, { direction: 'down', frontFacing: true, step: 0 });
        if (this.phase !== 'proposal-intro' && !this.reducedMotion) Art.drawHeart(ctx, 492, 213 + Math.round(Math.sin(this.time * 2)), { scale: 1, filled: true });
      }
      this.particles.forEach(particle => {
        ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
        Art.drawHeart(ctx, particle.x, particle.y, { scale: .65, filled: true });
      });
      ctx.globalAlpha = 1;
    }

    walkStep() {
      if (!this.player.moving || this.reducedMotion) return 0;
      return [1, 2, 1, 3][Math.floor(this.time * 8) % 4];
    }

    drawWalkingCharacter(ctx) {
      Art.drawCharacter(ctx, 'tata', this.player.x, this.player.y, { direction: 'down', frontFacing: true, crabWalk: this.player.moving && !this.reducedMotion, step: this.walkStep() });
    }

    drawBusScene(ctx) {
      const bus = this.bus;
      const config = Logic.BUS_CONFIG;
      const busX = bus ? bus.getBusX() : config.busX;
      const busY = bus ? bus.busY : config.laneY[1];
      const gate = bus ? bus.getGate() : { x: config.gateX, y: config.gateY, scale: config.gateScale, visible: false, approachProgress: 0, arrived: false };
      if (gate.visible) Art.drawDockGate(ctx, gate.x, gate.y, { scale: gate.scale, barrierOpen: gate.barrierOpen, arrived: gate.arrived });
      if (bus) {
        bus.getVisibleHoles().forEach(hole => Art.drawHole(ctx, hole.x, hole.y, hole.width));
        bus.getVisibleHearts().filter(heart => heart.active && !heart.collected).forEach(heart => {
          const bob = this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 3 + heart.index) * 2);
          Art.drawHeart(ctx, heart.x, heart.y + bob, { scale: 1.35, filled: true });
        });
      } else if (this.phase === 'bus-intro') {
        Art.drawHeart(ctx, 350, config.laneY[1], { scale: 1.35, filled: true });
        Art.drawHole(ctx, 410, config.laneY[0], 46);
      }
      if (bus && bus.approaching && !bus.finished) {
        ctx.fillStyle = '#EFE1C4';
        for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(busX) - 28 - i * 8, Math.round(busY) - 16 + i * 16, 18 - i * 3, 2);
      }
      Art.drawBus(ctx, busX, busY + config.busHeight / 2, { time: this.time, bump: bus ? bus.slow > 0 : false });
      this.drawLaneMarkers(ctx, bus ? bus.laneIndex : 1);
    }

    drawLaneMarkers(ctx, activeLane) {
      Logic.BUS_CONFIG.laneY.forEach((y, index) => {
        ctx.fillStyle = index === activeLane ? '#537D9C' : '#FFFCF3';
        ctx.fillRect(12, y - 11, 27, 22);
        ctx.font = '600 15px "Pixelify Sans", monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = index === activeLane ? '#FFFCF3' : '#2F493A';
        ctx.fillText(String(index + 1), 25, y + 5);
      });
    }

    drawGateLabel(ctx, gate) {
      const y = gate.y - 172 * gate.scale - 18;
      ctx.fillStyle = '#FFFCF3'; ctx.fillRect(Math.round(gate.x) - 54, Math.round(y) - 14, 108, 22);
      ctx.font = '600 14px "Pixelify Sans", monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#2F493A'; ctx.fillText(gate.arrived ? 'TIBA DI DERMAGA' : 'DERMAGA →', Math.round(gate.x), Math.round(y) + 2);
    }

    drawFerryScene(ctx) {
      const ferry = this.ferry;
      const config = Logic.FERRY_CONFIG;
      const boat = ferry ? ferry.getBoat() : { x: 320, y: config.boatY, laneIndex: 1 };
      const island = ferry ? ferry.getIsland() : { visible: false };
      if (island.visible) Art.drawDestinationIsland(ctx, island.x, island.y, { scale: island.scale });
      if (ferry) {
        ferry.getVisibleObstacles().forEach(obstacle => {
          if (obstacle.y < -60 || obstacle.y > 420) return;
          if (obstacle.kind === 'island') Art.drawSmallIsland(ctx, obstacle.x, obstacle.y, { scale: 1 });
          else Art.drawRock(ctx, obstacle.x, obstacle.y, { scale: 1 });
        });
        ferry.getVisibleHearts().filter(heart => heart.active && !heart.collected && heart.y > -40 && heart.y < 400).forEach(heart => {
          Art.drawHeart(ctx, heart.x, heart.y + (this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 3 + heart.index) * 2)), { scale: 1.3, filled: true });
        });
      } else if (this.phase === 'ferry-intro') {
        Art.drawHeart(ctx, 200, 110, { scale: 1.3, filled: true });
        Art.drawRock(ctx, 440, 165, { scale: 1 });
        Art.drawSmallIsland(ctx, 320, 200, { scale: 1 });
      }
      Art.drawBoatRunner(ctx, boat.x, boat.y, { time: this.time, bump: ferry ? ferry.slow > 0 : false });
      this.drawFerryLaneMarkers(ctx, boat.laneIndex);
    }

    drawFerryLaneMarkers(ctx, activeLane) {
      Logic.FERRY_CONFIG.laneX.forEach((x, index) => {
        ctx.fillStyle = index === activeLane ? '#537D9C' : '#FFFCF3';
        ctx.fillRect(x - 22, 332, 44, 22);
        ctx.font = '600 15px "Pixelify Sans", monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = index === activeLane ? '#FFFCF3' : '#2F493A';
        ctx.fillText(String(index + 1), x, 348);
      });
    }

    drawHotspot(ctx, x, y, label) {
      const offset = this.reducedMotion ? 0 : Math.round(Math.sin(this.time * 2.6) * 2);
      const yy = y + offset;
      ctx.fillStyle = '#FFFCF3';
      ctx.fillRect(Math.round(x) - 6, yy - 6, 12, 12);
      ctx.fillStyle = '#D6A64D';
      ctx.fillRect(Math.round(x) - 3, yy - 3, 6, 6);
      ctx.font = '600 13px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFCF3';
      ctx.fillText(label, Math.round(x) + 1, yy - 12 + 1);
      ctx.fillStyle = '#2F493A';
      ctx.fillText(label, Math.round(x), yy - 12);
    }

    showInteractionHint(key, label) {
      const text = `<span class="keycap">${escape(key)}</span>${escape(label)}`;
      if (this.hint.innerHTML !== text) this.hint.innerHTML = text;
      this.hint.hidden = false;
      if (this.phase === 'room-explore' && window.innerWidth > 700) {
        const tip = this.overlay.querySelector('.room-walk-tip');
        if (tip) tip.hidden = true;
      }
    }
    hideWalkHint() {
      if (!movementPhases.has(this.phase)) return;
      this.hint.hidden = true;
      if (this.phase === 'room-explore') {
        const tip = this.overlay.querySelector('.room-walk-tip');
        if (tip) tip.hidden = false;
      }
    }

    frame(timestamp) {
      const dt = this.lastFrame ? clamp((timestamp - this.lastFrame) / 1000, 0, .05) : 0;
      this.lastFrame = timestamp;
      if (!this.invitationOpen) {
        this.update(dt);
        this.drawFrame();
      } else {
        this.audio.update(dt);
      }
      window.requestAnimationFrame(this.frame);
    }

    openModal(title, content) {
      this.modalReturnFocus = document.activeElement;
      document.getElementById('modal-title').textContent = title;
      this.modalContent.innerHTML = content;
      this.clearInput();
      if (!this.modal.open) this.modal.showModal();
      this.modalContent.scrollTop = 0;
      UI.drawPortraits(this.modal);
      this.drawMemoryCanvases();
      this.audio.setPaused(true);
    }

    closeModal() { if (this.modal.open) this.modal.close(); }

    openGuide() {
      this.openModal('Cara bermain', `<div class="guide-grid"><section class="guide-section"><h3>Di keyboard</h3><div class="guide-row">${icon('up')}<div><strong>← atau →</strong><p>Pindah tiga jalur kapal untuk menghindari batu dan pulau kecil. Kapal maju otomatis; hati adalah bonus. Daratan muncul menjelang ujung rute, lalu kapal bersandar di pulau.</p></div></div><div class="guide-row">${icon('message')}<div><strong>E atau Enter</strong><p>Berinteraksi, membuka percakapan, atau melanjutkan cerita.</p></div></div><div class="guide-row">${icon('heart')}<div><strong>↑ atau ↓</strong><p>Pindah di antara tiga jalur untuk menghindari lubang dan mengambil hati acak. Bus maju otomatis. Setelah lima hati, gerbang masuk perlahan dari kanan dan bus bergerak ke kanan hingga mencapai gerbang.</p></div></div><div class="guide-row">${icon('pause')}<div><strong>Esc atau P</strong><p>Jeda dan lanjutkan permainan.</p></div></div></section><section class="guide-section"><h3>Di ponsel</h3><div class="guide-row">${icon('arrow')}<div><strong>Tombol arah atau ketuk tujuan</strong><p>Gunakan arah untuk berjalan. Kamu juga bisa mengetuk dek atau Renata untuk menuju ke sana.</p></div></div><div class="guide-row">${icon('message')}<div><strong>Kiri dan Kanan</strong><p>Gunakan tombol Kiri dan Kanan, atau ketuk jalur laut untuk berpindah. Hati bonus tidak menentukan kapan kapal bersandar.</p></div></div><div class="guide-row">${icon('up')}<div><strong>Naik dan Turun</strong><p>Gunakan tombol Naik dan Turun, atau ketuk salah satu jalur di layar. Lubang hanya memperlambat bus dan tidak mengurangi hati.</p></div></div><div class="guide-row">${icon('book')}<div><strong>Pilih balasan</strong><p>Ketuk salah satu bubble chat atau kata lamaran. Di keyboard, tekan 1 atau 2.</p></div></div></section></div><div class="guide-note">Babak yang selesai tersimpan otomatis di browser ini. Album dapat dibuka kembali tanpa menghapus perjalananmu.</div><div class="modal-actions">${UI.button('Kembali ke game', 'close-modal', 'primary-button', 'arrow')}</div>`);
    }

    openAlbum() {
      const progress = this.viewProgress;
      const completed = progress ? progress.completed : [];
      let content;
      if (!completed.length) {
        content = `<div class="album-empty"><div class="album-empty-mark">${icon('heart')}</div><h3>Masih kosong, untuk sekarang</h3><p>${escape(this.story.emptyAlbum)}</p>${this.mode === 'menu' ? UI.button('Mulai cerita', progress ? 'resume' : 'new', 'primary-button', 'arrow') : UI.button('Kembali ke perjalanan', 'close-modal', 'primary-button', 'arrow')}</div>`;
      } else {
        content = `<p class="album-description">${completed.length} dari enam kenangan telah terangkai. Kenangan ini berasal dari cerita di dalam game.</p><div class="album-grid">${this.story.chapters.map((chapter, index) => {
          const unlocked = completed.includes(index);
          return `<article class="memory-card${unlocked ? '' : ' locked'}"><canvas width="640" height="360" data-memory-scene="${index}" aria-label="Ilustrasi ${escape(chapter.title)}"></canvas><div class="memory-card-body"><h3>${escape(chapter.memoryTitle)}</h3>${unlocked ? `<p>${escape(chapter.complete)}</p>${UI.button('Lihat kenangan', `memory:${index}`, 'text-button')}` : `<small>${icon('lock')}Belum terbuka</small><p>Selesaikan babak ini untuk mengisinya.</p>`}</div></article>`;
        }).join('')}</div>`;
      }
      this.openModal(this.story.memoryAlbumTitle, content);
    }

    openMemory(index) {
      const progress = this.viewProgress;
      if (!progress || !progress.completed.includes(index)) return this.showToast('Selesaikan babak ini untuk membuka kenangannya.');
      const chapter = this.story.chapters[index];
      this.openModal(chapter.memoryTitle, `<canvas class="memory-detail-canvas" width="640" height="360" data-memory-scene="${index}" aria-label="Ilustrasi ${escape(chapter.title)}"></canvas><p class="memory-detail-text">${escape(chapter.memory)}</p><p class="guide-note">Ilustrasi ini adalah kenangan dalam game, bukan foto kejadian asli.</p><div class="modal-actions">${UI.button('Kembali ke album', 'album', 'secondary-button')}${UI.button('Tutup', 'close-modal', 'primary-button')}</div>`);
    }

    drawMemoryCanvases() {
      this.modalContent.querySelectorAll('[data-memory-scene]').forEach(canvas => this.drawMemoryScene(canvas, Number(canvas.dataset.memoryScene)));
    }

    drawMemoryScene(canvas, index) {
      const ctx = canvas.getContext('2d');
      const scenes = ['chat', 'chat', 'bus', 'ferry-runner', 'meeting', 'village-evening'];
      ctx.imageSmoothingEnabled = false;
      Art.drawBackground(ctx, scenes[index], { time: 0, distance: 0, reducedMotion: true });
      if (index === 0 || index === 1) {
        Art.drawChatState(ctx, { activeSpeaker: index === 0 ? 'tata' : 'renata', time: 0, reducedMotion: true });
      }
      if (index === 1) {
        Art.drawCharacter(ctx, 'boku', 247, 226, { scale: 2 });
        Art.drawCharacter(ctx, 'momo', 395, 226, { scale: 2 });
        Art.drawHeart(ctx, 320, 186, { scale: 1.8, filled: true });
      } else if (index === 2) {
        Art.drawDockGate(ctx, 520, 220, { scale: 0.78, barrierOpen: 1, arrived: true });
        Art.drawBus(ctx, 325, 194, { time: 0 });
        for (let i = 0; i < 5; i++) Art.drawHeart(ctx, 160 + i * 60, 95, { scale: 1.25, filled: true });
        ctx.font = '600 18px "Pixelify Sans", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#2F493A'; ctx.fillText('Lima hati, tiba di dermaga', 320, 40);
      } else if (index === 3) {
        Art.drawDestinationIsland(ctx, 320, 35, { scale: 1 });
        Art.drawBoatRunner(ctx, 320, 155, { time: 0 });
        Art.drawHeart(ctx, 165, 250, { scale: 1.3, filled: true });
        ctx.font = '600 18px "Pixelify Sans", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#2F493A'; ctx.fillText('Bersandar di pulau tujuan', 320, 330);
      } else if (index === 4) {
        Art.drawCharacter(ctx, 'tata', 310, 260, { direction: 'down', frontFacing: true });
        Art.drawCharacter(ctx, 'renata', 376, 260, { direction: 'down', frontFacing: true });
        Art.drawHeart(ctx, 343, 206, { scale: 1.2, filled: true });
      } else {
        Art.drawCharacter(ctx, 'tata', 275, 272, { direction: 'down', frontFacing: true });
        Art.drawCharacter(ctx, 'renata', 360, 272, { direction: 'down', frontFacing: true });
        Art.drawCharacter(ctx, 'boku', 232, 285, {});
        Art.drawCharacter(ctx, 'momo', 402, 285, {});
        Art.drawHeart(ctx, 319, 218, { scale: 1.8, filled: true });
      }
    }

    openStoryNotes() {
      this.openModal('Tentang prototipe ini', `<section class="notes-section"><h3>Kisah yang Anda ceritakan</h3><p>Prototipe ini dikembangkan dari <strong>story.md</strong> dan revisi Anda pada <strong>story-draft.md</strong>. Naskah asli tetap disimpan. Semua aset pixel art dibuat orisinal, dengan suasana cozy yang terinspirasi Stardew Valley.</p><h3>Rancangan sementara</h3><p>${escape(this.story.prototypeNote)}</p><ul><li>Percakapan dilakukan dari kamar masing-masing sesuai arahan Anda. Dekorasi kedua kamar, desa, kapal, dan tempat pertemuan adalah latar fiktif.</li><li>Warna Boku putih bertotol hitam dan Momo abu-abu mengikuti informasi Anda. Detail wajah masih memakai stilasi pixel art.</li><li>Urutan bus lalu kapal, tiga jalur, dan kendali naik/turun merupakan rancangan prototipe.</li><li>Dua pilihan chat sama-sama melanjutkan cerita. Responsnya berbeda, bukan penilaian benar atau salah.</li><li>Kata-kata lamaran adalah dialog draf. Kedua pilihan berakhir diterima Renata, sesuai arahan Anda.</li></ul><h3>Mengubah cerita</h3><p>Dialog dapat diubah di <strong>js/story-data.js</strong>. Gambar orisinal berada di <strong>js/art.js</strong>. Progres dan album disimpan di browser ini; tidak dikirim ke server.</p><div class="reset-section"><h3>Mulai kembali</h3><p>Mengulang cerita akan mengganti progres di browser ini. Kartu kenangan yang sudah diunduh tidak ikut terhapus.</p>${UI.button('Mulai dari awal', 'confirm-new', 'danger-button')}</div></section>`);
    }

    openRestartConfirmation() {
      this.openModal('Mulai cerita dari awal?', `<div class="notes-section"><p>Progres yang tersimpan di browser ini akan diganti dengan perjalanan baru. Keenam babak perlu dimainkan kembali untuk mengisi album.</p><p>Kartu kenangan yang sudah diunduh tetap ada di perangkatmu.</p></div><div class="modal-actions">${UI.button('Batal', 'close-modal', 'secondary-button')}${UI.button('Mulai ulang', 'restart-yes', 'danger-button')}</div>`);
    }

    createSouvenir() {
      const canvas = document.createElement('canvas');
      canvas.width = 960; canvas.height = 640;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#F4F0E5'; ctx.fillRect(0, 0, 960, 640);
      ctx.strokeStyle = '#2F493A'; ctx.lineWidth = 3; ctx.strokeRect(18, 18, 924, 604);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#2F493A'; ctx.font = '600 40px "Pixelify Sans", monospace'; ctx.fillText('Seberang Cerita Kita', 480, 72);
      ctx.fillStyle = '#64705F'; ctx.font = '600 18px Nunito, sans-serif'; ctx.fillText('Sebuah perjalanan dari layar ke hati', 480, 107);
      Art.drawCharacter(ctx, 'tata', 435, 223, { direction: 'down', frontFacing: true, scale: 3 });
      Art.drawCharacter(ctx, 'renata', 525, 223, { direction: 'down', frontFacing: true, scale: 3 });
      Art.drawCharacter(ctx, 'boku', 373, 240, { scale: 2 });
      Art.drawCharacter(ctx, 'momo', 587, 240, { scale: 2 });
      Art.drawHeart(ctx, 480, 159, { scale: 2, filled: true });
      ctx.fillStyle = '#2F493A'; ctx.font = '600 44px "Pixelify Sans", monospace'; ctx.fillText('Rahmad & Renata', 480, 293);
      this.story.chapters.forEach((chapter, index) => {
        const x = 54 + index * 145;
        const thumbnail = document.createElement('canvas'); thumbnail.width = 640; thumbnail.height = 360;
        this.drawMemoryScene(thumbnail, index);
        ctx.drawImage(thumbnail, x, 334, 124, 70);
        ctx.strokeStyle = '#C7CDBD'; ctx.lineWidth = 1; ctx.strokeRect(x, 334, 124, 70);
        ctx.fillStyle = '#2F493A'; ctx.font = '700 14px Nunito, sans-serif';
        ctx.fillText(['Sapaan', 'Boku & Momo', 'Bus & hati', 'Menyeberang', 'Pertemuan', 'Sebuah janji'][index], x + 62, 428);
      });
      ctx.fillStyle = '#713D38'; ctx.font = '600 30px "Pixelify Sans", monospace'; ctx.fillText('Dan sebuah “ya” untuk bersama.', 480, 493);
      ctx.fillStyle = '#64705F'; ctx.font = '600 15px Nunito, sans-serif'; ctx.fillText('Kenangan dalam game Seberang Cerita Kita', 480, 543);
      ctx.font = '400 14px Nunito, sans-serif'; ctx.fillText('Ilustrasi dan dialog fiktif. Aset pixel art orisinal.', 480, 570);
      return canvas;
    }

    downloadSouvenir() {
      try {
        const canvas = this.createSouvenir();
        canvas.toBlob(blob => {
          if (!blob) return this.showToast('Kartu belum dapat dibuat. Coba lagi.');
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url; link.download = 'kenangan-tata-renata.png';
          document.body.appendChild(link); link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          this.showToast('Kartu kenangan siap disimpan.');
        }, 'image/png');
      } catch (_) { this.showToast('Kartu belum dapat dibuat. Coba lagi.'); }
    }

    exportAssetPack() {
      return Object.fromEntries(Art.assetCatalog().map(asset => [asset.name, Art.createAsset(asset.name).toDataURL('image/png')]));
    }

    getDebugState() {
      return { mode: this.mode, phase: this.phase, paused: this.paused, progress: this.progress ? JSON.parse(JSON.stringify(this.progress)) : null, savedProgress: this.savedProgress ? JSON.parse(JSON.stringify(this.savedProgress)) : null, player: { ...this.player }, bus: this.bus ? this.bus.snapshot() : null, ferry: this.ferry ? this.ferry.snapshot() : null };
    }
  }

  try {
    if (!Art || !Logic || !Story) throw new Error('Modul game belum lengkap.');
    window.GameApp = new StoryGameApp();
  } catch (error) {
    console.error(error);
    document.getElementById('stage-overlay').innerHTML = '<div class="intro-overlay"><div class="intro-card"><h2>Game belum siap</h2><p>Pastikan semua folder game berada di tempat yang sama, lalu buka kembali index.html.</p></div></div>';
  }
})();
