/* ZEVDEV, shared interactions */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header on scroll ---------- */
  var nav = document.querySelector('.nav');
  var lastY = window.scrollY;
  function onScroll(){
    if(!nav) return;
    if(window.scrollY > 12){ nav.classList.add('is-scrolled'); }
    else{ nav.classList.remove('is-scrolled'); }
    lastY = window.scrollY;
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.querySelector('.mobile-panel');
  if(toggle && panel){
    toggle.addEventListener('click', function(){
      var open = toggle.classList.toggle('is-open');
      panel.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    panel.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        toggle.classList.remove('is-open');
        panel.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && revealEls.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry, i){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.14, rootMargin:'0px 0px -8% 0px' });
    revealEls.forEach(function(el, i){
      el.style.setProperty('--i', i % 6);
      io.observe(el);
    });
  } else {
    revealEls.forEach(function(el){ el.classList.add('is-visible'); });
  }

  /* ---------- custom cursor ---------- */
  if(!reduceMotion && window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);
    var mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; });
    (function raf(){
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(raf);
    })();
    document.querySelectorAll('a, button, .svc-card').forEach(function(el){
      el.addEventListener('mouseenter', function(){ dot.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function(){ dot.classList.remove('is-hover'); });
    });
  }

  /* ---------- active nav link ---------- */
  var here = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a, .mobile-panel a').forEach(function(a){
    var href = a.getAttribute('href');
    if(href === here || (here === '' && href === 'index.html')){
      a.classList.add('is-active');
    }
  });

  /* ---------- contact form (submits to ZEVDEV inbox via FormSubmit) ---------- */
  var form = document.querySelector('#contact-form');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var btn = form.querySelector('button[type="submit"]');
      var name = form.querySelector('#name');
      var email = form.querySelector('#email');
      var validName = name && name.value.trim().length > 1;
      var validEmail = email && /\S+@\S+\.\S+/.test(email.value);

      if(!validName || !validEmail){
        if(status){
          status.textContent = 'Please add your name and a valid email before sending.';
          status.classList.add('is-visible');
        }
        return;
      }

      if(btn){ btn.textContent = 'Sending…'; btn.disabled = true; }
      if(status){ status.classList.remove('is-visible'); }

      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function(res){
        if(!res.ok) throw new Error('Request failed');
        if(status){
          status.textContent = 'Message sent. ZEVDEV will reply within one business day.';
          status.classList.add('is-visible');
        }
        if(btn){ btn.textContent = 'Message sent'; }
        form.reset();
      }).catch(function(){
        if(status){
          status.textContent = 'Something went wrong. Please email officialzevdev@gmail.com directly.';
          status.classList.add('is-visible');
        }
        if(btn){ btn.textContent = 'Send Message'; btn.disabled = false; }
      });
    });
  }

})();
