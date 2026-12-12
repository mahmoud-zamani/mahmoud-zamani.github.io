(() => {
  'use strict';
  const one = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const menu = one('#menu');
  const nav = one('#primary-nav');
  const mode = one('#mode');
  root.classList.add('js');
  mode.hidden = menu.hidden = false;
  function labelMode() {
    const label = root.dataset.theme === 'dark' ? 'Use light mode' : 'Use dark mode';
    mode.setAttribute('aria-label', label);
    mode.title = label;
  }
  labelMode();
  mode.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mz-theme', root.dataset.theme); } catch {}
    labelMode();
  });
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.bar') || e.target.closest('nav a')) toggleMenu(false);
  });
  all('[data-show]').forEach(btn => {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const expand = btn.getAttribute('aria-expanded') !== 'true';
      all('[data-show]', btn.parentElement).forEach(sibling => {
        const active = expand && btn === sibling;
        sibling.setAttribute('aria-expanded', String(active));
        document.getElementById(sibling.dataset.show).hidden = !active;
      });
    });
  });
  all('.copy').forEach(button => {
    button.addEventListener('click', async () => {
      const code = one('code', button.parentElement);
      const label = one('span', button);
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        label.textContent = 'Copied';
      } catch {
        const r = document.createRange();
        r.selectNodeContents(code);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(r);
        label.textContent = 'Selected — use Ctrl+C or ⌘C';
      }
      setTimeout(() => label.textContent = 'Copy BibTeX', 3000);
    });
  });
  const search = one('#filter');
  if (!search) return;
  one('.pub-tools').hidden = false;
  let kind = '';
  const clean = value => value.toLowerCase().replaceAll('α','alpha').replace(/[^a-z0-9]+/g,' ').trim();
  const groups = all('#results ol.bibliography');
  function filter() {
    let total = 0;
    const words = clean(search.value).split(' ');
    all('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === kind)));
    groups.forEach(group => {
      let count = 0;
      all('li', group).forEach(li => {
        const paper = one('.paper', li);
        const title = clean(all('h3, .authors, .venue', paper).map(t=>t.textContent).join(' '));
        const match = (!kind || paper.dataset.kind === kind) && words.every(w => title.includes(w));
        li.hidden = !match;
        if (match) count++;
      });
      group.hidden = !count;
      if (group.previousElementSibling?.matches('h2')) group.previousElementSibling.hidden = !count;
      total += count;
    });
    one('#empty').hidden = total > 0;
  }
  search.addEventListener('input', filter);
  all('[data-type]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.type; filter(); }));
  one('#empty button').addEventListener('click', () => { search.value = kind = ''; filter(); search.focus(); });
  filter();
})();
