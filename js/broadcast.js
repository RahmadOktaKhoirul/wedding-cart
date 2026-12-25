(function () {
  'use strict';

  const Logic = window.GameLogic;
  const GUESTS_KEY = 'seberang-cerita-kita:broadcast-guests';
  const TEMPLATE_KEY = 'seberang-cerita-kita:broadcast-template';

  const els = {
    name: document.getElementById('bc-name'),
    phone: document.getElementById('bc-phone'),
    phoneHint: document.getElementById('bc-phone-hint'),
    link: document.getElementById('bc-link'),
    copyLink: document.getElementById('bc-copy-link'),
    openLink: document.getElementById('bc-open-link'),
    template: document.getElementById('bc-template'),
    reset: document.getElementById('bc-reset'),
    status: document.getElementById('bc-status'),
    preview: document.getElementById('bc-preview'),
    save: document.getElementById('bc-save'),
    copyPesan: document.getElementById('bc-copy-pesan'),
    wa: document.getElementById('bc-wa'),
    waHint: document.getElementById('bc-wa-hint'),
    bulk: document.getElementById('bc-bulk'),
    bulkAdd: document.getElementById('bc-bulk-add'),
    count: document.getElementById('bc-count'),
    exportCsv: document.getElementById('bc-export'),
    empty: document.getElementById('bc-empty'),
    list: document.getElementById('bc-list'),
  };

  // Tautan undangan selalu menunjuk ke halaman undangan (index), bukan panel ini.
  const pageUrl = location.href.split(/[?#]/)[0];
  const baseUrl = pageUrl.replace(/broadcast\.html$/i, 'index.html');

  function readJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return Array.isArray(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function readTemplate() {
    try {
      const saved = localStorage.getItem(TEMPLATE_KEY);
      if (saved && saved.trim()) return saved;
    } catch (error) { /* storage tidak tersedia — pakai default */ }
    return Logic.defaultBroadcastTemplate(window.WEDDFLIX);
  }

  function persistGuests() {
    try { localStorage.setItem(GUESTS_KEY, JSON.stringify(guests)); } catch (error) { /* abaikan */ }
    flashStatus();
  }

  function persistTemplate() {
    try { localStorage.setItem(TEMPLATE_KEY, template); } catch (error) { /* abaikan */ }
    flashStatus();
  }

  function flashStatus() {
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    els.status.textContent = `Tersimpan di browser • ${time}`;
  }

  let guests = readJson(GUESTS_KEY, []);
  let template = readTemplate();

  function currentName() {
    return els.name.value.trim();
  }

  function currentLink() {
    const name = currentName();
    return name ? `${baseUrl}?to=${encodeURIComponent(name)}` : baseUrl;
  }

  function messageFor(name, link) {
    return Logic.renderTemplate(template, name, link);
  }

  function waHref(text, phone) {
    const number = Logic.toWaNumber(phone);
    const encoded = encodeURIComponent(text);
    return number ? `https://wa.me/${number}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function renderCompose() {
    const name = currentName();
    const link = currentLink();
    const displayName = name || 'Tamu Undangan';
    const text = messageFor(displayName, link);

    els.link.value = link;
    els.openLink.href = link;
    els.preview.textContent = text;
    els.wa.href = waHref(text, els.phone.value);
    els.wa.textContent = Logic.toWaNumber(els.phone.value) ? 'Kirim ke WhatsApp' : 'Pilih Kontak WA';
    els.save.disabled = !name;

    const phone = els.phone.value.trim();
    if (!phone) {
      els.phoneHint.textContent = 'Tanpa nomor, tombol WA akan memilih kontak manual.';
    } else {
      const number = Logic.toWaNumber(phone);
      els.phoneHint.textContent = number ? `→ wa.me/${number}` : '→ nomor belum dikenali (pilih kontak manual)';
    }
  }

  function guestLink(guest) {
    return `${baseUrl}?to=${encodeURIComponent(guest.name)}`;
  }

  function guestMessage(guest) {
    return messageFor(guest.name, guestLink(guest));
  }

  function renderList() {
    els.count.textContent = String(guests.length);
    els.empty.hidden = guests.length > 0;
    els.exportCsv.hidden = guests.length === 0;
    els.list.textContent = '';

    guests.forEach(guest => {
      const item = document.createElement('li');
      item.className = 'guest-item';

      const top = document.createElement('div');
      top.className = 'guest-top';
      const info = document.createElement('div');
      info.className = 'guest-info';
      const name = document.createElement('p');
      name.className = 'guest-name';
      name.textContent = guest.name;
      const phone = document.createElement('p');
      phone.className = 'guest-phone';
      phone.textContent = guest.phone ? `+${Logic.toWaNumber(guest.phone)}` : 'tanpa nomor WA';
      info.append(name, phone);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'guest-delete';
      remove.dataset.action = 'delete';
      remove.dataset.id = String(guest.id);
      remove.textContent = 'Hapus';
      remove.setAttribute('aria-label', `Hapus ${guest.name}`);
      top.append(info, remove);

      const actions = document.createElement('div');
      actions.className = 'guest-actions';

      const wa = document.createElement('a');
      wa.className = 'guest-wa';
      wa.href = waHref(guestMessage(guest), guest.phone);
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.textContent = 'Kirim WA';

      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'guest-copy';
      copy.dataset.action = 'copy';
      copy.dataset.id = String(guest.id);
      copy.textContent = 'Salin Pesan';

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'guest-edit';
      edit.dataset.action = 'edit';
      edit.dataset.id = String(guest.id);
      edit.textContent = 'Ubah';

      actions.append(wa, copy, edit);
      item.append(top, actions);
      els.list.append(item);
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch (fallbackError) {
        return false;
      }
    }
  }

  async function copyAndConfirm(text, button) {
    const ok = await copyText(text);
    const previous = button.dataset.previous || button.textContent;
    button.dataset.previous = previous;
    button.textContent = ok ? 'Tersalin!' : 'Salin manual';
    clearTimeout(button._resetTimer);
    button._resetTimer = setTimeout(() => {
      button.textContent = previous;
      delete button.dataset.previous;
    }, 2000);
  }

  function saveGuest() {
    const name = currentName();
    if (!name) return;
    const phone = els.phone.value.trim();
    const guest = {
      id: Date.now(),
      name: name.slice(0, 40),
      phone: phone.slice(0, 25),
      createdAt: new Date().toISOString(),
    };
    guests = [guest, ...guests.filter(existing => !(existing.name === guest.name && existing.phone === guest.phone))];
    persistGuests();
    els.name.value = '';
    els.phone.value = '';
    renderCompose();
    renderList();
  }

  function addBulk() {
    const rows = Logic.parseBulkGuests(els.bulk.value);
    if (!rows.length) return;
    const existing = new Set(guests.map(guest => `${guest.name}|${guest.phone}`));
    const fresh = rows
      .filter(row => !existing.has(`${row.name}|${row.phone}`))
      .map((row, index) => ({
        id: Date.now() + index,
        name: row.name,
        phone: row.phone,
        createdAt: new Date().toISOString(),
      }));
    if (!fresh.length) return;
    guests = [...fresh, ...guests];
    persistGuests();
    els.bulk.value = '';
    els.bulkAdd.disabled = true;
    renderList();
  }

  function exportCsv() {
    const escape = value => `"${String(value).replace(/"/g, '""')}"`;
    const lines = [
      'Nama,No WA,Link Undangan',
      ...guests.map(guest => [escape(guest.name), escape(guest.phone || ''), escape(guestLink(guest))].join(',')),
    ];
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `daftar-tamu-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  els.name.addEventListener('input', renderCompose);
  els.phone.addEventListener('input', renderCompose);
  els.template.addEventListener('input', () => {
    template = els.template.value;
    persistTemplate();
    renderCompose();
    renderList();
  });
  els.reset.addEventListener('click', () => {
    template = Logic.defaultBroadcastTemplate(window.WEDDFLIX);
    els.template.value = template;
    persistTemplate();
    renderCompose();
    renderList();
  });
  els.copyLink.addEventListener('click', () => copyAndConfirm(currentLink(), els.copyLink));
  els.save.addEventListener('click', saveGuest);
  els.copyPesan.addEventListener('click', () => copyAndConfirm(els.preview.textContent, els.copyPesan));
  els.bulk.addEventListener('input', () => {
    els.bulkAdd.disabled = !els.bulk.value.trim();
  });
  els.bulkAdd.addEventListener('click', addBulk);
  els.exportCsv.addEventListener('click', exportCsv);

  els.list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.dataset.id);
    const guest = guests.find(item => item.id === id);
    if (!guest) return;
    if (button.dataset.action === 'delete') {
      guests = guests.filter(item => item.id !== id);
      persistGuests();
      renderList();
    } else if (button.dataset.action === 'edit') {
      els.name.value = guest.name;
      els.phone.value = guest.phone || '';
      renderCompose();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      els.name.focus({ preventScroll: true });
    } else if (button.dataset.action === 'copy') {
      await copyAndConfirm(guestMessage(guest), button);
    }
  });

  els.template.value = template;
  renderCompose();
  renderList();
})();
