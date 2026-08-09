/* ============================================================
   Yash Agrawal — Portfolio interactions
   Particles · spotlight cards · tilt · counters · rotator
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  const countEl = document.getElementById('preloader-count');
  const barFill = document.getElementById('preloader-bar-fill');

  document.body.classList.add('loading');

  function finishPreloader() {
    preloader.classList.add('done');
    document.body.classList.remove('loading');
    document.body.style.overflow = '';
    setTimeout(() => preloader.remove(), 900);
  }

  if (prefersReducedMotion) {
    finishPreloader();
  } else {
    document.body.style.overflow = 'hidden';
    let progress = 0;
    const tick = setInterval(() => {
      progress += Math.random() * 18 + 6;
      if (progress >= 100) {
        progress = 100;
        clearInterval(tick);
        setTimeout(finishPreloader, 200);
      }
      countEl.textContent = String(Math.floor(progress)).padStart(2, '0');
      barFill.style.width = progress + '%';
    }, 90);
  }

  /* ---------- Fit hero name to viewport (never overflows) ---------- */
  function fitHeroName() {
    const name = document.querySelector('.hero-name');
    const longest = document.querySelector('.hero-word.w2'); // AGRAWAL
    if (!name || !longest) return;
    name.style.fontSize = '100px';
    const scale = name.clientWidth / longest.scrollWidth;
    let size = 100 * scale * 0.97;
    // keep the two-line name under ~42% of viewport height so the hero fits one screen
    size = Math.min(size, window.innerHeight * 0.21);
    name.style.fontSize = size + 'px';
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroName);
  }
  fitHeroName();
  window.addEventListener('resize', fitHeroName);

  /* ---------- Neural particle network ---------- */
  const canvas = document.getElementById('particles');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const COLORS = ['167, 139, 250', '34, 211, 238', '244, 114, 182'];
    let particles = [];
    let mouse = { x: -9999, y: -9999 };
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(90, Math.floor((w * h) / 22000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { mouse.x = -9999; mouse.y = -9999; });

    const LINK_DIST = 130;
    const MOUSE_DIST = 180;

    (function draw() {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        // gentle mouse attraction
        const dxm = mouse.x - p.x, dym = mouse.y - p.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < MOUSE_DIST && dm > 0.01) {
          p.vx += (dxm / dm) * 0.012;
          p.vy += (dym / dm) * 0.012;
        }
        // speed cap
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 0.7) { p.vx *= 0.7 / sp; p.vy *= 0.7 / sp; }

        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c}, 0.55)`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK_DIST) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${a.c}, ${0.14 * (1 - d / LINK_DIST)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      // lines to mouse
      for (const p of particles) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < MOUSE_DIST) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.18 * (1 - d / MOUSE_DIST)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      requestAnimationFrame(draw);
    })();
  }

  /* ---------- Custom cursor ---------- */
  if (!isTouch && !prefersReducedMotion) {
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });

    (function animateCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    })();

    document.querySelectorAll('a, button, [data-cursor="hover"], .skill-chips span, .work-card').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
    });
  }

  /* ---------- Spotlight cards: track cursor position ---------- */
  if (!isTouch) {
    document.querySelectorAll('.spotlight').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* ---------- 3D tilt on work cards ---------- */
  if (!isTouch && !prefersReducedMotion) {
    document.querySelectorAll('.tilt').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
      });
    });
  }

  /* ---------- Nav hide on scroll down ---------- */
  const nav = document.getElementById('nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('hidden', y > 300 && y > lastY);
    lastY = y;
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('nav-burger');
  const mobileMenu = document.getElementById('mobile-menu');
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    })
  );

  /* ---------- Scroll reveals ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Helper: observe any newly-injected .reveal elements
  function observeNewRevealElements(container) {
    if (!container) return;
    container.querySelectorAll('.reveal').forEach((el) => {
      if (!el.classList.contains('in')) revealObserver.observe(el);
    });
  }

  /* ---------- Animated counters ---------- */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);

        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const decimals = parseInt(el.dataset.decimal || '0', 10);
        const duration = 1600;
        const start = performance.now();

        (function step(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
        })(start);
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

  /* ---------- Hero role rotator ---------- */
  const rotator = document.getElementById('hero-rotator');
  if (rotator && !prefersReducedMotion) {
    const words = [...rotator.children];
    let idx = 0;
    setInterval(() => {
      const current = words[idx];
      idx = (idx + 1) % words.length;
      const next = words[idx];
      current.classList.remove('active');
      current.classList.add('leaving');
      next.classList.remove('leaving');
      next.classList.add('active');
      setTimeout(() => current.classList.remove('leaving'), 500);
    }, 2600);
  }

  /* ---------- Work cards: open GitHub link on click ---------- */
  document.querySelectorAll('.work-card[data-link]').forEach((card) => {
    card.addEventListener('click', () => {
      window.open(card.dataset.link, '_blank', 'noopener');
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        el.style.translate = `${dx * 0.2}px ${dy * 0.2}px`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'translate 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.translate = '0px 0px';
        setTimeout(() => (el.style.transition = ''), 500);
      });
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id)
        );
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Local time (IST) ---------- */
  function updateClock() {
    const now = new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    ['local-time', 'local-time-2', 'local-time-3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = now;
    });
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- Dynamic PostgreSQL Backend Integration ---------- */
  async function loadBackendContent() {
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return; // Fallback to static HTML if offline
      const data = await res.json();

      if (data.profile) {
        const p = data.profile;
        if (p.hero_desc) {
          const heroDescEl = document.querySelector('.hero-desc');
          if (heroDescEl) heroDescEl.innerHTML = p.hero_desc;
        }

        if (p.email) {
          document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
            a.href = `mailto:${p.email}`;
            if (a.classList.contains('contact-mail')) {
              a.innerHTML = `${p.email} <svg viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 7H8M17 7v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>`;
            }
          });
        }

        if (p.github) {
          const ghLink = document.getElementById('link-github');
          if (ghLink) ghLink.href = p.github;
        }

        if (p.linkedin) {
          const liLink = document.getElementById('link-linkedin');
          if (liLink) liLink.href = p.linkedin;
        }

        if (p.phone) {
          const phoneLink = document.getElementById('link-phone');
          if (phoneLink) {
            phoneLink.href = `tel:${p.phone.replace(/\s+/g, '')}`;
            phoneLink.textContent = p.phone;
          }
        }
      }

      // Render Projects
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        const grid = document.getElementById('work-grid');
        if (grid) {
          grid.innerHTML = '';
          data.projects.forEach(proj => {
            const card = document.createElement('article');
            card.className = `work-card glass-card spotlight tilt ${proj.is_feature ? 'feature' : ''} reveal`;
            card.style.setProperty('--card-grad', proj.card_gradient || 'linear-gradient(135deg, #a78bfa, #22d3ee)');
            if (proj.link_url) card.setAttribute('data-link', proj.link_url);

            const tagsHtml = (proj.tags || []).map(t => `<span>${t}</span>`).join('');
            const archHtml = (proj.arch_nodes || []).map((node, idx, arr) => 
              `<span class="arch-node ${idx === arr.length - 1 ? 'grad-text' : ''}">${node}</span>${idx < arr.length - 1 ? '<span class="arch-line"></span>' : ''}`
            ).join('');

            card.innerHTML = `
              <div class="work-card-top">
                <span class="work-glyph">${proj.glyph || '⛁'}</span>
                <span class="work-year mono glass-pill">${proj.year_org || ''}</span>
              </div>
              <h3 class="work-title">${proj.title}</h3>
              <p class="work-desc">${proj.description}</p>
              ${tagsHtml ? `<div class="work-tags mono">${tagsHtml}</div>` : ''}
              ${archHtml ? `<div class="work-arch mono">${archHtml}</div>` : ''}
              ${proj.link_url ? `<span class="work-link mono">${proj.link_label || 'github ↗'}</span>` : ''}
            `;

            // Card click listener if link present
            if (proj.link_url) {
              card.addEventListener('click', (e) => {
                if (e.target.tagName !== 'A') {
                  window.open(proj.link_url, '_blank', 'noopener,noreferrer');
                }
              });
            }
              grid.appendChild(card);
          });
          observeNewRevealElements(grid);
        }
      }

      // Render Experience
      if (Array.isArray(data.experience) && data.experience.length > 0) {
        const timeline = document.getElementById('timeline-container');
        if (timeline) {
          timeline.innerHTML = '';
          data.experience.forEach(exp => {
            const item = document.createElement('div');
            item.className = 'tl-item reveal';
            const bulletsHtml = (exp.bullets || []).map(b => `<li>${b}</li>`).join('');

            item.innerHTML = `
              <div class="tl-marker"><span class="tl-dot"></span></div>
              <div class="tl-card glass-card spotlight">
                <span class="tl-when mono glass-pill">${exp.period}</span>
                <h3>${exp.title} <span class="tl-org">${exp.org}</span></h3>
                <ul>${bulletsHtml}</ul>
              </div>
            `;
            timeline.appendChild(item);
          });
          observeNewRevealElements(timeline);
        }
      }

      // Render Certifications
      if (Array.isArray(data.certs) && data.certs.length > 0) {
        const certsList = document.getElementById('certs-container');
        if (certsList) {
          certsList.innerHTML = '';
          data.certs.forEach(c => {
            const certEl = document.createElement('a');
            certEl.className = 'cert glass-card spotlight';
            certEl.target = '_blank';
            certEl.rel = 'noopener noreferrer';
            certEl.href = c.verify_url || '#';
            certEl.innerHTML = `
              <span>${c.title}</span>
              <span class="mono grad-text">${c.period_badge || 'Verify ↗'}</span>
            `;
            certsList.appendChild(certEl);
          });
          observeNewRevealElements(certsList);
        }
      }

      // Render Skills
      if (Array.isArray(data.skills) && data.skills.length > 0) {
        const skillsGrid = document.getElementById('skills-container');
        if (skillsGrid) {
          skillsGrid.innerHTML = '';
          data.skills.forEach(s => {
            const card = document.createElement('div');
            card.className = `skill-card glass-card spotlight reveal ${s.is_wide ? 'wide' : ''}`;
            const chipsHtml = (s.skills || []).map(chip => `<span>${chip}</span>`).join('');
            card.innerHTML = `
              <h3 class="skill-cat"><span class="skill-cat-icon">${s.icon || '⚡'}</span> ${s.category}</h3>
              <div class="skill-chips">${chipsHtml}</div>
            `;
            skillsGrid.appendChild(card);
          });
          observeNewRevealElements(skillsGrid);
        }
      }

      // Update Resume Links
      if (data.resume && data.resume.pdf_url) {
        const pdfPath = data.resume.pdf_url;
        ['resume-link-view', 'resume-link-download'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.href = pdfPath;
        });
        document.querySelectorAll('a.nav-resume, a.mobile-menu-resume').forEach(a => {
          a.href = pdfPath;
          a.setAttribute('download', 'Yash_Agrawal_Resume.pdf');
        });
        document.querySelectorAll('a.btn-grad[href*="Resume"]').forEach(a => {
          a.href = pdfPath;
          a.removeAttribute('download');
          a.target = '_blank';
        });
      }

    } catch (err) {
      console.warn('PostgreSQL Backend offline or unreachable. Rendering local static cache.');
    }
  }

  loadBackendContent();

  /* ---------- Visitor Contact Form Submission ---------- */
  const contactForm = document.getElementById('contact-form');
  const cfStatus = document.getElementById('cf-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cfStatus.style.color = '#a78bfa';
      cfStatus.textContent = 'Sending message...';

      const payload = {
        name: document.getElementById('cf-name').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        subject: document.getElementById('cf-subject').value.trim(),
        message: document.getElementById('cf-message').value.trim()
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Submission failed');

        cfStatus.style.color = '#34d399';
        cfStatus.textContent = '✓ Message sent successfully! Yash will get back to you shortly.';
        contactForm.reset();
      } catch (err) {
        cfStatus.style.color = '#f87171';
        cfStatus.textContent = `❌ ${err.message}`;
      }
    });
  }

})();

