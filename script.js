document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header');
  const backToTopButton = document.getElementById('back-to-top');
  const body = document.body;

  /* ===== Scroll handling (throttled) ===== */
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 50);
        backToTopButton.classList.toggle('active', window.scrollY > 300);

        // Progress bar
        const scrollTop = document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (scrollTop / height) * 100;
        document.getElementById('scroll-progress').style.width = scrolled + '%';

        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ===== Preloader fade out ===== */
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      setTimeout(() => { preloader.style.display = 'none'; }, 500);
    }
    // year
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });

  /* ===== Theme toggle (prefers-color-scheme aware) ===== */
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme');
  if (!savedTheme) {
    // default to user OS
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    if (prefersLight) body.classList.add('light-theme');
  } else if (savedTheme === 'light') {
    body.classList.add('light-theme');
  }
  themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    localStorage.setItem('theme', body.classList.contains('light-theme') ? 'light' : 'dark');
  });

  /* ===== Mobile menu + overlay ===== */
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const overlay = document.getElementById('menu-overlay');

  function openMenu() {
    navLinks.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    body.classList.add('menu-open');
    // lock scroll
    body.style.overflow = 'hidden';
  }
  function closeMenu() {
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    body.classList.remove('menu-open');
    body.style.overflow = '';
  }
  menuToggle.addEventListener('click', () => {
    if (navLinks.classList.contains('active')) closeMenu(); else openMenu();
  });
  overlay.addEventListener('click', closeMenu);
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ===== Smooth internal anchor scroll ===== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ===== Active section highlight ===== */
  const sections = document.querySelectorAll('section[id]');
  const navLi = document.querySelectorAll('.nav-links li a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLi.forEach(link => {
          link.classList.remove('active-link');
          if (link.getAttribute('href') === `#${id}`) link.classList.add('active-link');
        });
      }
    });
  }, { rootMargin: '-30% 0px -70% 0px' });
  sections.forEach(section => sectionObserver.observe(section));

  /* ===== Reveal on scroll ===== */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealElements.forEach(el => revealObserver.observe(el));

  /* ===== Custom cursor (disabled on touch) ===== */
  const isTouch = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches;
  if (!isTouch) {
    const cursorDot = document.createElement('div');
    cursorDot.className = 'cursor-dot';
    document.body.appendChild(cursorDot);
    const cursorOutline = document.createElement('div');
    cursorOutline.className = 'cursor-outline';
    document.body.appendChild(cursorOutline);

    window.addEventListener('mousemove', e => {
      const posX = e.clientX, posY = e.clientY;
      cursorDot.style.left = `${posX}px`;
      cursorDot.style.top = `${posY}px`;
      cursorOutline.style.transform = `translate(calc(${posX}px - 50%), calc(${posY}px - 50%))`;
    }, { passive: true });

    document.querySelectorAll('a, button, input, textarea, .service-card, .price-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursorOutline.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hover'));
    });
  } else {
    // enable default cursor
    document.body.style.cursor = 'auto';
  }

  /* ===== Click-to-copy contact items ===== */
  const contactSpans = document.querySelectorAll('.contact-info span');
  contactSpans.forEach(span => {
    span.style.cursor = 'pointer';
    span.setAttribute('title', 'برای کپی کلیک کنید');
    span.addEventListener('click', () => {
      const textToCopy = span.innerText.trim();
      navigator.clipboard.writeText(textToCopy).then(() => {
        const original = span.innerHTML;
        span.innerHTML = '<i class="fa-solid fa-check"></i> کپی شد!';
        setTimeout(() => { span.innerHTML = original; }, 1800);
      });
    });
  });

  /* ===== TextScramble + Typewriter ===== */
  class TextScramble {
    constructor(el){ this.el = el; this.chars = '!<>-_\\/[]{}—=+*^?#________'; this.update = this.update.bind(this); }
    setText(newText){
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise(resolve => this.resolve = resolve);
      this.queue = [];
      for (let i=0; i<length; i++){
        const from = oldText[i] || '', to = newText[i] || '';
        const start = Math.floor(Math.random() * 40), end = start + Math.floor(Math.random() * 40);
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest); this.frame = 0; this.update(); return promise;
    }
    update(){
      let output = '', complete = 0;
      for (let i=0, n=this.queue.length; i<n; i++){
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end){ complete++; output += to; }
        else if (this.frame >= start){
          if (!char || Math.random() < 0.28){ char = this.randomChar(); this.queue[i].char = char; }
          output += `<span class="dud">${char}</span>`;
        } else { output += from; }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) this.resolve();
      else { this.frameRequest = requestAnimationFrame(this.update); this.frame++; }
    }
    randomChar(){ return this.chars[Math.floor(Math.random()*this.chars.length)] }
  }

  const heroTitle = document.querySelector('#hero h1');
  const heroSubtitle = document.getElementById('hero-subtitle');

  if (heroTitle) {
    const fxTitle = new TextScramble(heroTitle);
    setTimeout(() => {
      fxTitle.setText('مرکز تخصصی تعمیرات فوری موبایل').then(() => {
        // after title scramble, do subtitle scramble + typewriter
        if (heroSubtitle) {
          const fxSub = new TextScramble(heroSubtitle);
          fxSub.setText('گوشی شما در دستان متخصصین ما، مثل روز اول خواهد شد.').then(() => {
            // Typewriter over the final text (optional layering effect)
            typeWriter(heroSubtitle, heroSubtitle.textContent, 0); // 0 to skip double typing (we already have text)
          });
        }
      });
    }, 600);
  }

  function typeWriter(element, text, speed=70){
    // clear and type
    element.textContent = '';
    let i = 0;
    (function typing(){
      if (i < text.length){
        element.textContent += text.charAt(i);
        i++; setTimeout(typing, speed);
      }
    })();
  }

  /* ===== Toast on form submit ===== */
  const form = document.querySelector('.contact-form');
  if (form){
    form.addEventListener('submit', e => {
      e.preventDefault();
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerText = 'پیام شما با موفقیت ارسال شد ✅';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
      form.reset();
    });
  }
});
