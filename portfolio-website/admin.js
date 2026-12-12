/* ============================================================
   Yash Agrawal — Admin Panel Controller Script
   Auth Management · API Integration · Dynamic Forms & CRUD
   ============================================================ */

(() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  // State Management
  let authToken = localStorage.getItem('portfolio_token') || '';
  let portfolioData = null;

  // DOM Elements
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');
  const adminUserDisplay = document.getElementById('admin-user-display');
  const toastContainer = document.getElementById('toast-container');

  // Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initApp();
  });

  async function initApp() {
    setupTabNavigation();
    setupEventListeners();

    if (authToken) {
      const isValid = await verifyToken();
      if (isValid) {
        showDashboard();
      } else {
        showLogin();
      }
    } else {
      showLogin();
    }
  }

  /* ---------- Toast Notifications ---------- */
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-ico">${icon(type === 'success' ? 'check' : 'alert')}</span>
      <span>${esc(message)}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  /* ---------- Authentication Handlers ---------- */
  async function verifyToken() {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Token invalid');
      const data = await res.json();
      if (adminUserDisplay) adminUserDisplay.textContent = `Admin (${data.user.username})`;
      return true;
    } catch (err) {
      localStorage.removeItem('portfolio_token');
      authToken = '';
      return false;
    }
  }

  function showLogin() {
    loginView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
  }

  function showDashboard() {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    loadDashboardData();
  }

  // Handle Login Form Submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      authToken = data.token;
      localStorage.setItem('portfolio_token', authToken);
      if (adminUserDisplay) adminUserDisplay.textContent = `Admin (${data.username})`;
      showToast('Logged in successfully!');
      showDashboard();
    } catch (err) {
      loginError.textContent = err.message;
    }
  });

  // Handle Logout
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('portfolio_token');
    authToken = '';
    showToast('Logged out of Admin Panel');
    showLogin();
  });

  /* ---------- Tab Navigation ---------- */
  function setupTabNavigation() {
    const menuButtons = document.querySelectorAll('.menu-item');
    menuButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        switchTab(tabId);
      });
    });
  }

  window.switchTab = function(tabId) {
    document.querySelectorAll('.menu-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    const targetBtn = document.querySelector(`.menu-item[data-tab="${tabId}"]`);
    const targetPane = document.getElementById(tabId);

    if (targetBtn) targetBtn.classList.add('active');
    if (targetPane) targetPane.classList.add('active');
  };

  /* ---------- Load All Dashboard Data ---------- */
  async function loadDashboardData() {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) throw new Error('Portfolio content unavailable');
      portfolioData = await res.json();

      renderOverviewStats();
      populateProfileForm();
      renderProjectsList();
      renderExpList();
      renderSkillsList();
      renderCertsList();
      populateResumeForm();
      loadMessagesInbox();
      loadAnalyticsData();
    } catch (err) {
      showToast('Failed to load portfolio content from database', 'error');
    }
  }

  /* ---------- Tab 1: Overview ---------- */
  function renderOverviewStats() {
    if (!portfolioData) return;
    document.getElementById('stat-projects-count').textContent = portfolioData.projects.length || 0;
    document.getElementById('stat-exp-count').textContent = portfolioData.experience.length || 0;
    document.getElementById('stat-certs-count').textContent = portfolioData.certs.length || 0;
  }

  /* ---------- Tab 2: Profile & Hero ---------- */
  function populateProfileForm() {
    if (!portfolioData || !portfolioData.profile) return;
    const p = portfolioData.profile;

    document.getElementById('prof-name').value = p.name || '';
    document.getElementById('prof-role').value = p.role || '';
    document.getElementById('prof-rotator').value = Array.isArray(p.rotator) ? p.rotator.join(', ') : (p.rotator || '');
    document.getElementById('prof-hero-desc').value = p.hero_desc || '';
    document.getElementById('prof-location').value = p.location || '';
    document.getElementById('prof-email').value = p.email || '';
    document.getElementById('prof-phone').value = p.phone || '';
    document.getElementById('prof-github').value = p.github || '';
    document.getElementById('prof-linkedin').value = p.linkedin || '';
    document.getElementById('prof-about-lede').value = p.about_lede || '';
    document.getElementById('prof-about-body').value = p.about_body || '';
  }

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('prof-name').value.trim(),
      role: document.getElementById('prof-role').value.trim(),
      rotator: document.getElementById('prof-rotator').value.split(',').map(s => s.trim()).filter(Boolean),
      hero_desc: document.getElementById('prof-hero-desc').value.trim(),
      location: document.getElementById('prof-location').value.trim(),
      email: document.getElementById('prof-email').value.trim(),
      phone: document.getElementById('prof-phone').value.trim(),
      github: document.getElementById('prof-github').value.trim(),
      linkedin: document.getElementById('prof-linkedin').value.trim(),
      about_lede: document.getElementById('prof-about-lede').value.trim(),
      about_body: document.getElementById('prof-about-body').value.trim()
    };

    try {
      const res = await fetch('/api/content/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update profile');
      showToast('Profile and Hero updated successfully!');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 3: Projects CRUD ---------- */
  function renderProjectsList() {
    const container = document.getElementById('admin-projects-list');
    container.innerHTML = '';

    if (!portfolioData.projects || portfolioData.projects.length === 0) {
      container.innerHTML = '<p class="mono text-dim">No projects found in database.</p>';
      return;
    }

    portfolioData.projects.forEach(proj => {
      const card = document.createElement('div');
      card.className = 'admin-card';
      const tagsHtml = (proj.tags || []).map(t => `<span>${t}</span>`).join('');

      card.innerHTML = `
        <div class="admin-card-main">
          <div class="admin-card-title">
            <span class="admin-ico">${icon(proj.glyph) || icon('layout')}</span>
            <span>${esc(proj.title)}</span>
            ${proj.is_feature ? '<span class="badge" style="background:var(--mint)">Feature</span>' : ''}
          </div>
          <div class="admin-card-subtitle mono">${esc(proj.year_org || '')}</div>
          <div class="admin-card-desc">${esc(proj.description)}</div>
          <div class="admin-card-tags">${tagsHtml}</div>
        </div>
        <div class="admin-card-actions">
          <button class="btn-icon" onclick="editProject(${proj.id})">${icon('edit')}<span>Edit</span></button>
          <button class="btn-icon del" onclick="deleteProject(${proj.id})">${icon('trash')}<span>Delete</span></button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  window.openProjectModal = function(id = null) {
    const modal = document.getElementById('project-modal');
    const form = document.getElementById('project-form');
    form.reset();
    document.getElementById('proj-id').value = '';

    if (id) {
      document.getElementById('project-modal-title').textContent = 'Edit Project';
      const proj = portfolioData.projects.find(p => p.id === id);
      if (proj) {
        document.getElementById('proj-id').value = proj.id;
        document.getElementById('proj-title').value = proj.title || '';
        document.getElementById('proj-year-org').value = proj.year_org || '';
        document.getElementById('proj-desc').value = proj.description || '';
        document.getElementById('proj-tags').value = (proj.tags || []).join(', ');
        document.getElementById('proj-arch-nodes').value = (proj.arch_nodes || []).join(', ');
        document.getElementById('proj-link-url').value = proj.link_url || '';
        document.getElementById('proj-link-label').value = proj.link_label || 'github ↗';
        document.getElementById('proj-gradient').value = proj.card_gradient || 'linear-gradient(135deg, #8df5ed, #54d8f4)';
        document.getElementById('proj-glyph').value = ICONS[proj.glyph] ? proj.glyph : 'layout';
        document.getElementById('proj-glyph').dispatchEvent(new Event('change'));
        document.getElementById('proj-is-feature').checked = !!proj.is_feature;
        document.getElementById('proj-sort').value = proj.sort_order || 0;
      }
    } else {
      document.getElementById('project-modal-title').textContent = 'Add New Project';
      document.getElementById('proj-glyph').value = 'layout';
      document.getElementById('proj-glyph').dispatchEvent(new Event('change'));
    }

    modal.classList.remove('hidden');
  };

  window.closeProjectModal = function() {
    document.getElementById('project-modal').classList.add('hidden');
  };

  window.editProject = function(id) {
    openProjectModal(id);
  };

  window.deleteProject = async function(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete project');
      showToast('Project deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('proj-id').value;
    const payload = {
      title: document.getElementById('proj-title').value.trim(),
      year_org: document.getElementById('proj-year-org').value.trim(),
      description: document.getElementById('proj-desc').value.trim(),
      tags: document.getElementById('proj-tags').value.split(',').map(s => s.trim()).filter(Boolean),
      arch_nodes: document.getElementById('proj-arch-nodes').value.split(',').map(s => s.trim()).filter(Boolean),
      link_url: document.getElementById('proj-link-url').value.trim(),
      link_label: document.getElementById('proj-link-label').value.trim(),
      card_gradient: document.getElementById('proj-gradient').value.trim(),
      glyph: document.getElementById('proj-glyph').value.trim(),
      is_feature: document.getElementById('proj-is-feature').checked,
      sort_order: parseInt(document.getElementById('proj-sort').value) || 0
    };

    try {
      const url = id ? `/api/projects/${id}` : '/api/projects';
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save project');
      showToast(id ? 'Project updated!' : 'Project created!');
      closeProjectModal();
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 4: Experience & Education CRUD ---------- */
  function renderExpList() {
    const container = document.getElementById('admin-exp-list');
    container.innerHTML = '';

    if (!portfolioData.experience || portfolioData.experience.length === 0) {
      container.innerHTML = '<p class="mono text-dim">No experience entries found.</p>';
      return;
    }

    portfolioData.experience.forEach(exp => {
      const card = document.createElement('div');
      card.className = 'admin-card';
      const bulletsHtml = (exp.bullets || []).map(b => `<li>${b}</li>`).join('');

      card.innerHTML = `
        <div class="admin-card-main">
          <div class="admin-card-title">
            <span>${exp.title}</span>
            <span class="mono text-dim" style="font-size:0.9rem">${exp.org}</span>
            <span class="badge" style="background:${exp.type === 'work' ? 'var(--cyan)' : 'var(--mint)'}">${exp.type}</span>
          </div>
          <div class="admin-card-subtitle mono">${exp.period}</div>
          <ul style="margin:8px 0; padding-left:18px; color:#cbd5e1; font-size:0.9rem">${bulletsHtml}</ul>
        </div>
        <div class="admin-card-actions">
          <button class="btn-icon" onclick="editExp(${exp.id})">${icon('edit')}<span>Edit</span></button>
          <button class="btn-icon del" onclick="deleteExp(${exp.id})">${icon('trash')}<span>Delete</span></button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  window.openExpModal = function(id = null) {
    const modal = document.getElementById('exp-modal');
    document.getElementById('exp-form').reset();
    document.getElementById('exp-id').value = '';

    if (id) {
      document.getElementById('exp-modal-title').textContent = 'Edit Entry';
      const exp = portfolioData.experience.find(e => e.id === id);
      if (exp) {
        document.getElementById('exp-id').value = exp.id;
        document.getElementById('exp-title').value = exp.title || '';
        document.getElementById('exp-org').value = exp.org || '';
        document.getElementById('exp-period').value = exp.period || '';
        document.getElementById('exp-type').value = exp.type || 'work';
        document.getElementById('exp-bullets').value = (exp.bullets || []).join('\n');
        document.getElementById('exp-sort').value = exp.sort_order || 0;
      }
    } else {
      document.getElementById('exp-modal-title').textContent = 'Add Experience Entry';
    }

    modal.classList.remove('hidden');
  };

  window.closeExpModal = function() {
    document.getElementById('exp-modal').classList.add('hidden');
  };

  window.editExp = function(id) { openExpModal(id); };

  window.deleteExp = async function(id) {
    if (!confirm('Delete this timeline item?')) return;
    try {
      const res = await fetch(`/api/experience/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete item');
      showToast('Experience entry deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('exp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('exp-id').value;
    const bulletsArr = document.getElementById('exp-bullets').value
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload = {
      title: document.getElementById('exp-title').value.trim(),
      org: document.getElementById('exp-org').value.trim(),
      period: document.getElementById('exp-period').value.trim(),
      type: document.getElementById('exp-type').value,
      bullets: bulletsArr,
      sort_order: parseInt(document.getElementById('exp-sort').value) || 0
    };

    try {
      const url = id ? `/api/experience/${id}` : '/api/experience';
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save experience entry');
      showToast(id ? 'Entry updated!' : 'Entry added!');
      closeExpModal();
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 5: Skills CRUD ---------- */
  function renderSkillsList() {
    const container = document.getElementById('admin-skills-list');
    container.innerHTML = '';

    if (!portfolioData.skills || portfolioData.skills.length === 0) {
      container.innerHTML = '<p class="mono text-dim">No skill groups found.</p>';
      return;
    }

    portfolioData.skills.forEach(sk => {
      const card = document.createElement('div');
      card.className = 'admin-card';
      const chipsHtml = (sk.skills || []).map(s => `<span>${s}</span>`).join('');

      card.innerHTML = `
        <div class="admin-card-main">
          <div class="admin-card-title">
            <span class="admin-ico">${icon(sk.icon) || icon('server')}</span>
            <span>${esc(sk.category)}</span>
          </div>
          <div class="admin-card-tags">${chipsHtml}</div>
        </div>
        <div class="admin-card-actions">
          <button class="btn-icon" onclick="editSkill(${sk.id})">${icon('edit')}<span>Edit</span></button>
          <button class="btn-icon del" onclick="deleteSkill(${sk.id})">${icon('trash')}<span>Delete</span></button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  window.openSkillModal = function(id = null) {
    const modal = document.getElementById('skill-modal');
    document.getElementById('skill-form').reset();
    document.getElementById('skill-id').value = '';

    if (id) {
      document.getElementById('skill-modal-title').textContent = 'Edit Skill Group';
      const sk = portfolioData.skills.find(s => s.id === id);
      if (sk) {
        document.getElementById('skill-id').value = sk.id;
        document.getElementById('skill-category').value = sk.category || '';
        document.getElementById('skill-icon').value = ICONS[sk.icon] ? sk.icon : 'server';
        document.getElementById('skill-icon').dispatchEvent(new Event('change'));
        document.getElementById('skill-items').value = (sk.skills || []).join(', ');
        document.getElementById('skill-is-wide').checked = !!sk.is_wide;
        document.getElementById('skill-sort').value = sk.sort_order || 0;
      }
    } else {
      document.getElementById('skill-modal-title').textContent = 'Add Skill Group';
      document.getElementById('skill-icon').value = 'server';
      document.getElementById('skill-icon').dispatchEvent(new Event('change'));
    }

    modal.classList.remove('hidden');
  };

  window.closeSkillModal = function() {
    document.getElementById('skill-modal').classList.add('hidden');
  };

  window.editSkill = function(id) { openSkillModal(id); };

  window.deleteSkill = async function(id) {
    if (!confirm('Delete this skill group?')) return;
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete skill group');
      showToast('Skill group deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('skill-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('skill-id').value;
    const skillsArr = document.getElementById('skill-items').value.split(',').map(s => s.trim()).filter(Boolean);

    const payload = {
      category: document.getElementById('skill-category').value.trim(),
      icon: document.getElementById('skill-icon').value.trim(),
      skills: skillsArr,
      is_wide: document.getElementById('skill-is-wide').checked,
      sort_order: parseInt(document.getElementById('skill-sort').value) || 0
    };

    try {
      const url = id ? `/api/skills/${id}` : '/api/skills';
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save skill group');
      showToast(id ? 'Skill group updated!' : 'Skill group created!');
      closeSkillModal();
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 6: Certifications CRUD ---------- */
  function renderCertsList() {
    const container = document.getElementById('admin-certs-list');
    container.innerHTML = '';

    if (!portfolioData.certs || portfolioData.certs.length === 0) {
      container.innerHTML = '<p class="mono text-dim">No certifications found.</p>';
      return;
    }

    portfolioData.certs.forEach(cert => {
      const card = document.createElement('div');
      card.className = 'admin-card';

      card.innerHTML = `
        <div class="admin-card-main">
          <div class="admin-card-title">
            <span>${esc(cert.title)}</span>
            <span class="badge" style="background:rgba(101, 227, 241, 0.2); color:var(--mint)">${esc(cert.period_badge || 'Verify')}</span>
          </div>
          ${cert.verify_url ? `<a href="${esc(cert.verify_url)}" target="_blank" rel="noopener noreferrer" class="mono" style="color:var(--cyan); font-size:0.85rem">${esc(cert.verify_url)}</a>` : ''}
        </div>
        <div class="admin-card-actions">
          <button class="btn-icon" onclick="editCert(${cert.id})">${icon('edit')}<span>Edit</span></button>
          <button class="btn-icon del" onclick="deleteCert(${cert.id})">${icon('trash')}<span>Delete</span></button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  window.openCertModal = function(id = null) {
    const modal = document.getElementById('cert-modal');
    document.getElementById('cert-form').reset();
    document.getElementById('cert-id').value = '';

    if (id) {
      document.getElementById('cert-modal-title').textContent = 'Edit Certification';
      const cert = portfolioData.certs.find(c => c.id === id);
      if (cert) {
        document.getElementById('cert-id').value = cert.id;
        document.getElementById('cert-title').value = cert.title || '';
        document.getElementById('cert-badge').value = cert.period_badge || 'Verify ↗';
        document.getElementById('cert-url').value = cert.verify_url || '';
        document.getElementById('cert-sort').value = cert.sort_order || 0;
      }
    } else {
      document.getElementById('cert-modal-title').textContent = 'Add Certification';
    }

    modal.classList.remove('hidden');
  };

  window.closeCertModal = function() {
    document.getElementById('cert-modal').classList.add('hidden');
  };

  window.editCert = function(id) { openCertModal(id); };

  window.deleteCert = async function(id) {
    if (!confirm('Delete this certification?')) return;
    try {
      const res = await fetch(`/api/certs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) throw new Error('Failed to delete cert');
      showToast('Certification deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('cert-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('cert-id').value;
    const payload = {
      title: document.getElementById('cert-title').value.trim(),
      period_badge: document.getElementById('cert-badge').value.trim(),
      verify_url: document.getElementById('cert-url').value.trim(),
      sort_order: parseInt(document.getElementById('cert-sort').value) || 0
    };

    try {
      const url = id ? `/api/certs/${id}` : '/api/certs';
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save certification');
      showToast(id ? 'Certification updated!' : 'Certification added!');
      closeCertModal();
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 7: Resume & PDF Manager ---------- */
  function populateResumeForm() {
    if (!portfolioData || !portfolioData.resume) return;
    const r = portfolioData.resume;
    document.getElementById('resume-summary').value = r.summary || '';
    const displaySpan = document.querySelector('#current-pdf-display span');
    if (displaySpan) displaySpan.textContent = r.pdf_url || 'Yash_Agrawal_Resume.pdf';
  }

  // Upload PDF file
  document.getElementById('resume-upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('resume-file-input');
    if (!fileInput.files || fileInput.files.length === 0) {
      showToast('Please select a PDF file', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume_file', fileInput.files[0]);

    try {
      const res = await fetch('/api/resume/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      showToast('PDF Resume uploaded and linked!');
      fileInput.value = '';
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Save Resume text
  document.getElementById('resume-text-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const summary = document.getElementById('resume-summary').value.trim();
    try {
      const res = await fetch('/api/resume', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ summary })
      });
      if (!res.ok) throw new Error('Failed to update resume');
      showToast('Resume summary saved!');
      loadDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 8: Messages Inbox ---------- */
  async function loadMessagesInbox() {
    try {
      const res = await fetch('/api/messages', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) return;
      const messages = await res.json();

      const container = document.getElementById('admin-messages-list');
      container.innerHTML = '';

      const unreadCount = messages.filter(m => !m.is_read).length;
      document.getElementById('stat-msgs-count').textContent = messages.length || 0;

      const badge = document.getElementById('unread-count-badge');
      if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }

      if (messages.length === 0) {
        container.innerHTML = '<p class="mono text-dim">No visitor messages received yet.</p>';
        return;
      }

      messages.forEach(msg => {
        const card = document.createElement('div');
        card.className = `admin-card msg-card ${!msg.is_read ? 'unread' : ''}`;
        const dateStr = new Date(msg.created_at).toLocaleString();

        card.innerHTML = `
          <div class="admin-card-main">
            <div class="admin-card-title">
              <span>${esc(msg.name || 'Anonymous')}</span>
              <span class="mono text-dim" style="font-size:0.85rem">${esc(msg.email)}</span>
            </div>
            <div class="admin-card-subtitle mono">${esc(msg.subject)} · <span style="color:#64748b">${esc(dateStr)}</span></div>
            <div class="admin-card-desc" style="white-space:pre-wrap; background:rgba(0,0,0,0.2); padding:12px; border-radius:8px">${esc(msg.message)}</div>
          </div>
          <div class="admin-card-actions">
            <button class="btn-icon" onclick="toggleMessageRead(${msg.id}, ${!msg.is_read})">
              ${msg.is_read ? icon('mail') + '<span>Mark Unread</span>' : icon('check') + '<span>Mark Read</span>'}
            </button>
            <button class="btn-icon del" onclick="deleteMessage(${msg.id})">${icon('trash')}<span>Delete</span></button>
          </div>
        `;
        container.appendChild(card);
      });
    } catch (err) {
      console.error('Error loading inbox:', err);
    }
  }

  window.toggleMessageRead = async function(id, isRead) {
    try {
      await fetch(`/api/messages/${id}/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ is_read: isRead })
      });
      loadMessagesInbox();
    } catch (err) {
      showToast('Failed to update message', 'error');
    }
  };

  window.deleteMessage = async function(id) {
    if (!confirm('Delete message?')) return;
    try {
      await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      showToast('Message deleted');
      loadMessagesInbox();
    } catch (err) {
      showToast('Failed to delete message', 'error');
    }
  };

  /* ---------- Tab 9: Password Change ---------- */
  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('pass-current').value;
    const newPassword = document.getElementById('pass-new').value;
    const confirmPassword = document.getElementById('pass-confirm').value;

    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password change failed');
      showToast('Password updated successfully!');
      document.getElementById('password-form').reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  /* ---------- Tab 10: Visitor Analytics ---------- */
  async function loadAnalyticsData() {
    try {
      const res = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (!res.ok) return;
      const data = await res.json();

      const visitsCountEl = document.getElementById('stat-visits-count');
      const uniqueCountEl = document.getElementById('stat-unique-count');
      if (visitsCountEl) visitsCountEl.textContent = data.totalVisits || 0;
      if (uniqueCountEl) uniqueCountEl.textContent = data.uniqueVisitors || 0;

      const container = document.getElementById('admin-analytics-list');
      if (!container) return;
      container.innerHTML = '';

      if (!data.recentVisits || data.recentVisits.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="mono text-dim" style="padding:16px;">No public visitor activity recorded yet.</td></tr>';
        return;
      }

      data.recentVisits.forEach(v => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
        const dateStr = new Date(v.created_at).toLocaleString('en-IN');
        
        tr.innerHTML = `
          <td style="padding:12px;" class="mono"><span class="badge" style="background:rgba(56, 189, 248, 0.15); color:var(--cyan)">${esc(v.ip_address)}</span></td>
          <td style="padding:12px; color:#cbd5e1; max-width:250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${esc(v.user_agent)}">${esc(v.user_agent)}</td>
          <td style="padding:12px;" class="mono">${esc(v.page_path)}</td>
          <td style="padding:12px; color:#94a3b8;" class="mono">${esc(v.referrer || 'Direct')}</td>
          <td style="padding:12px; color:#64748b;" class="mono">${esc(dateStr)}</td>
        `;
        container.appendChild(tr);
      });
    } catch (err) {
      console.error('Error loading analytics data:', err);
    }
  }

  /* ---------- Password Visibility Toggle ---------- */
  window.togglePasswordVisibility = function(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
      input.type = 'text';
      btn.innerHTML = icon('eyeOff');
      btn.setAttribute('aria-label', 'Hide password');
      btn.classList.add('active');
    } else {
      input.type = 'password';
      btn.innerHTML = icon('eye');
      btn.setAttribute('aria-label', 'Show password');
      btn.classList.remove('active');
    }
  };

  function setupEventListeners() {
    ['proj-glyph', 'skill-icon'].forEach((id) => {
      const sel = document.getElementById(id);
      const prev = document.getElementById(id + '-preview');
      if (!sel || !prev) return;
      const draw = () => { prev.innerHTML = icon(sel.value); };
      sel.addEventListener('change', draw);
      draw();
    });

    // Backdrop click close modals
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.add('hidden');
        }
      });
    });
  }

})();
