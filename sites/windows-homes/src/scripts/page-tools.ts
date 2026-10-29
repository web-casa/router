/**
 * Reader tools for doc pages: the command bar (copy page, ask an assistant, find, more), step
 * checkboxes, the reading and step meters, the sliding "On this page" indicator, page history and
 * the feedback row. Everything is progressive: without this script the page still reads fine.
 */

const zh = document.documentElement.lang.toLowerCase().startsWith('zh');
const T = zh
  ? {
      copied: '已复制',
      failed: '复制失败',
      find: '在页面中查找',
      none: '无结果',
      of: (a: number, b: number) => `${a}/${b}`,
      prev: '上一个',
      next: '下一个',
      close: '关闭',
      ask: (url: string) => `阅读 ${url} ，然后回答我关于这个页面的问题。`,
    }
  : {
      copied: 'Copied',
      failed: 'Copy failed',
      find: 'Find on page',
      none: 'No results',
      of: (a: number, b: number) => `${a} of ${b}`,
      prev: 'Previous',
      next: 'Next',
      close: 'Close',
      ask: (url: string) => `Read ${url} and answer my questions about this page.`,
    };

const root = document.documentElement;
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';
const article = () => document.querySelector<HTMLElement>('main .sl-markdown-content');
const store = {
  get<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked */
    }
  },
};
const pageKey = location.pathname;

/** Swap a button's label to "Copied" for a moment. */
function flash(btn: HTMLElement, ok: boolean) {
  const label = btn.querySelector('span');
  if (!label) return;
  const before = label.textContent;
  label.textContent = ok ? T.copied : T.failed;
  btn.classList.toggle('wh-done', ok);
  setTimeout(() => {
    label.textContent = before;
    btn.classList.remove('wh-done');
  }, 1600);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Markdown for the page: the prebuilt .md route, or the rendered text if that is missing. */
async function pageMarkdown(href: string) {
  try {
    const res = await fetch(href);
    if (res.ok && (res.headers.get('content-type') ?? '').includes('text')) return await res.text();
  } catch {
    /* fall through */
  }
  const title = document.querySelector('h1#_top')?.textContent?.trim() ?? document.title;
  return `# ${title}\n\n${article()?.innerText ?? ''}\n\nSource: ${location.href}\n`;
}

/* ---------- popover menus: place under their button, right-aligned when near the edge ---------- */
document.querySelectorAll<HTMLElement>('.wh-menu[popover]').forEach((menu) => {
  menu.addEventListener('beforetoggle', (e) => {
    if ((e as ToggleEvent).newState !== 'open') return;
    const btn = document.querySelector<HTMLElement>(`[popovertarget="${menu.id}"]`);
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    menu.style.top = `${r.bottom + 4}px`;
    const width = 240;
    menu.style.left = `${Math.max(8, Math.min(r.right - width, innerWidth - width - 8))}px`;
  });
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[role="menuitem"]')) menu.hidePopover();
  });
});

/* ---------- find bar (Edge-style, top right of the content layer) ---------- */
let findBar: HTMLElement | null = null;
let hits: Range[] = [];
let at = -1;
const canHighlight = 'highlights' in CSS;

function buildFind() {
  const bar = document.createElement('div');
  bar.className = 'wh-find';
  bar.setAttribute('role', 'search');
  bar.innerHTML = `<label><span class="sr-only">${T.find}</span><input type="search" placeholder="${T.find}" autocomplete="off" spellcheck="false"></label><output aria-live="polite"></output><button type="button" class="wh-btn sub ic" data-f="prev" aria-label="${T.prev}" title="${T.prev} (Shift+Enter)"><svg class="ico" viewBox="0 0 16 16"><path d="M3.5 10 8 5.5l4.5 4.5"/></svg></button><button type="button" class="wh-btn sub ic" data-f="next" aria-label="${T.next}" title="${T.next} (Enter)"><svg class="ico" viewBox="0 0 16 16"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg></button><button type="button" class="wh-btn sub ic" data-f="close" aria-label="${T.close}" title="${T.close} (Esc)"><svg class="ico" viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>`;
  document.body.append(bar);
  const input = bar.querySelector('input')!;
  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => search(input.value), 120);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      step(e.shiftKey ? -1 : 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeFind();
    }
  });
  bar.addEventListener('click', (e) => {
    const f = (e.target as Element).closest<HTMLElement>('[data-f]')?.dataset.f;
    if (f === 'prev') step(-1);
    else if (f === 'next') step(1);
    else if (f === 'close') closeFind();
  });
  return bar;
}

function search(q: string) {
  hits = [];
  at = -1;
  const scope = article();
  const needle = q.trim().toLowerCase();
  if (scope && needle.length > 0) {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.parentElement?.closest('script, style, .wh-cmd, .wh-copy, button, svg, [hidden]')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.nodeValue!.toLowerCase();
      for (let i = text.indexOf(needle); i !== -1; i = text.indexOf(needle, i + needle.length)) {
        const r = new Range();
        r.setStart(n, i);
        r.setEnd(n, i + needle.length);
        hits.push(r);
      }
    }
  }
  paint();
  if (hits.length) step(1);
  else count();
}

function paint() {
  if (!canHighlight) return;
  CSS.highlights.set('wh-find', new Highlight(...hits));
  CSS.highlights.set('wh-find-cur', new Highlight(...(at >= 0 ? [hits[at]] : [])));
}

function count() {
  const out = findBar?.querySelector('output');
  const q = findBar?.querySelector('input')?.value.trim();
  if (out) out.textContent = !q ? '' : hits.length ? T.of(at + 1, hits.length) : T.none;
}

function step(d: number) {
  if (!hits.length) return;
  at = (at + d + hits.length) % hits.length;
  paint();
  count();
  const el = hits[at].startContainer.parentElement;
  // Open a collapsed <details> so the match can be seen.
  el?.closest('details:not([open])')?.setAttribute('open', '');
  const rect = hits[at].getBoundingClientRect();
  const nav = parseFloat(getComputedStyle(root).getPropertyValue('--sl-nav-height')) * 16 || 48;
  if (rect.top < nav + 60 || rect.bottom > innerHeight - 40) {
    scrollBy({ top: rect.top - innerHeight / 3, behavior: still() ? 'auto' : 'smooth' });
  }
}

function openFind() {
  findBar ??= buildFind();
  findBar.hidden = false;
  const input = findBar.querySelector('input')!;
  const sel = getSelection()?.toString().trim();
  if (sel && sel.length < 80 && !sel.includes('\n')) {
    input.value = sel;
    search(sel);
  }
  input.focus();
  input.select();
}

function closeFind() {
  if (!findBar) return;
  findBar.hidden = true;
  hits = [];
  at = -1;
  paint();
}

addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'f' || e.shiftKey || e.altKey) return;
  // Second Ctrl+F while our bar has focus falls through to the browser's own find.
  if (findBar && !findBar.hidden && findBar.contains(document.activeElement)) return;
  const a = document.activeElement;
  const inReader = !a || a === document.body || Boolean(a.closest('main'));
  if (!inReader || !article()) return;
  e.preventDefault();
  openFind();
});

/* ---------- command bar + generic actions ---------- */
document.addEventListener('click', async (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-act], .wh-copy, [data-fb]');
  if (!el) return;
  if (el.classList.contains('wh-copy')) {
    flash(el, await copyText(el.dataset.copy ?? ''));
    return;
  }
  if (el.dataset.fb) {
    const v = el.dataset.fb;
    store.set(`wh-fb:${pageKey}`, v);
    showFeedback(v);
    return;
  }
  const md = document.querySelector<HTMLElement>('[data-act="copy-page"]')?.dataset.md ?? '';
  switch (el.dataset.act) {
    case 'copy-page':
      flash(el, await copyText(await pageMarkdown(el.dataset.md ?? md)));
      break;
    case 'ask': {
      const url = new URL(md, location.href).href;
      const q = encodeURIComponent(T.ask(url));
      const to = el.dataset.to === 'claude' ? `https://claude.ai/new?q=${q}` : `https://chatgpt.com/?q=${q}`;
      open(to, '_blank', 'noopener');
      break;
    }
    case 'copy-link':
      await copyText(location.href.split('#')[0]);
      break;
    case 'print':
      print();
      break;
    case 'report':
      document.querySelector<HTMLAnchorElement>('[data-fb-msg="no"] a')?.click();
      break;
    case 'find':
      openFind();
      break;
    case 'history':
      document.querySelector<HTMLDialogElement>('#wh-history')?.showModal();
      break;
    case 'close-dialog':
      el.closest('dialog')?.close();
      break;
  }
});

// A click on a dialog's backdrop closes it.
document.querySelectorAll('dialog.wh-dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d) (d as HTMLDialogElement).close();
  }),
);

/* ---------- feedback ---------- */
function showFeedback(v: string) {
  document.querySelectorAll<HTMLElement>('[data-fb-msg]').forEach((m) => (m.hidden = m.dataset.fbMsg !== v));
  document.querySelectorAll<HTMLElement>('[data-fb]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fb === v)));
}
const fb = store.get<string | null>(`wh-fb:${pageKey}`, null);
if (fb) showFeedback(fb);

/* ---------- steps ---------- */
const stepKey = `wh-steps:${pageKey}`;
const ticks = store.get<Record<string, boolean>>(stepKey, {});
const checks = [...document.querySelectorAll<HTMLInputElement>('.wh-step .wh-check')];
const stepMeter = document.querySelector<HTMLElement>('[data-meter="steps"]');

function stepCount() {
  if (!stepMeter) return;
  const done = checks.filter((c) => c.checked).length;
  const total = Number(stepMeter.dataset.total) || checks.length;
  stepMeter.querySelector('b')!.textContent = (stepMeter.dataset.of ?? '{n}').replace('{n}', String(done));
  stepMeter.querySelector<HTMLElement>('.wh-pb i')!.style.width = `${(done / total) * 100}%`;
}

checks.forEach((c) => {
  const n = c.closest<HTMLElement>('.wh-step')!.dataset.n!;
  c.checked = Boolean(ticks[n]);
  c.closest('.wh-step')!.classList.toggle('done', c.checked);
  c.addEventListener('change', () => {
    ticks[n] = c.checked;
    store.set(stepKey, ticks);
    c.closest('.wh-step')!.classList.toggle('done', c.checked);
    stepCount();
  });
});
stepCount();

/* ---------- reading meter ---------- */
const readMeter = document.querySelector<HTMLElement>('[data-meter="read"]');
if (readMeter) {
  const label = readMeter.querySelector('b')!;
  const bar = readMeter.querySelector<HTMLElement>('.wh-pb i')!;
  let queued = false;
  const update = () => {
    queued = false;
    const el = article();
    if (!el) return;
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight * 0.6;
    const p = Math.max(0, Math.min(1, total > 0 ? -r.top / total : 1));
    label.textContent = `${Math.round(p * 100)}%`;
    bar.style.width = `${p * 100}%`;
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/* ---------- sliding "On this page" indicator ---------- */
const toc = document.querySelector<HTMLElement>('.wh-toc');
const ind = toc?.querySelector<HTMLElement>('.wh-toc-ind');
if (toc && ind) {
  const move = () => {
    const cur = toc.querySelector<HTMLElement>('a[aria-current="true"]');
    if (!cur) {
      ind.style.height = '0';
      return;
    }
    const top = cur.getBoundingClientRect().top - toc.getBoundingClientRect().top;
    ind.style.transform = `translateY(${top}px)`;
    ind.style.height = `${cur.offsetHeight}px`;
    // Keep the current entry visible when the list scrolls.
    const list = toc.querySelector<HTMLElement>('nav');
    if (list && list.scrollHeight > list.clientHeight) cur.scrollIntoView({ block: 'nearest' });
  };
  new MutationObserver(move).observe(toc, { subtree: true, attributeFilter: ['aria-current'] });
  addEventListener('resize', move);
  move();
}
