// Exercise the saved comparison file offline, including a script-free preview.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

function checks(interactive) {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const click = selector => one(selector).click();
  const visible = selector => all(selector).filter(el => el.offsetWidth > 0).length;
  const check = (pass, label) => { if (!pass) throw Error(label); };
  const select = (key,value) => {
    one(key).value=value;
    one(key).dispatchEvent(new Event('change'));
  };
  const cards = all('.study');
  check(cards.length === 36 && visible('.study img') === 108,'36 comparisons');
  check(all('img').every(i => i.src.startsWith('data:image/png;') && i.naturalWidth > 0),'embedded images');
  check(document.body.scrollWidth <= innerWidth,'overflow');
  check(document.body.classList.contains('interactive') === interactive,'script mode');
  if (!interactive) {
    check(!visible('.filters') && visible('.study .actions a') === 72,'static controls');
    return '36 static triptychs';
  }
  const modal = one('dialog');
  check(modal.open && one('#focusTitle').textContent === 'Barn Swallow','direct link');
  click('#close');
  for (const card of cards) {
    const {id} = card.dataset;
    card.querySelector('.title button').click();
    check(modal.open && visible('#large img') === 3,'enlarge '+id);
    check(one('#focusTitle').textContent === card.querySelector('h2').textContent,id);
    check(all('#detail [download]').every(link => link.href.startsWith('data:image/png;')),'downloads '+id);
    for (const inspect of ['rig','strokes']) {
      const link = one('#detail [href$="inspect='+inspect+'"]');
      check(link && new URL(link.href).searchParams.get('species') === id && new URL(link.href).searchParams.get('ink') === 'color','studio link '+id);
    }
    click('#overlay');
    check(visible('#large img') === 2 && visible('#blend'),'compare '+id);
    const slider=one('#blend input');
    slider.value=25;
    slider.dispatchEvent(new Event('input'));
    check(one('#large [data-ink=updated]').style.opacity === '0.25','blend '+id);
    click('[data-mode=reference]');
    if (card.querySelector('[data-ink=alternate]')) {
      click('#overlay');
      check(visible('#blend') && one('#large [data-ink=reference]'),'original '+id);
      click('[data-mode=alternate]');
      check(visible('#large [data-ink=alternate]'),'alternative '+id);
    }
    check(!visible('#overlay') && !visible('#blend'),'generated study '+id);
    click('#close');
  }
  for (const group of ['air','water','garden','flora','original']) {
    click('[data-filter='+group+']');
    check(visible('.study') === (group==='original'?5:9),'filter '+group);
  }
  select('#action','Redraw');
  check(visible('#empty'),'empty filter');
  click('#reset');
  select('#view','earlier');
  check(visible('#index img')===72 && !visible('#index [data-ink=reference]'),'earlier pair');
  select('#view','reference');
  check(visible('#index img')===72 && !visible('#index [data-ink=earlier]'),'reference pair');
  click('[data-filter=original]');
  click('#study-swallow .plates');
  modal.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));
  check(one('#order').textContent === '5 / 5','previous');
  click('#next');
  check(one('#order').textContent === '1 / 5','next');
  return '36 interactive comparisons, reference switching, overlays, filters and studio links';
}

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dir = mkdtempSync(join(tmpdir(),'living-ink-review-'));
try {
  const page = join(dir,'index.html');
  const saved = readFileSync(new URL('../audit/index.html',import.meta.url),'utf8');
  for (const interactive of [false,true]) {
    const html = interactive ? saved : saved.replace(/<script>[\s\S]*?<\/script>/g,'');
    const test = `<script>addEventListener('load',()=>{
      let result;
      try { result='Passed '+(${checks})(${interactive}) }
      catch (e) { result='FAIL '+e.stack }
      document.documentElement.textContent=result;
    })</script>`;
    writeFileSync(page, html.replace('</body>',() => test+'</body>'));
    const result = execFileSync(chrome,[
      '--headless','--disable-background-networking','--disable-sync','--no-first-run',
      '--disable-component-update','--disable-extensions','--disable-gpu','--user-data-dir='+join(dir,'profile'),
      '--window-size=1280,900','--dump-dom',pathToFileURL(page).href+'#swallow'
    ],{maxBuffer:64*1024*1024,timeout:120000,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    const status = result.match(/>Passed [^<]+/);
    if (!status) throw Error(result.slice(-600));
    console.log(status[0].slice(1));
  }
} finally {
  rmSync(dir,{recursive:true,force:true,maxRetries:3});
}
