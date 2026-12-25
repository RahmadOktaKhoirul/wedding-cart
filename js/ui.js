(function (root) {
  'use strict';
  const icon = (name, className) => `<svg class="${className || 'icon'}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const button = (label, action, kind, iconName) => `<button type="button" class="${kind || 'primary-button'}" data-action="${escape(action)}">${escape(label)}${iconName ? icon(iconName) : ''}</button>`;
  const hearts = (count, total) => {
    const length = total || 6;
    let markup = `<span class="heart-counter" aria-label="${Number(count)} dari ${length} hati">`;
    for (let i = 0; i < length; i++) markup += icon('heart', `icon${i < count ? ' filled' : ''}`);
    return markup + '</span>';
  };
  function portrait(id, className) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    canvas.dataset.portrait = id;
    canvas.className = className || '';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', (root.GameStory.characters[id] || {}).name || id);
    return canvas;
  }
  function drawPortraits(scope) {
    scope.querySelectorAll('canvas[data-portrait]').forEach(canvas => {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      root.PixelArt.drawPortrait(ctx, canvas.dataset.portrait, 0, 0, canvas.width);
    });
  }
  function message(speaker, text, entering) {
    const character = root.GameStory.characters[speaker] || root.GameStory.characters.tata;
    return `<div class="chat-message ${speaker === 'renata' ? 'renata' : 'tata'}${entering ? ' new-message' : ''}"><canvas width="64" height="64" data-portrait="${escape(character.id)}" aria-label="Potret ${escape(character.name)}"></canvas><div class="message-content"><span class="message-speaker">${escape(character.name)}</span><div class="message-bubble">${escape(text)}</div></div></div>`;
  }
  function dialog(speaker, text, actions) {
    const isRenata = speaker === 'renata';
    const name = isRenata ? 'Renata' : speaker === 'tata' ? 'Rahmad' : 'Catatan perjalanan';
    return `<div class="dialog-panel"><canvas width="64" height="64" data-portrait="${speaker === 'narrator' ? 'tata' : escape(speaker)}" class="dialog-portrait ${isRenata ? 'renata' : speaker === 'tata' ? '' : 'narrator'}" aria-label="${escape(name)}"></canvas><div class="dialog-body"><h2 class="dialog-speaker">${escape(name)}</h2><p class="dialog-text">${escape(text)}</p><div class="dialog-actions">${actions || ''}</div></div></div>`;
  }
  root.GameUI = { icon, escape, button, hearts, portrait, drawPortraits, message, dialog };
})(window);
