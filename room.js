(() => {
  const room = document.body.dataset.room;
  const key = `bora_and_seine_${room}_v1`;
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch (_e) { return fallback; } };
  let items = read(key, []);

  // Day picture from 7am to 5pm, night picture otherwise; colours follow the planner
  function applyTime() {
    const h = new Date().getHours();
    const slot = h >= 4 && h < 7 ? 'early-morning' : h >= 7 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 20 ? 'evening' : 'night';
    const planner = read('bora_and_seine_state_v1', {});
    document.body.dataset.theme = planner.autoSyncBackground === false && planner.theme ? planner.theme : slot;
    const part = h >= 7 && h < 17 ? 'day' : 'night';
    const drive = planner.mediaUrls?.backgrounds?.[`room-${room}-${part}`];
    // Drive picture first, with the copy in the assets folder underneath as a fallback
    const local = `url("assets/${room}-${part}.jpg")`;
    document.body.style.backgroundImage = drive ? `url("${drive}=s0"), ${local}` : local;
  }

  function save() { localStorage.setItem(key, JSON.stringify(items)); render(); }

  function render() {
    const list = document.getElementById('list');
    list.textContent = items.length ? '' : 'Nothing here yet.';
    items.forEach((item, i) => {
      const row = document.createElement('li');
      row.className = 'flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/5 text-sm';
      const text = document.createElement('span');
      text.textContent = [item.name, item.extra, item.status].filter(Boolean).join(' · ');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${item.name}`);
      remove.onclick = () => { items.splice(i, 1); save(); };
      row.append(text, remove);
      list.appendChild(row);
    });
  }

  const value = (id) => document.getElementById(id).value.trim();
  document.getElementById('add').onsubmit = (e) => {
    e.preventDefault();
    if (!value('name')) return;
    items.unshift({ name: value('name'), extra: value('extra'), status: value('status') });
    e.target.reset();
    save();
  };
  document.getElementById('view').onclick = (e) => {
    const hidden = document.getElementById('panel').classList.toggle('hidden');
    e.target.textContent = hidden ? 'Show panel' : 'Hide panel';
  };
  applyTime();
  setInterval(applyTime, 60000);
  render();
})();
