/* ============================================================
   Yash Agrawal — Portfolio interactions
   Particles · spotlight cards · tilt · counters · rotator
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------- Neural particle network ---------- */
  const canvas = document.getElementById('particles');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const COLORS = ['107, 231, 239', '80, 204, 236', '134, 180, 204'];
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
          ctx.strokeStyle = `rgba(80, 204, 236, ${0.18 * (1 - d / MOUSE_DIST)})`;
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

  /* ---------- Spotlight cards & 3D tilt helpers ---------- */
  function bindInteractiveCards(root = document) {
    if (!isTouch) {
      root.querySelectorAll('.spotlight').forEach((card) => {
        if (card.dataset.spotlightBound) return;
        card.dataset.spotlightBound = '1';
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
          card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        });
      });
    }
    if (!isTouch && !prefersReducedMotion) {
      root.querySelectorAll('.tilt').forEach((card) => {
        if (card.dataset.tiltBound) return;
        card.dataset.tiltBound = '1';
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
  }
  bindInteractiveCards(document);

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
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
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

  /* ---------- Project Case Study Modal & Category Filter ---------- */
  const projModalOverlay = document.getElementById('proj-modal-overlay');
  const pmClose = document.getElementById('pm-close');
  let activeFilter = 'all';

  function inferProjectCategory(proj) {
    if (/classification|regression|computer vision|machine learning|applied ai/i.test(proj.year_org)) {
      return 'ai';
    }
    const text = `${proj.year_org || ''} ${proj.title || ''} ${(proj.tags || []).join(' ')}`.toLowerCase();
    if (text.includes('full-stack') || text.includes('express') || text.includes('node.js') || text.includes('cms')) {
      return 'fullstack';
    }
    if (text.includes('scraper') || text.includes('selenium') || text.includes('plotly') || text.includes('scraping')) {
      return 'data';
    }
    return 'ai';
  }

  function applyProjectFilter(filter) {
    activeFilter = filter;
    document.querySelectorAll('#project-filters .filter-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    });
    document.querySelectorAll('#work-grid .work-card').forEach(card => {
      const cat = card.dataset.category || 'ai';
      card.classList.toggle('is-hidden', filter !== 'all' && cat !== filter);
    });
  }

  document.querySelectorAll('#project-filters .filter-pill').forEach(btn => {
    btn.addEventListener('click', () => applyProjectFilter(btn.dataset.filter || 'all'));
  });

  let projectTrigger;
  function openProjectCaseStudy(proj, card) {
    if (!projModalOverlay) return;
    const glyphEl = document.getElementById('pm-glyph');
    const yearEl = document.getElementById('pm-year');
    const titleEl = document.getElementById('pm-title');
    const descEl = document.getElementById('pm-desc');
    const tagsEl = document.getElementById('pm-tags');
    const archEl = document.getElementById('pm-arch');
    const footEl = document.getElementById('pm-foot');
    const linkEl = document.getElementById('pm-link');
    const linkLblEl = document.getElementById('pm-link-label');

    if (glyphEl) {
      glyphEl.innerHTML = icon(proj.glyph) || icon('layout');
      glyphEl.style.background = proj.card_gradient || 'var(--grad)';
    }
    if (yearEl) yearEl.textContent = proj.year_org || 'Personal Project';
    if (titleEl) titleEl.textContent = proj.title || '';
    if (descEl) descEl.innerHTML = proj.description || '';
    if (tagsEl) tagsEl.innerHTML = (proj.tags || []).map(t => `<span>${t}</span>`).join('');

    if (archEl) {
      const nodes = proj.arch_nodes || [];
      if (nodes.length > 0) {
        archEl.style.display = 'flex';
        archEl.innerHTML = nodes.map((node, idx, arr) =>
          `<span class="arch-node">${node}</span>${idx < arr.length - 1 ? '<span class="arch-line"></span>' : ''}`
        ).join('');
      } else {
        archEl.style.display = 'none';
        archEl.innerHTML = '';
      }
    }

    if (footEl && linkEl) {
      if (proj.link_url) {
        footEl.style.display = 'flex';
        linkEl.href = proj.link_url;
        if (linkLblEl) linkLblEl.textContent = (proj.link_label || 'View on GitHub').replace(/\s*↗$/, '');
      } else {
        footEl.style.display = 'none';
      }
    }

    projectTrigger = card.querySelector('.work-link');
    projModalOverlay.classList.add('open');
    projModalOverlay.querySelector('.proj-modal-card').scrollTop = 0;
    projModalOverlay.setAttribute('aria-hidden', 'false');
    pmClose.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
  }

  function closeProjectCaseStudy() {
    if (!projModalOverlay?.classList.contains('open')) return;
    projectTrigger?.focus({ preventScroll: true });
    projModalOverlay.classList.remove('open');
    projModalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (pmClose) pmClose.addEventListener('click', closeProjectCaseStudy);
  if (projModalOverlay) {
    projModalOverlay.addEventListener('click', (e) => {
      if (e.target === projModalOverlay) closeProjectCaseStudy();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (!projModalOverlay?.classList.contains('open')) return;
    if (e.key === 'Escape') closeProjectCaseStudy();
    if (e.key === 'Tab') {
      const link = document.getElementById('pm-link');
      const last = link.offsetParent ? link : pmClose;
      if (e.shiftKey && document.activeElement === pmClose) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        pmClose.focus();
      }
    }
  });

  // Bind click on static fallback cards before API responds
  document.querySelectorAll('#work-grid .work-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const tags = [...card.querySelectorAll('.work-tags span')].map(s => s.textContent);
      const archNodes = [...card.querySelectorAll('.work-arch .arch-node')].map(s => s.textContent);
      openProjectCaseStudy({
        title: card.querySelector('.work-title')?.textContent || '',
        year_org: card.querySelector('.work-year')?.textContent || '',
        description: card.querySelector('.work-desc')?.innerHTML || '',
        glyph: card.querySelector('.work-glyph')?.dataset.icon || 'layout',
        card_gradient: card.style.getPropertyValue('--card-grad'),
        tags,
        arch_nodes: archNodes,
        link_url: card.dataset.link || '',
        link_label: 'View on GitHub'
      }, card);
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

  const skillGlyphs = new Map([
    ['Python', 'python'], ['SQL', 'database'], ['Java', 'coffee'],
    ['FastAPI', 'code'], ['Apache Kafka', 'network'], ['Redis', 'layers'],
    ['Celery', 'layers'], ['Nginx', 'server'],
    ['Machine learning', 'trend'], ['Neural networks', 'network'],
    ['Computer vision (OpenCV)', 'eye'], ['Large language models (LLMs)', 'chat'],
    ['Retrieval-augmented generation (RAG)', 'search'], ['Hyperparameter tuning (Optuna)', 'tune'],
    ['PostgreSQL', 'database'], ['MongoDB', 'database'], ['MySQL', 'database'],
    ['Selenium', 'globe'], ['Docker', 'box'], ['GitHub Actions', 'network'],
    ['Google Cloud Storage', 'cloud'], ['Oracle Cloud Infrastructure', 'cloud'],
    ['REST / WebSocket / SSE', 'globe'], ['scikit-learn', 'chip'], ['XGBoost', 'trend'],
    ['CatBoost', 'layers'], ['Prophet', 'trend'], ['TensorFlow / Keras', 'network'],
    ['OpenCV', 'eye'], ['Google Gemini API', 'chat'], ['Optuna', 'tune'], ['ONNX', 'box'],
    ['Parquet / PyArrow', 'file'], ['Patchright / Scrapling', 'search'], ['curl_cffi', 'globe'],
    ['Docker Compose', 'layers'], ['Git / GitHub', 'network'], ['Vercel', 'cloud']
  ]);

  function addSkillIcons(card) {
    const categoryIcon = card.querySelector('.skill-cat-icon').dataset.icon;
    card.querySelectorAll('.skill-chips span').forEach(chip => {
      chip.insertAdjacentHTML('afterbegin', icon(skillGlyphs.get(chip.textContent.trim().replace(/\s+/g, ' ')) || categoryIcon) || icon('code'));
    });
  }
  document.querySelectorAll('.skill-card').forEach(addSkillIcons);

  /* ---------- Dynamic PostgreSQL Backend Integration ---------- */
  async function loadBackendContent() {
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return; // Fallback to static HTML if offline
      const data = await res.json();

      if (data.profile) {
        const p = data.profile;
        if (p.role) {
          const roleBadge = document.getElementById('hero-role-badge');
          if (roleBadge) roleBadge.textContent = p.role;
        }
        if (p.hero_desc) {
          const heroDescEl = document.getElementById('hero-desc') || document.querySelector('.hero-desc');
          if (heroDescEl) heroDescEl.innerHTML = p.hero_desc;
        }

        if (p.email) {
          document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
            a.href = `mailto:${p.email}`;
            a.textContent = p.email;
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

        if (p.location) {
          const heroLoc = document.querySelector('.hero-loc');
          if (heroLoc) heroLoc.innerHTML = `${p.location} · <span id="local-time">--:--</span> IST`;
          const textLoc = document.getElementById('text-location');
          if (textLoc) textLoc.innerHTML = `${p.location} · <span id="local-time-3">--:--</span> IST`;
          updateClock();
        }
      }

      // Render Projects (Personal & Open Source)
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        const grid = document.getElementById('work-grid');
        if (grid) {
          grid.innerHTML = '';
          data.projects.forEach(proj => {
            const cat = inferProjectCategory(proj);
            const card = document.createElement('article');
            card.className = `work-card glass-card spotlight tilt ${proj.is_feature ? 'feature' : ''} reveal`;
            card.style.setProperty('--card-grad', proj.card_gradient || 'var(--grad)');
            card.dataset.category = cat;
            if (proj.link_url) card.setAttribute('data-link', proj.link_url);

            const tagsHtml = (proj.tags || []).map(t => `<span>${t}</span>`).join('');
            const archHtml = (proj.arch_nodes || []).map((node, idx, arr) =>
              `<span class="arch-node">${node}</span>${idx < arr.length - 1 ? '<span class="arch-line"></span>' : ''}`
            ).join('');

            card.innerHTML = `
              <div class="work-card-top">
                <span class="work-glyph">${icon(proj.glyph) || icon('layout')}</span>
                <span class="work-year mono glass-pill">${proj.year_org || ''}</span>
              </div>
              <h3 class="work-title">${proj.title}</h3>
              <p class="work-desc">${proj.description}</p>
              ${tagsHtml ? `<div class="work-tags mono">${tagsHtml}</div>` : ''}
              ${archHtml ? `<div class="work-arch mono">${archHtml}</div>` : ''}
              <button class="work-link mono" type="button" aria-haspopup="dialog">View details →</button>
            `;

            card.querySelector('.work-link').setAttribute('aria-label', 'View details for ' + proj.title);
            if (proj.link_url && /^https?:\/\//i.test(proj.link_url)) {
              const actions = document.createElement('div');
              actions.className = 'work-actions';
              const source = document.createElement('a');
              source.className = 'work-source mono';
              source.href = proj.link_url;
              source.target = '_blank';
              source.rel = 'noopener noreferrer';
              source.textContent = source.hostname === 'github.com' ? 'GitHub ↗' : (proj.link_label || 'Visit project ↗');
              source.setAttribute('aria-label', proj.title + ' — ' + source.textContent);
              actions.append(card.querySelector('.work-link'), source);
              card.appendChild(actions);
            }
            card.addEventListener('click', (e) => {
              if (e.target.closest('a')) return;
              openProjectCaseStudy(proj, card);
            });
            grid.appendChild(card);
          });
          applyProjectFilter(activeFilter);
          observeNewRevealElements(grid);
          bindInteractiveCards(grid);
        }
      }

      // Render Experience (work entries) and Education (education entries)
      if (Array.isArray(data.experience) && data.experience.length > 0) {
        const workItems = data.experience.filter(item => (item.type || 'work') !== 'education');
        const eduItems = data.experience.filter(item => item.type === 'education');

        const timeline = document.getElementById('timeline-container');
        if (timeline && workItems.length > 0) {
          timeline.innerHTML = '';
          workItems.forEach(exp => {
            const item = document.createElement('div');
            item.className = 'tl-item reveal';

            const bullets = Array.isArray(exp.bullets) ? exp.bullets : [];
            const systemCards = [];
            const plainBullets = [];

            bullets.forEach((b) => {
              if (typeof b === 'string' && b.includes(' :: ')) {
                const parts = b.split(' :: ');
                systemCards.push({
                  title: parts[0]?.trim() || '',
                  desc: parts[1]?.trim() || '',
                  tags: (parts[2] || '').split(',').map(t => t.trim()).filter(Boolean)
                });
              } else {
                plainBullets.push(b);
              }
            });

            const systemsHtml = systemCards.length > 0 ? `
              <div class="exp-systems">
                ${systemCards.map((sys, idx) => `
                  <div class="exp-sys-card">
                    <div class="exp-sys-head">
                      <span class="exp-sys-num mono">${String(idx + 1).padStart(2, '0')}</span>
                      <h4>${sys.title}</h4>
                    </div>
                    <div class="exp-sys-body">${sys.desc}</div>
                    ${sys.tags.length ? `<div class="exp-sys-tags mono">${sys.tags.map(t => `<span>${t}</span>`).join('')}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            ` : '';

            const plainHtml = plainBullets.length > 0 ? `<ul>${plainBullets.map(b => `<li>${b}</li>`).join('')}</ul>` : '';
            const hasPromo = (exp.period || '').toLowerCase().includes('associate data administrator');

            item.innerHTML = `
              <div class="tl-marker"><span class="tl-dot"></span></div>
              <div class="tl-card glass-card spotlight">
                <div class="tl-head">
                  <span class="tl-when mono glass-pill">${exp.period}</span>
                  ${hasPromo ? '<span class="tl-promo mono glass-pill">Promoted Oct 2026</span>' : ''}
                </div>
                <h3>${exp.title} <span class="tl-org">@ ${exp.org.replace(/^@\s*/, '')}</span></h3>
                ${systemsHtml}
                ${plainHtml}
              </div>
            `;
            timeline.appendChild(item);
          });
          observeNewRevealElements(timeline);
          bindInteractiveCards(timeline);
        }

        const eduLogo = (org = '') => {
          const src = /bennett/i.test(org) ? 'assets/logos/bennett.png'
                    : /rmps|raja mahendra/i.test(org) ? 'assets/logos/rmpssu.png' : '';
          return src
            ? `<img class="edu-logo" src="${src}" alt="${org} logo" width="44" height="44" loading="lazy">`
            : `<span class="skill-cat-icon">${icon('cap')}</span>`;
        };

        const eduGrid = document.getElementById('education-container');
        if (eduGrid && eduItems.length > 0) {
          eduGrid.innerHTML = '';
          eduItems.forEach((edu) => {
            const card = document.createElement('article');
            card.className = 'edu-card glass-card spotlight reveal';
            const descText = Array.isArray(edu.bullets) ? edu.bullets.join(' ') : (edu.bullets || '');
            card.innerHTML = `
              <div class="edu-top">
                ${eduLogo(edu.org)}
                <span class="tl-when mono glass-pill">${edu.period}</span>
              </div>
              <h3>${edu.title}</h3>
              <p class="edu-org">${edu.org.replace(/^@\s*/, '')}</p>
              <p class="edu-desc">${descText}</p>
            `;
            eduGrid.appendChild(card);
          });
          observeNewRevealElements(eduGrid);
          bindInteractiveCards(eduGrid);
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
          bindInteractiveCards(certsList);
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
            const heading = document.createElement('h3');
            heading.className = 'skill-cat';
            const badge = document.createElement('span');
            badge.className = 'skill-cat-icon';
            badge.dataset.icon = s.icon || 'code';
            badge.innerHTML = icon(s.icon) || icon('code');
            heading.append(badge, s.category);

            const list = document.createElement('div');
            list.className = 'skill-chips';
            list.setAttribute('role', 'list');
            for (const label of s.skills || []) {
              const chip = document.createElement('span');
              chip.setAttribute('role', 'listitem');
              chip.textContent = label;
              list.appendChild(chip);
            }
            card.append(heading, list);
            addSkillIcons(card);
            skillsGrid.appendChild(card);
          });
          observeNewRevealElements(skillsGrid);
          bindInteractiveCards(skillsGrid);
        }
      }

      // Update Resume Links (Navbar & mobile download; Hero opens in new tab for viewing)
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
        document.querySelectorAll('.hero-actions a[href*="Resume"], .hero-actions a[href*="resume"]').forEach(a => {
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

  // Log anonymous page visit via API (works identically on Vercel CDN & local Node)
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      page_path: window.location.pathname || '/',
      referrer: document.referrer || 'Direct Visit'
    })
  }).catch(() => {});

  const copyEmail = document.querySelector('.copy-email');
  const contactEmail = document.querySelector('.contact-mail');
  let copyFeedbackTimer;
  copyEmail.addEventListener('click', async () => {
    clearTimeout(copyFeedbackTimer);
    try {
      await navigator.clipboard.writeText(contactEmail.textContent.trim());
      copyEmail.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(contactEmail);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyEmail.textContent = 'Email selected';
    }
    copyFeedbackTimer = setTimeout(() => { copyEmail.textContent = 'Copy email'; }, 2200);
  });

  /* ---------- Visitor Contact Form Submission ---------- */
  const contactForm = document.getElementById('contact-form');
  const cfStatus = document.getElementById('cf-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      cfStatus.style.color = 'var(--cyan)';
      cfStatus.textContent = 'Sending message...';

      const payload = {
        name: document.getElementById('cf-name').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        subject: document.getElementById('cf-subject').value.trim(),
        message: document.getElementById('cf-message').value.trim(),
        website: document.getElementById('cf-website')?.value || ''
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
        cfStatus.textContent = 'Message sent. I will get back to you shortly.';
        contactForm.reset();
      } catch (err) {
        cfStatus.style.color = '#f87171';
        cfStatus.textContent = `Could not send: ${err.message}`;
      }
    });
  }

})();

