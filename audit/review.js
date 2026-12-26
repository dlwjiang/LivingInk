const $ = selector => document.querySelector(selector);
const modal = $('dialog');
const buttons = document.querySelectorAll('nav button');
const modes = document.querySelectorAll('[data-mode]');
const cardFor = s => document.getElementById('study-' + s.id);
let visible, active, mode, overlay;

function renderIndex() {
  const group = $('nav [aria-pressed=true]').dataset.filter;
  const action = $('#action').value;
  visible = studies.filter(s => {
    const card = cardFor(s);
    const match = (!action || card.dataset.action === action) &&
      (group === 'all' || (group === 'original' ? s.original : card.dataset.group === group));
    card.hidden = !match;
    return match;
  });
  $('#index').dataset.view = $('#view').value;
  $('#empty').hidden = !!visible.length;
  $('#result').textContent = visible.length + (visible.length === 1 ? ' study' : ' studies');
}

function blend() {
  $('#large figure:last-child').style.opacity = $('#blend input').value / 100;
}

function show(requested, mix = false) {
  const s = visible[active], card = cardFor(s);
  mode = requested === 'alternate' && !s.original ? 'reference' : requested;
  const original = mode === 'reference' && !!s.original;
  // Generated references can have a different orientation or crop.
  overlay = mix && (mode === 'earlier' || original);
  $('#focusTitle').textContent = s.name;
  $('#order').textContent = (active+1) + ' / ' + visible.length;
  $('#prev').disabled = $('#next').disabled = visible.length < 2;
  for (const b of modes) {
    b.hidden = b.dataset.mode === 'alternate' && !s.original;
    b.setAttribute('aria-pressed',mode === b.dataset.mode);
    if (b.dataset.mode === 'reference') b.textContent = s.original ? 'Yubai original' : 'Reference';
  }
  const toggle = $('#overlay');
  toggle.hidden = mode === 'alternate' || (mode === 'reference' && !s.original);
  toggle.setAttribute('aria-pressed',overlay);
  toggle.textContent = original ? 'Overlay original' : 'Overlay earlier';

  const plates = document.createElement('div');
  plates.className = 'plates' + (overlay ? ' over' : '');
  const keys = mode === 'all' ? ['reference','earlier','updated'] : [mode,'updated'];
  const downloads = document.createElement('div');
  downloads.className = 'links';
  for (const key of keys) {
    const figure = card.querySelector('[data-ink="'+key+'"]').cloneNode(true);
    figure.hidden = false;
    plates.append(figure);
    const link = document.createElement('a');
    link.href = figure.querySelector('img').src;
    link.download = s.id+'-'+key+'.png';
    link.textContent = figure.querySelector('figcaption').textContent + ' PNG';
    downloads.append(link);
  }
  $('#large').replaceChildren(plates);
  $('#large').dataset.view = mode;
  $('#blend').hidden = !overlay;
  if (overlay) {
    $('#blend span').textContent = original ? 'Yubai' : 'Earlier';
    blend();
  }

  const tone = {reference:(s.original || s.generated)[1],alternate:s.generated[1],
    earlier:s.baseline[1],updated:s.code[1]};
  const note = document.createElement('div');
  note.className = 'note';
  note.textContent = 'Mark darkness　' + keys.map(k => tone[k].toFixed(1)).join('　/　');
  if (s.original && keys.includes('reference')) {
    note.textContent += '　·　Ink overlap with original　' +
      (mode === 'all' ? s.earlierOverlap[1].toFixed(1) + '% → ' : '') + s.overlap[1].toFixed(1) + '%';
  }
  const controls = card.querySelector('.actions').cloneNode(true);
  controls.append(card.querySelector('.source').cloneNode(true));
  $('#detail').replaceChildren(note,card.querySelector('.revision').cloneNode(true),controls,downloads);
  modal.scrollTop = 0;
}

function inspect(id) {
  active = visible.findIndex(s => s.id === id);
  if (active < 0) return;
  show($('#view').value);
  if (!modal.open) modal.showModal();
}

function step(by) {
  active = (active + visible.length + by) % visible.length;
  show(mode,overlay);
}

function selectGroup(button) {
  for (const b of buttons) b.setAttribute('aria-pressed',b === button);
  renderIndex();
}
for (const b of buttons) b.onclick = () => selectGroup(b);
$('#action').onchange = $('#view').onchange = renderIndex;
$('#reset').onclick = () => { $('#action').value = ''; selectGroup(buttons[0]); };
$('#index').onclick = e => {
  const opener = e.target.closest('[data-open]');
  if (opener) inspect(opener.dataset.open);
};
for (const b of modes) b.onclick = () => show(b.dataset.mode);
$('#overlay').onclick = () => show(mode === 'all' ? 'earlier' : mode,!overlay);
$('#blend input').oninput = blend;
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#close').onclick = () => modal.close();
modal.onkeydown = e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
};
renderIndex();
document.body.classList.add('interactive');
inspect(location.hash.slice(1));
