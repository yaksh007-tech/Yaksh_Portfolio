(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var animate = hasGsap && !reduced;
  var hasST = animate && typeof window.ScrollTrigger !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---- preloader: brief B&W counter, click to skip ---- */
  var pre = document.getElementById('preloader');
  if (pre) {
    if (reduced) { pre.remove(); }
    else {
      var countEl = pre.querySelector('.pre-count b');
      var barEl = pre.querySelector('.pre-bar i');
      var start = null, done = false, DURATION = 700;
      function finishPre(){
        if (done) return; done = true;
        if (countEl) countEl.textContent = '100';
        if (barEl) barEl.style.transform = 'scaleX(1)';
        pre.classList.add('lift');
        setTimeout(function(){ pre.remove(); }, 700);
      }
      function tickPre(ts){
        if (done) return;
        if (!start) start = ts;
        var p = Math.min((ts - start) / DURATION, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        if (countEl) countEl.textContent = String(Math.round(eased * 100));
        if (barEl) barEl.style.transform = 'scaleX(' + eased + ')';
        if (p < 1) requestAnimationFrame(tickPre); else finishPre();
      }
      requestAnimationFrame(tickPre);
      pre.addEventListener('click', finishPre);
      setTimeout(finishPre, 1500);
    }
  }

  /* ---- live Ahmedabad clock (Asia/Kolkata) ---- */
  var clockEls = document.querySelectorAll('.js-clock');
  if (clockEls.length) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
        second: '2-digit', hour12: false
      });
    } catch (e) {}
    var paintClock = function(){
      if (!fmt) return;
      var t = fmt.format(new Date());
      clockEls.forEach(function(el){ el.textContent = t; });
    };
    paintClock();
    setInterval(paintClock, 1000);
  }

  /* ---- Lenis smooth scroll, synced to ScrollTrigger ---- */
  var lenis = null;
  if (!reduced && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      if (hasST) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function(time){ lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        var rafLenis = function(time){ lenis.raf(time); requestAnimationFrame(rafLenis); };
        requestAnimationFrame(rafLenis);
      }
      document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener('click', function(e){
          var id = a.getAttribute('href');
          if (id.length > 1) {
            var target = document.querySelector(id);
            if (target) {
              e.preventDefault();
              var navEl = document.querySelector('nav');
              var navH = navEl ? navEl.offsetHeight : 64;
              lenis.scrollTo(target, { offset: -(navH + 10) });
            }
          } else if (id === '#top') {
            e.preventDefault(); lenis.scrollTo(0);
          }
        });
      });
    } catch (e) { lenis = null; }
  }

  /* ---- ticker: duplicate once for a seamless loop ---- */
  var track = document.getElementById('tickerTrack');
  if (track && !reduced) track.innerHTML += track.innerHTML;

  if (animate) {
    /* hero entrance — masked name lines, portrait wipe, labels */
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.72 });
    tl.from('nav', { y: -14, opacity: 0, duration: .5, clearProps: 'transform,opacity' })
      .from('.portrait', { clipPath: 'inset(100% 0 0 0)', duration: .95, ease: 'power4.inOut',
          clearProps: 'clipPath' }, '-=.25')
      .from('h1 .line-in', { yPercent: 112, duration: .95, stagger: .12, ease: 'power4.out',
          clearProps: 'transform' }, '-=.55')
      .from('.hero-left > *, .hero-right > *', { opacity: 0, y: 16, duration: .5, stagger: .07,
          clearProps: 'transform,opacity' }, '-=.55')
      .from('.stat', { opacity: 0, y: 18, duration: .5, stagger: .07,
          clearProps: 'transform,opacity' }, '-=.35');
  }

  if (hasST) {
    gsap.to('#scrollProgress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: .3 }
    });

    /* subtle portrait parallax */
    gsap.fromTo('#portraitImg', { yPercent: -1.6 }, {
      yPercent: 1.6, ease: 'none',
      scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true }
    });

    gsap.utils.toArray('.sec-head, .filters, .contact-head').forEach(function(el){
      gsap.from(el, {
        y: 26, opacity: 0, duration: .7, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    function batch(sel, stagger){
      ScrollTrigger.batch(sel, {
        start: 'top 92%', once: true,
        onEnter: function(els){
          gsap.fromTo(els, { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: .65, stagger: stagger, ease: 'power3.out',
              overwrite: true, clearProps: 'transform,opacity' });
        }
      });
      gsap.utils.toArray(sel).forEach(function(el){
        if (el.getBoundingClientRect().top > window.innerHeight * .92) {
          gsap.set(el, { opacity: 0, y: 28 });
        }
      });
    }
    batch('#featuredGrid .row', .06);
    batch('.skill-row', .05);
    batch('.svc-row', .06);
    batch('.card-block', 0);
    batch('.j-row', .07);
    batch('.c-row', .05);

    /* figure panels: gentle inner parallax */
    gsap.utils.toArray('.panel svg').forEach(function(svg){
      gsap.fromTo(svg, { y: 14 }, {
        y: -14, ease: 'none',
        scrollTrigger: { trigger: svg.closest('.panel'), start: 'top bottom',
          end: 'bottom top', scrub: true }
      });
    });

    gsap.from('.sb-fill', {
      scaleX: 0, duration: 1, stagger: .09, ease: 'power3.out',
      scrollTrigger: { trigger: '.skill-table', start: 'top 85%', once: true }
    });

    gsap.from('.foot-word', {
      yPercent: 30, opacity: 0, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: 'footer', start: 'top 92%', once: true }
    });

    window.addEventListener('load', function(){ ScrollTrigger.refresh(); });
  }

  /* ---- animated stat counters (final values are in the markup) ---- */
  document.querySelectorAll('[data-count]').forEach(function(counter){
    var target = parseInt(counter.getAttribute('data-count'), 10);
    if (!animate) { counter.textContent = target; return; }
    var obj = { v: 0 };
    var tween = gsap.to(obj, {
      v: target, duration: 1.4, ease: 'power2.out', paused: !hasST, delay: .5,
      onUpdate: function(){ counter.textContent = Math.round(obj.v); },
      onComplete: function(){ counter.textContent = target; }
    });
    if (hasST) {
      ScrollTrigger.create({
        trigger: counter, start: 'top 95%', once: true,
        onEnter: function(){ tween.play(); }
      });
    }
  });

  /* ---- category filters ---- */
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#featuredGrid .row'));
  var countEl = document.getElementById('filterCount');
  var featuredEmpty = document.getElementById('featuredEmpty');
  var labels = {
    all: 'builds in total', web: 'web products', ai: 'AI & data builds',
    iot: 'IoT & hardware builds', games: 'games & experiments'
  };
  buttons.forEach(function(btn){
    var f = btn.getAttribute('data-filter');
    var n = cards.filter(function(el){
      return f === 'all' || el.getAttribute('data-cat') === f;
    }).length;
    var span = document.createElement('span');
    span.className = 'n';
    span.textContent = '(' + n + ')';
    btn.appendChild(span);
  });

  var firstFilter = true;
  function applyFilter(f){
    var shown = [];
    cards.forEach(function(card){
      var show = f === 'all' || card.getAttribute('data-cat') === f;
      card.classList.toggle('hidden-card', !show);
      if (show) shown.push(card);
    });
    featuredEmpty.classList.toggle('show', shown.length === 0);
    countEl.innerHTML = 'Showing <b>' + shown.length + '</b> ' + labels[f];
    buttons.forEach(function(btn){
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === f ? 'true' : 'false');
    });
    if (animate && !firstFilter) {
      if (shown.length) {
        gsap.fromTo(shown,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: .5, stagger: .045, ease: 'power2.out',
            overwrite: true, clearProps: 'transform,opacity' });
      }
      if (hasST) ScrollTrigger.refresh();
    }
    firstFilter = false;
  }
  buttons.forEach(function(btn){
    btn.addEventListener('click', function(){
      applyFilter(btn.getAttribute('data-filter'));
    });
  });
  applyFilter('all');

  /* ---- business card flip (click / tap / Enter / Space) ---- */
  var flipBtn = document.getElementById('cardFlip');
  if (flipBtn) {
    var cardSide = document.getElementById('cardSide');
    var cardFront = document.getElementById('cardFront');
    var cardBack = document.getElementById('cardBack');
    flipBtn.addEventListener('click', function(){
      var flipped = flipBtn.classList.toggle('flipped');
      flipBtn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      flipBtn.setAttribute('aria-label', flipped
        ? 'Business card of Barot Yaksh, back side with the WhatsApp QR code. Activate to flip back to the front with services and contact details.'
        : 'Business card of Yaksh Barot, front side with services and contact details. Activate to flip and see the back with the WhatsApp QR code.');
      if (cardSide) cardSide.textContent = flipped ? 'Back — WhatsApp QR' : 'Front — tap to flip';
      if (cardFront) cardFront.setAttribute('aria-hidden', flipped ? 'true' : 'false');
      if (cardBack) cardBack.setAttribute('aria-hidden', flipped ? 'false' : 'true');
    });
  }

  /* safety net: nothing may stay hidden if a trigger misfires */
  setTimeout(function(){
    document.querySelectorAll('.row,.skill-row,.svc-row,.card-block,.j-row,.c-row,.sec-head,.contact-head,.filters')
      .forEach(function(el){
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0 && getComputedStyle(el).opacity === '0') {
          if (hasGsap) gsap.set(el, { clearProps: 'transform,opacity' });
          else { el.style.opacity = ''; el.style.transform = ''; }
        }
      });
  }, 3500);
})();
