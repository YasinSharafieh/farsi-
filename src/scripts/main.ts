const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const press = (list: HTMLElement[], on: HTMLElement) =>
  list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

/* چرخاندن منشور به وجه k */
const flip = (prism: HTMLElement, k: number) => $$('.face', prism).forEach((f) => {
  const on = Number(f.dataset.k) === k;
  f.classList.toggle('out', !on && f.classList.contains('on'));
  f.classList.toggle('on', on);
});

/* لودینگ: «محمد یاسین شرفیه شما را به دیدن این سایت دعوت می‌کند»؛ سپس تیغه‌ها باز می‌شوند و عنوان پژوهش پیدا می‌شود */
const loader = $('#loader');
if (loader) {
  const prism = $('.prism', loader)!;
  let done = false;
  const open = async () => {
    if (done) return;
    done = true;
    loader.classList.add('open');
    flip(prism, -1);
    root.classList.remove('loading');
    await wait(1000);
    loader.remove();
  };
  loader.addEventListener('click', open);
  addEventListener('keydown', open, { once: true });
  (async () => {
    await Promise.race([document.fonts.ready, wait(2500)]);
    loader.classList.add('ready');
    for (let k = 1; k <= 4; k++) {
      await wait(k === 1 ? 800 : k === 4 ? 1350 : 950);
      if (done) return;
      flip(prism, k);
    }
    await wait(1100);
    open();
  })();
}

/* بیلبورد صفحهٔ اول */
const hero = $('#hero-prism');
if (hero) {
  let turn = 0;
  let stopped = calm;
  let visible = true;
  const btns = $$('[data-face]');
  const pause = $('#hero-pause')!;
  const show = (t: number) => {
    turn = t;
    flip(hero, ((t % 3) + 3) % 3);
    press(btns, btns[((t % 3) + 3) % 3]);
  };
  const setStop = (v: boolean) => {
    stopped = v;
    pause.textContent = v ? 'ادامهٔ چرخش' : 'توقف چرخش';
  };
  setStop(stopped);
  btns.forEach((b, i) => b.addEventListener('click', () => { setStop(true); show(turn + ((i - (turn % 3) + 3) % 3)); }));
  pause.addEventListener('click', () => setStop(!stopped));
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
  /* شمارش از پایان لودینگ آغاز می‌شود تا عنوان پژوهش فرصت دیده شدن داشته باشد */
  let idle = 0;
  setInterval(() => {
    if (stopped || !visible || document.hidden || root.classList.contains('loading')) { idle = 0; return; }
    if (++idle >= 13) { idle = 0; show(turn + 1); }
  }, 500);
}

/* فهرست */
const index = $<HTMLDialogElement>('#index')!;
$$('[data-open-index]').forEach((b) => b.addEventListener('click', () => index.showModal()));
$('[data-close-index]')!.addEventListener('click', () => index.close());
index.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const link = t.closest('a');
  if (t === index || link) index.close();
  /* پرش مستقیم؛ سافاری پیمایش نرم را هنگام بسته شدن فهرست نیمه‌کاره می‌گذارد */
  const to = link?.hash && document.getElementById(link.hash.slice(1));
  if (link && to) {
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    history.pushState(null, '', link.hash);
    to.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
});

/* نوار پیشرفت و جای خواننده */
const bar = $('.progress')!;
const onScroll = () => {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const spy = (targets: HTMLElement[], links: HTMLAnchorElement[], follow = false) => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const l = links.find((a) => a.hash === `#${e.target.id}`);
    if (!l) return;
    if (e.isIntersecting) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    if (e.isIntersecting && follow) {
      const box = l.parentElement!;
      const d = l.getBoundingClientRect(), p = box.getBoundingClientRect();
      box.scrollBy({ left: d.left + d.width / 2 - (p.left + p.width / 2), behavior: 'smooth' });
    }
  }), { rootMargin: '-40% 0px -59% 0px' });
  targets.forEach((t) => io.observe(t));
};
spy($$('[data-ch]'), $$<HTMLAnchorElement>('.bar nav a'));
spy($$('[data-tech]'), $$<HTMLAnchorElement>('.tech-nav a'), true);

/* ورود پوسترها */
const seen = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { threshold: 0.3 });
$$('.beat, .ask, .d-key, .freq figure').forEach((e) => seen.observe(e));

/* شگردهای ۱ و ۷: تعویض واژه */
$$('[data-swap]').forEach((box) => {
  const btns = $$('[data-w]', box);
  const slot = $('[data-slot]', box)!;
  btns.forEach((b) => b.addEventListener('click', () => {
    press(btns, b);
    slot.textContent = b.dataset.w!;
    $('[data-note]', box)!.textContent = b.dataset.d!;
    if (!calm) slot.animate([{ transform: 'rotateX(90deg)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }));
});

/* شگرد ۴: امر */
const amr = $('[data-amr]');
amr?.addEventListener('click', () => {
  amr.classList.add('done');
  amr.innerHTML = 'دیدید؟<br>شروع کردید!';
  $('[data-amr-note]')!.textContent = 'شما همین حالا به یک جملهٔ امری عمل کردید. کار این شگرد دقیقاً همین است.';
}, { once: true });

/* شگرد ۵: درجهٔ اغراق */
const ex = $<HTMLInputElement>('#ex');
const levels = [
  ['سرعت: ۱۰۰ مگابیت', 'واقعیت: دقیق است، اما چیزی در ذهن نمی‌ماند.'],
  ['سرعتی که دوستش دارید', 'ستایش: احساس می‌سازد، ادعایی نمی‌کند.'],
  ['سرعتی فراتر از تصور!', 'مبالغهٔ ذوقی: همه می‌دانند تصویر است، نه آمار.'],
  ['تنها اینترنت بدون قطعی جهان!', 'ادعای گمراه‌کننده: شبیه خبر است، اما سندی ندارد.'],
];
const exUpdate = () => {
  const [s, n] = levels[+ex!.value];
  const out = $('[data-ex-out]')!;
  out.textContent = s;
  out.dataset.lv = ex!.value;
  $('[data-ex-note]')!.textContent = n;
  ex!.setAttribute('aria-valuetext', n);
};
ex?.addEventListener('input', exUpdate);
if (ex) exUpdate();

/* ایجاز */
const pr = $('[data-press]');
if (pr) {
  const btns = $$('[data-st]', pr), stages = $$('.stage', pr);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    press(btns, b);
    pr.dataset.stage = String(i);
    stages.forEach((s, k) => (s.hidden = k !== i));
    $('[data-count]', pr)!.textContent = stages[i].dataset.n!;
  }));
}

/* صافی نمونه‌ها */
const filters = $$('[data-filter] button');
filters.forEach((b) => b.addEventListener('click', () => {
  const run = () => {
    press(filters, b);
    $$('.samples > li').forEach((li) => (li.hidden = b.dataset.f !== 'all' && li.dataset.k !== b.dataset.f));
  };
  if (!calm && document.startViewTransition) document.startViewTransition(run); else run();
}));

/* آزمون */
type Q = { s: string; q: string; o: string[]; a: number; why: string };
const card = $('[data-quiz]');
if (card) {
  const qs: Q[] = JSON.parse(card.dataset.quiz!);
  const scoreEl = $('[data-score]')!;
  let i = 0, score = 0;
  const el = (tag: string, cls: string, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const draw = (focus = true) => {
    const q = qs[i];
    card.replaceChildren();
    const h = el('p', 'q-ad', q.s); h.tabIndex = -1;
    const opts = el('div', 'q-opts');
    const why = el('div', 'q-why'); why.setAttribute('aria-live', 'polite');
    q.o.forEach((t, k) => {
      const b = el('button', '', t) as HTMLButtonElement;
      b.type = 'button';
      b.onclick = () => {
        const ok = k === q.a;
        if (ok) scoreEl.textContent = fa(++score);
        [...opts.children].forEach((c, n) => {
          (c as HTMLButtonElement).disabled = true;
          if (n === q.a) c.classList.add('ok'); else if (n === k) c.classList.add('no');
        });
        why.append(el('p', '', (ok ? 'درست است. ' : `پاسخ درست: ${q.o[q.a]}. `) + q.why));
        const nx = el('button', 'btn btn-y', i + 1 < qs.length ? 'شعار بعدی' : 'دیدن نتیجه');
        nx.onclick = () => { i++; i < qs.length ? draw() : end(); };
        why.append(nx);
        nx.focus({ preventScroll: true });
        why.scrollIntoView({ block: 'nearest' });
      };
      opts.append(b);
    });
    card.append(el('p', 'q-no', `شعار ${fa(i + 1)} از ${fa(qs.length)}`), h, el('p', 'q-q', q.q), opts, why);
    if (focus) {
      h.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 70) card.scrollIntoView({ block: 'start' });
    }
  };
  const end = () => {
    const msg = score === qs.length ? 'هیچ تبلیغی از زیر نگاه شما در نمی‌رود.' : score >= 4 ? 'چشم تیزی برای شگردها دارید.' : 'یک بار دیگر پوسترهای فصل شگردها را ببینید.';
    const again = el('button', 'btn btn-y', 'دوباره');
    again.onclick = () => { i = score = 0; scoreEl.textContent = '۰'; draw(); };
    card.replaceChildren(el('p', 'q-ad', `${fa(score)} از ${fa(qs.length)}`), el('p', 'q-q', msg), again);
    again.focus({ preventScroll: true });
  };
  draw(false);
}
export {};
