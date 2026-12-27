/* The page works without this file. With it, people move, type and pick up the phone. */
(() => {
  const root = document.documentElement, $ = (s, at = document) => at.querySelector(s), all = (s, at = document) => [...at.querySelectorAll(s)];
  root.classList.add('js');

  // Old links from the app, the game and older posts keep working.
  const old = ['tour', 'features', 'mods', 'different', 'how', 'faq-need', 'providers', 'voxta', 'editions', 'test-build', 'manual-update-title', 'release-notes', 'shot'];
  const wish = location.hash.slice(1), front = $('.hero');
  if (front && old.includes(wish)) { location.replace('guide.html#' + wish); return; }
  if (front && wish === 'roadmap') location.replace('#when');

  const bar = $('.nav');
  const bars = () => bar.classList.toggle('solid', !front || scrollY > front.offsetHeight - 90);
  bars(); addEventListener('scroll', bars, { passive: true });
  if (!front) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => calm.matches || navigator.connection?.saveData === true;
  const play = film => film.play().catch(() => {});        // a browser that refuses leaves the picture standing

  // ---- Imagine someone
  const people = {
    driver: ['A night bus driver who writes songs', 'Siobhan.', 'She keeps a notebook of lyrics, and fears the passengers will find out.', 'dark', '#141f2b', '64%'],
    chess: ['The loudest kid in the chess club', 'She found a door.', 'It was hidden in the school library. She hasn’t told anyone what’s behind it.', 'light', '#efcdd6', '58%'],
    granny: ['A grandmother with a racing bike', 'Marta.', 'Forty quiet years as a librarian. Now it’s all speed, and the same lucky socks.', 'light', '#e2d2ba', '60%'],
    moon: ['A gardener who talks to the moon', 'Arthur.', 'The moon told him where a treasure is buried. He won’t dig until it’s full again.', 'dark', '#1f2a1d', '64%'],
    vampire: ['A vampire who faints at the sight of blood', 'She’s working on it.', 'She is also afraid of moths, which makes the nights rather long.', 'dark', '#1c110b', '60%'],
  };
  const pause = $('[data-pause]', front), sentence = $('#sentence'), secret = $('#secret'), prompt = $('.prompt');
  let who = 'driver', stopped = false, seen = true, typing = 0;

  const filmOf = name => {
    const scene = $(`[data-scene=${name}]`);
    if (!$('img', scene)) scene.innerHTML = `<img src="film/${name}.webp" alt="" width="1600" height="900">`;
    if (still() || $('video', scene)) return $('video', scene);
    const film = Object.assign(document.createElement('video'), { muted: true, playsInline: true, loop: name === 'driver', src: `film/${name}.mp4`, poster: `film/${name}.webp` });
    film.setAttribute('aria-hidden', 'true');
    film.tabIndex = -1;
    scene.append(film);
    return film;
  };
  const run = () => all('.scene').forEach(scene => {
    const film = $('video', scene);
    if (!film) return;
    if (scene.dataset.scene === who && seen && !stopped && !film.ended) play(film); else film.pause();
  });
  const show = name => {
    who = name;
    const [words, title, line, tone, ground, x] = people[name], film = filmOf(name);
    if (film) film.currentTime = 0;
    all('.scene').forEach(s => s.classList.toggle('on', s.dataset.scene === name));
    front.dataset.tone = tone;
    front.dataset.who = name;
    front.style.setProperty('--ground', ground);
    $(`[data-scene=${name}]`).style.setProperty('--x', x);
    bar.classList.toggle('light', tone === 'light');
    secret.replaceChildren(Object.assign(document.createElement('b'), { textContent: title }), ' ' + line);
    clearInterval(typing);
    prompt.classList.remove('typing');
    if (still()) sentence.textContent = words;
    else {
      let n = 0;
      prompt.classList.add('typing');
      sentence.textContent = '';
      typing = setInterval(() => {
        sentence.textContent = words.slice(0, ++n);
        if (n >= words.length) { clearInterval(typing); prompt.classList.remove('typing'); }
      }, 26);
    }
    run();
  };
  secret.setAttribute('aria-live', 'polite');
  all('[name=who]').forEach(face => face.addEventListener('change', () => show(face.value)));
  const chosen = $('[name=who]:checked');
  if (chosen && chosen.value !== 'driver') show(chosen.value);       // the browser remembered somebody after a reload
  else { filmOf('driver'); $('[data-scene=driver]').style.setProperty('--x', '64%'); }
  const label = (button, off) => { button.firstElementChild.textContent = off ? 'Play' : 'Pause'; button.setAttribute('aria-label', off ? 'Play the moving picture' : 'Pause the moving picture'); };
  if (!still()) { pause.hidden = false; label(pause, false); }
  pause.addEventListener('click', () => {
    const film = $('.scene.on video');
    if (film?.ended) { film.currentTime = 0; stopped = false; } else stopped = !stopped;
    label(pause, stopped);
    run();
  });
  new IntersectionObserver(([now]) => { seen = now.isIntersecting; run(); }, { threshold: .15 }).observe(front);

  // ---- Quiet films further down play only while somebody can see them
  all('[data-ambient]').forEach(film => {
    if (still()) return;
    const button = film.parentElement.querySelector('[data-pause]');
    let off = false;
    if (button) {
      button.hidden = false; label(button, false);
      button.addEventListener('click', () => { off = !off; label(button, off); off ? film.pause() : play(film); });
    }
    new IntersectionObserver(([now]) => { if (now.isIntersecting && !off && !film.ended) play(film); else film.pause(); }, { threshold: .35 }).observe(film);
  });

  // ---- Wren speaks when asked
  all('[data-start]').forEach(button => {
    const film = document.getElementById(button.dataset.start);
    film.controls = false; button.hidden = false;
    button.addEventListener('click', () => { film.controls = true; film.focus(); play(film); });
    film.addEventListener('play', () => { film.controls = true; button.hidden = true; });
  });

  // ---- The phone changes as the evening goes on
  const hold = $('.phone-hold'), steps = all('.phone-story li');
  const wideEnough = matchMedia('(min-width: 900px)');
  const fill = () => { if (wideEnough.matches && !hold.children.length) steps.forEach(step => { const shot = $('img', step).cloneNode(); shot.alt = ''; shot.loading = 'eager'; hold.append(shot); }); };
  const turn = at => { steps.forEach((s, i) => s.classList.toggle('on', i === at)); [...hold.children].forEach((s, i) => s.classList.toggle('on', i === at)); };
  new IntersectionObserver((seenNow, me) => { if (seenNow[0].isIntersecting) { fill(); turn(steps.findIndex(s => s.classList.contains('on')) < 0 ? 0 : steps.findIndex(s => s.classList.contains('on'))); if (hold.children.length) me.disconnect(); } }, { rootMargin: '900px' }).observe($('.phone'));
  const watch = new IntersectionObserver(rows => rows.forEach(row => row.isIntersecting && turn(steps.indexOf(row.target))), { rootMargin: '-48% 0px -48%' });
  steps.forEach(step => watch.observe(step));
  wideEnough.addEventListener('change', () => { fill(); turn(0); });

  // ---- The newest public post on Patreon, through our own service: nothing goes to Patreon until somebody clicks
  const service = 'https://agentic-sims-signin.tommy-ce8.workers.dev', posts = $('#posts');
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text || '' });
  new IntersectionObserver(async ([now], me) => {
    if (!now.isIntersecting) return;
    me.disconnect();
    try {
      const { pinned, recent = [] } = await (await fetch(service + '/pinned', { credentials: 'omit', referrerPolicy: 'no-referrer' })).json();
      const post = [pinned, ...recent].filter(p => p?.title && /^https:\/\/www\.patreon\.com\//.test(p.url)).sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))[0];
      if (!post) return;
      const link = Object.assign(make('a'), { className: 'post', href: post.url, rel: 'noopener' }), words = make('span');
      if (post.image?.startsWith('/pinned/image?')) {
        const picture = Object.assign(new Image(1280, 720), { alt: '', src: service + post.image, referrerPolicy: 'no-referrer' });
        picture.onerror = () => { picture.remove(); link.classList.add('plain'); };
        link.append(picture);
      } else link.classList.add('plain');
      const day = new Date(post.published_at);
      words.append(make('small', 'New on Patreon' + (isNaN(day) ? '' : ', ' + day.toLocaleDateString('en', { day: 'numeric', month: 'long' }))), make('strong', post.title), make('span', 'Read it on Patreon'));
      link.append(words);
      posts.append(link);
      posts.hidden = false;
    } catch { /* no news is fine: the page stands on its own */ }
  }, { rootMargin: '1200px' }).observe($('#when'));

  // ---- The film
  const theatre = $('#theatre'), teaser = $('#teaser');
  if (theatre.showModal) all('[data-film]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!teaser.src) teaser.src = link.href;
    all('video').forEach(v => v !== teaser && v.pause());
    theatre.showModal();
    play(teaser);
  }));
  $('[data-close]').addEventListener('click', () => theatre.close());
  theatre.addEventListener('click', event => event.target === theatre && theatre.close());
  theatre.addEventListener('close', () => { teaser.pause(); run(); });
})();
