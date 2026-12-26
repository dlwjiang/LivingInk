// Inline each image once. The study cards remain readable in a script-free preview.
import { readFileSync, writeFileSync } from 'node:fs';
import { studies } from './studies.js';
import { revisions } from './revisions.js';

const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const png = name => 'data:image/png;base64,' + readFileSync(file(name)).toString('base64');
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const groups = JSON.parse(read('catalog.json'));
const ids = Object.values(groups).flat().sort().join(' ');
if ([studies.map(s => s.id), Object.keys(revisions)].some(col => col.sort().join(' ') !== ids))
  throw Error('Every subject needs a study and a revision note.');

function gap(s, version) {
  return Math.abs(s[version][1] - (s.original || s.generated)[1]);
}
function median(version) {
  const data = studies.map(s => gap(s,version)).sort((a,b) => a-b);
  const mid = data.length / 2;
  return ((data[Math.ceil(mid)-1]+data[Math.floor(mid)])/2).toFixed(1);
}

function card(s, i) {
  function panel(key,label,path) {
    const extra = key === 'alternate' ? ' hidden' : '';
    return `<figure data-ink="${key}"${extra}>
      <figcaption>${label}</figcaption>
      <img src="${png(path)}" alt="${s.name} · ${label}" width="506" height="506">
    </figure>`;
  }
  const ref = 'references/'+s.group+'/'+s.id+'.png';
  const number = String(i+1).padStart(2,'0');
  const open = `<button data-open="${s.id}" aria-label="Inspect ${s.name}">Inspect <span aria-hidden="true">↗</span></button>`;
  const studio = '../demo.html?species='+s.id+'&amp;ink=color';
  const kind = s.group === 'flora' || ['bamboo','reeds','willow'].includes(s.id) ? 'flora' : 'fauna';
  return `<article class="study" id="study-${s.id}" data-id="${s.id}" data-group="${s.group}" data-action="${s.action}">
    <div class="title"><span class="number">${number}</span><h2>${s.name}</h2>${open}</div>
    <div class="plates" data-open="${s.id}">
      ${panel('reference',s.original?'Yubai original':'Generated study',s.file || ref)}
      ${panel('earlier','Earlier','baseline/'+s.id+'.png')}
      ${panel('updated','Updated','current/'+s.id+'.png')}
    </div>
    ${s.original ? panel('alternate','Generated study',ref) : ''}
    <p class="revision">${escape(revisions[s.id])}</p>
    <div class="note"><span>Mark darkness gap &nbsp; ${gap(s,'baseline').toFixed(1)} → ${gap(s,'code').toFixed(1)} pts</span>
      <div class="actions"><a href="${studio}&amp;inspect=rig">Rig</a>
        <a href="${studio}&amp;inspect=strokes">Stroke by stroke</a></div>
    </div>
    <details class="earlier"><summary>First review · ${s.action}</summary>
      <p>${escape(s.finding)}</p><p>${escape(s.change)}</p>
      <a class="source" href="../src/catalog/${kind}/${s.id}.js">Drawing source ↗</a>
    </details>
  </article>`;
}

function sheet(name) {
  const contents = name.endsWith('.png')
    ? `<img src="${png(name)}" alt="${name}">`
    : `<pre>${escape(read(name))}</pre>`;
  const id = name.split('/').pop().split('.')[0];
  return `<section class="sheet" id="sheet-${id}"><a href="#top">↑ Back to gallery</a>${contents}</section>`;
}

const resources = ['motion.png','README.md','prompts.md',
  ...Object.keys(groups).map(key => 'references/' + key + '.png')];
const data = studies.map(({id,name,original,generated,baseline,code,overlap,earlierOverlap}) =>
  ({id,name,original,generated,baseline,code,overlap,earlierOverlap}));
const script = 'const studies = ' + JSON.stringify(data).replaceAll('<','\\u003c') + ';\n' + read('review.js');
const html = read('template.html')
  .replace('/* STYLE */', () => read('review.css'))
  .replace('/* GALLERY */', () => script)
  .replace('<!-- EARLIER -->', median('baseline'))
  .replace('<!-- UPDATED -->', median('code'))
  .replace('<!-- CARDS -->', () => studies.map(card).join('\n'))
  .replace('<!-- EXTRAS -->', () => resources.map(sheet).join('\n'));
writeFileSync(file('index.html'),html);
