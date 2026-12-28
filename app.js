/**
 * MBU Cloud Computing & Data Science Student Portal - Main Application
 * Vanilla JavaScript SPA with Hash-Based Routing, IndexedDB Persistence & Optional Supabase Sync
 */

(function () {
  'use strict';

  const S = window.PortalStorage;
  const appEl = document.getElementById('app');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalDialog = document.getElementById('modalDialog');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  // Default 5 Cloud Computing Modules
  const DEFAULT_MODULES = [
    {
      id: 'module-1',
      num: 'Module 01',
      grad: 'grad-m1',
      title: 'Cloud Computing Fundamentals & Architecture',
      description: 'NIST cloud model, service models (IaaS, PaaS, SaaS), deployment models, and virtualization basics.'
    },
    {
      id: 'module-2',
      num: 'Module 02',
      grad: 'grad-m2',
      title: 'Virtualization, Containers & Orchestration',
      description: 'Hypervisors, KVM/VMware, Docker containers, images, volumes, and Kubernetes cluster architecture.'
    },
    {
      id: 'module-3',
      num: 'Module 03',
      grad: 'grad-m3',
      title: 'Cloud Storage, Networking & AWS Core Services',
      description: 'EC2, S3, VPC, IAM, Load Balancing, Auto Scaling, and cloud-native object & block storage.'
    },
    {
      id: 'module-4',
      num: 'Module 04',
      grad: 'grad-m4',
      title: 'Serverless Computing & Cloud Application Design',
      description: 'AWS Lambda, API Gateway, event-driven microservices, message queues, and scalable web backends.'
    },
    {
      id: 'module-5',
      num: 'Module 05',
      grad: 'grad-m5',
      title: 'Cloud Security, Monitoring & Governance',
      description: 'Shared responsibility model, encryption, IAM policies, CloudWatch observability, and cost optimization.'
    }
  ];

  const DEFAULT_PROFILE = {
    id: 'student_profile_main',
    name: 'Sriram',
    university: 'Mohan Babu University',
    branch: 'Cloud Computing',
    year: '3rd Year',
    section: '2',
    rollNumber: '24102A030076',
    faculty: 'S. Bosubabu',
    designation: 'Asst. Professor',
    bio: '3rd Year Cloud Computing student at Mohan Babu University exploring AWS, Python/Flask backends, and Machine Learning.',
    github: 'https://gani-kalki.github.io/Sriram-Data-Science/',
    linkedin: '',
    email: '',
    resumeUrl: ''
  };

  const DEFAULT_CAREERS = [
    {
      id: 'career_ml_engineer',
      role: 'Machine Learning Engineer',
      grad: 'grad-m2',
      description: 'A career focused on developing, training, testing and deploying machine learning models and intelligent applications.',
      skills: ['Python', 'Scikit-Learn', 'PyTorch / TensorFlow', 'Flask / FastAPI', 'AWS SageMaker & Docker', 'SQL & Data Pipelines'],
      roadmap: [
        'Master Python, linear algebra, probability, and core data structures.',
        'Build supervised and unsupervised ML models with Scikit-Learn and pandas.',
        'Learn deep learning fundamentals and model evaluation metrics.',
        'Package and deploy models as REST APIs using Flask and Docker on AWS.'
      ],
      info: 'Target role combining software engineering discipline with applied machine learning and cloud deployment.'
    },
    {
      id: 'career_data_analyst',
      role: 'Data Analyst',
      grad: 'grad-m1',
      description: 'A career focused on collecting, processing, analysing and visualising data to generate useful business insights.',
      skills: ['SQL & Relational Databases', 'Python (pandas, NumPy)', 'Data Visualization (Matplotlib / BI)', 'Statistics & Hypothesis Testing', 'Excel & Spreadsheet Modeling', 'Data Cleaning & ETL'],
      roadmap: [
        'Strengthen SQL querying, joins, window functions, and aggregations.',
        'Use Python and pandas for exploratory data analysis and cleaning.',
        'Design clear dashboards and visual reports to communicate findings.',
        'Practice end-to-end case studies turning raw datasets into actionable insights.'
      ],
      info: 'Target role centered on analytical problem-solving, storytelling with data, and decision support.'
    }
  ];

  const SKILLS_DATA = [
    {
      name: 'Java',
      grad: 'grad-m5',
      icon: '☕',
      description: 'Object-oriented programming language powering enterprise backends, cloud microservices, and data structures.',
      url: 'https://www.java.com/'
    },
    {
      name: 'Flask',
      grad: 'grad-m1',
      icon: '🧪',
      description: 'Lightweight Python web framework ideal for building REST APIs, ML model endpoints, and cloud web apps.',
      url: 'https://flask.palletsprojects.com/'
    },
    {
      name: 'AWS',
      grad: 'grad-m2',
      icon: '☁️',
      description: 'Amazon Web Services cloud platform for compute (EC2, Lambda), storage (S3), networking (VPC), and IAM.',
      url: 'https://aws.amazon.com/'
    },
    {
      name: 'Machine Learning',
      grad: 'grad-m3',
      icon: '🧠',
      description: 'Building predictive models, classification/regression pipelines, and intelligent data-driven systems.',
      url: 'https://www.ibm.com/think/topics/machine-learning'
    }
  ];

  // Utility Helpers
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, isError = false) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${isError ? 'error' : ''}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function openModal(title, htmlContent, wide = false) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalDialog.classList.toggle('modal-wide', wide);
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    modalBody.innerHTML = '';
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
  });

  // Seed default records if empty
  async function ensureSeedData() {
    const profile = await S.getRecord(DEFAULT_PROFILE.id);
    if (!profile) {
      await S.putRecord('profile', { id: DEFAULT_PROFILE.id, data: DEFAULT_PROFILE });
    }
    const existingMods = await S.listRecords('modules');
    if (existingMods.length === 0) {
      for (const m of DEFAULT_MODULES) {
        await S.putRecord('modules', { id: m.id, data: m });
      }
    }
    const existingCareers = await S.listRecords('careers');
    if (existingCareers.length === 0) {
      for (const c of DEFAULT_CAREERS) {
        await S.putRecord('careers', { id: c.id, data: c });
      }
    }
  }

  async function getProfile() {
    const rec = await S.getRecord(DEFAULT_PROFILE.id);
    return rec ? { ...DEFAULT_PROFILE, ...rec.data, fileMeta: rec.fileMeta } : DEFAULT_PROFILE;
  }

  async function resolveAssetUrl(fileId, fallbackUrl) {
    if (!fileId) return fallbackUrl;
    const url = await S.getFileBlobUrl(fileId);
    return url || fallbackUrl;
  }

  async function syncNavbarAssets() {
    const profile = await getProfile();
    const photoUrl = await resolveAssetUrl(profile.fileMeta?.fileId, 'assets/student-placeholder.svg');
    const navPhoto = document.getElementById('navProfilePhoto');
    if (navPhoto) navPhoto.src = photoUrl;

    const logoRec = await S.getRecord('mbu_logo_asset');
    const logoUrl = await resolveAssetUrl(logoRec?.fileMeta?.fileId, 'assets/mbu-logo.svg');
    const navLogo = document.getElementById('navMbuLogo');
    if (navLogo) navLogo.src = logoUrl;
  }

  // Open PDF in Integrated Viewer Modal or New Tab
  async function openPdfViewer(fileMeta, title) {
    if (!fileMeta?.fileId) {
      showToast('PDF file not found.', true);
      return;
    }
    const url = await S.getFileBlobUrl(fileMeta.fileId);
    if (!url) {
      showToast('Unable to load PDF from storage.', true);
      return;
    }
    openModal(
      title || fileMeta.name,
      `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
        <span class="badge">${esc(fileMeta.name)} (${formatBytes(fileMeta.size)})</span>
        <div style="display:flex;gap:8px;">
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open in New Tab</a>
          <a href="${url}" download="${esc(fileMeta.name)}" class="btn btn-primary btn-sm">Download PDF</a>
        </div>
      </div>
      <iframe src="${url}" class="pdf-iframe" title="${esc(title || fileMeta.name)}"></iframe>
      `,
      true
    );
  }

  async function downloadStoredFile(fileMeta) {
    if (!fileMeta?.fileId) return;
    const url = await S.getFileBlobUrl(fileMeta.fileId);
    if (!url) {
      showToast('File could not be retrieved.', true);
      return;
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = fileMeta.name || 'document.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // =========================================================================
  // PAGE 1: HOME (Hero + Digital Student ID Card + Search + Learning Overview)
  // =========================================================================
  async function renderHome() {
    const profile = await getProfile();
    const photoUrl = await resolveAssetUrl(profile.fileMeta?.fileId, 'assets/student-placeholder.svg');
    const logoRec = await S.getRecord('mbu_logo_asset');
    const logoUrl = await resolveAssetUrl(logoRec?.fileMeta?.fileId, 'assets/mbu-logo.svg');

    const [modulePdfs, notes, experiments, hackathons, projects] = await Promise.all([
      S.listRecords('modulePdfs'),
      S.listRecords('moduleNotes'),
      S.listRecords('experiments'),
      S.listRecords('hackathons'),
      S.listRecords('projects')
    ]);

    appEl.innerHTML = `
      <section class="page-view">
        <div class="home-hero">
          <div>
            <div class="hero-kicker">Mohan Babu University • Tirupati</div>
            <h1 class="hero-title">
              MBU <span class="gradient-text">Cloud Computing</span> Learning Portal
            </h1>
            <p class="hero-desc">
              Your unified academic workspace for Cloud Computing modules, classroom notes, lab experiments,
              hackathons, technical projects, core skills, and career preparation.
            </p>
            <div class="hero-cta-row">
              <a href="#/cloud-computing" class="btn btn-primary">Explore Cloud Computing</a>
              <a href="#/projects" class="btn btn-secondary">View Projects</a>
            </div>
          </div>

          <!-- Digital University Student ID Card -->
          <aside class="id-card" aria-label="Digital University Student ID Card">
            <div class="id-card-header">
              <div class="id-uni">
                <img src="${logoUrl}" alt="Mohan Babu University Logo" />
                <div>
                  <div class="id-uni-name">${esc(profile.university)}</div>
                  <div class="id-uni-tag">Digital Student ID</div>
                </div>
              </div>
              <span class="badge">Active</span>
            </div>

            <div class="id-card-body">
              <div class="id-photo-wrap">
                <img src="${photoUrl}" alt="${esc(profile.name)} Photograph" class="id-photo" />
                <button id="quickPhotoBtn" class="id-photo-edit" title="Upload or Change Photo" aria-label="Change Student Photo">✎</button>
              </div>
              <div class="id-details">
                <div class="id-student-name">${esc(profile.name)}</div>
                <div class="id-roll">${esc(profile.rollNumber)}</div>
                <div class="id-meta-grid">
                  <div>
                    <span class="id-meta-label">Branch</span>
                    <span class="id-meta-val">${esc(profile.branch)}</span>
                  </div>
                  <div>
                    <span class="id-meta-label">Year / Sec</span>
                    <span class="id-meta-val">${esc(profile.year)} • Sec ${esc(profile.section)}</span>
                  </div>
                  <div>
                    <span class="id-meta-label">Faculty</span>
                    <span class="id-meta-val">${esc(profile.faculty)}</span>
                  </div>
                  <div>
                    <span class="id-meta-label">Designation</span>
                    <span class="id-meta-val">${esc(profile.designation)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="id-card-footer">
              <div style="display:flex;gap:10px;align-items:center;">
                ${profile.github ? `<a href="${esc(profile.github)}" target="_blank" rel="noopener noreferrer" class="badge">GitHub ↗</a>` : ''}
                ${profile.linkedin ? `<a href="${esc(profile.linkedin)}" target="_blank" rel="noopener noreferrer" class="badge">LinkedIn ↗</a>` : ''}
              </div>
              <button id="openProfileModalBtn" class="btn btn-secondary btn-sm">Profile &amp; Resume</button>
            </div>
          </aside>
        </div>

        <!-- Search Bar -->
        <div class="glass-card search-panel">
          <div class="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="search" id="homeSearchInput" placeholder="Search modules, class notes, experiments, hackathons, projects, or skills..." aria-label="Search portal content" />
          </div>
          <div id="homeSearchResults" class="search-results"></div>
        </div>

        <!-- Learning Overview & Statistics -->
        <div class="section-header">
          <div>
            <h2 class="section-title">Learning Overview</h2>
            <p class="section-subtitle">Live snapshot of your academic resources and portfolio</p>
          </div>
        </div>

        <div class="stats-grid">
          <div class="glass-card float-card accent-bar grad-m1 stat-card">
            <span class="badge">Cloud Modules</span>
            <div class="stat-value">${modulePdfs.length} / 5</div>
            <div class="stat-label">Official module PDFs uploaded</div>
          </div>
          <div class="glass-card float-card accent-bar grad-m2 stat-card">
            <span class="badge">Class Notes</span>
            <div class="stat-value">${notes.length}</div>
            <div class="stat-label">Module-wise notes PDFs saved</div>
          </div>
          <div class="glass-card float-card accent-bar grad-m4 stat-card">
            <span class="badge">Experiments</span>
            <div class="stat-value">${experiments.length}</div>
            <div class="stat-label">Cloud lab experiments documented</div>
          </div>
          <div class="glass-card float-card accent-bar grad-m3 stat-card">
            <span class="badge">Portfolio</span>
            <div class="stat-value">${projects.length + hackathons.length}</div>
            <div class="stat-label">${projects.length} projects &amp; ${hackathons.length} hackathons</div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('quickPhotoBtn').addEventListener('click', () => triggerPhotoUpload());
    document.getElementById('openProfileModalBtn').addEventListener('click', openProfileModal);

    const searchInput = document.getElementById('homeSearchInput');
    const resultsEl = document.getElementById('homeSearchResults');
    searchInput.addEventListener('input', async () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        resultsEl.innerHTML = '';
        return;
      }
      const [mods, exps, hacks, projs] = await Promise.all([
        S.listRecords('modules'),
        S.listRecords('experiments'),
        S.listRecords('hackathons'),
        S.listRecords('projects')
      ]);
      const hits = [];
      mods.forEach((m) => {
        if (`${m.data.num} ${m.data.title} ${m.data.description}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Module', title: `${m.data.num}: ${m.data.title}`, route: `#/cloud-computing/module/${m.id}` });
        }
      });
      notes.forEach((n) => {
        if (`${n.data.title} ${n.data.description}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Class Note', title: n.data.title, route: `#/cloud-computing/module/${n.parentId}` });
        }
      });
      exps.forEach((e) => {
        if (`${e.data.number} ${e.data.title} ${e.data.description}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Experiment', title: `Exp ${e.data.number}: ${e.data.title}`, route: `#/cloud-computing/experiment/${e.id}` });
        }
      });
      hacks.forEach((h) => {
        if (`${h.data.name} ${h.data.org} ${h.data.shortDesc}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Hackathon', title: h.data.name, route: '#/hackathon' });
        }
      });
      projs.forEach((p) => {
        if (`${p.data.title} ${p.data.category} ${p.data.tech}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Project', title: p.data.title, route: '#/projects' });
        }
      });
      SKILLS_DATA.forEach((sk) => {
        if (`${sk.name} ${sk.description}`.toLowerCase().includes(q)) {
          hits.push({ type: 'Skill', title: sk.name, route: '#/skills' });
        }
      });

      if (hits.length === 0) {
        resultsEl.innerHTML = `<div style="color:var(--text-secondary);font-size:0.88rem;">No matching items found for "${esc(q)}".</div>`;
        return;
      }
      resultsEl.innerHTML = hits.slice(0, 8).map((h) => `
        <a href="${h.route}" class="search-hit">
          <span class="badge" style="margin-bottom:6px;">${esc(h.type)}</span>
          <div style="font-weight:600;font-size:0.9rem;">${esc(h.title)}</div>
        </a>
      `).join('');
    });
  }

  // =========================================================================
  // PAGE 2: CLOUD COMPUTING (5 Modules + Experiments Section)
  // =========================================================================
  async function renderCloudComputing() {
    const [modules, modulePdfs, allNotes, experiments] = await Promise.all([
      S.listRecords('modules'),
      S.listRecords('modulePdfs'),
      S.listRecords('moduleNotes'),
      S.listRecords('experiments')
    ]);

    const pdfByMod = new Map(modulePdfs.map((p) => [p.parentId, p]));

    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">Cloud Computing</h1>
            <p class="section-subtitle">Select a module for its Official PDF and independent Class Notes, or manage Cloud Experiments below.</p>
          </div>
        </div>

        <div class="grid-3">
          ${modules.map((m) => {
      const hasPdf = pdfByMod.has(m.id);
      const noteCount = allNotes.filter((n) => n.parentId === m.id).length;
      return `
              <a href="#/cloud-computing/module/${m.id}" class="glass-card float-card accent-bar ${esc(m.data.grad || 'grad-m1')} module-card">
                <div>
                  <span class="module-num">${esc(m.data.num)}</span>
                  <h2 class="module-title">${esc(m.data.title)}</h2>
                  <p class="module-desc">${esc(m.data.description)}</p>
                </div>
                <div class="module-footer">
                  <span>${hasPdf ? '✅ Official PDF' : '📄 No PDF yet'}</span>
                  <span>${noteCount} Note${noteCount === 1 ? '' : 's'}</span>
                </div>
              </a>
            `;
    }).join('')}
        </div>

        <div class="section-divider"></div>

        <!-- Experiments Section Inside Cloud Computing -->
        <div class="section-header" id="experimentsSection">
          <div>
            <h2 class="section-title">Cloud Computing Experiments</h2>
            <p class="section-subtitle">Lab experiments, source code, outputs, and sub-experiments</p>
          </div>
          <button id="addExperimentBtn" class="btn btn-primary">+ Add Experiment</button>
        </div>

        ${experiments.length === 0 ? `
          <div class="empty-state">
            <h3>No Experiments Added Yet</h3>
            <p style="margin-bottom:16px;">Document your Cloud Computing lab experiments, procedures, source code, and outputs.</p>
            <button id="emptyAddExpBtn" class="btn btn-primary">+ Add First Experiment</button>
          </div>
        ` : `
          <div class="grid-2">
            ${experiments.map((exp) => `
              <div class="glass-card float-card accent-bar grad-m4 module-card" style="cursor:default;">
                <div>
                  <span class="module-num">Experiment ${esc(exp.data.number)}</span>
                  <h3 class="module-title">${esc(exp.data.title)}</h3>
                  <p class="module-desc">${esc(exp.data.description)}</p>
                  ${exp.data.tools ? `<div class="tag-list" style="margin-top:10px;">${exp.data.tools.split(',').map((t) => `<span class="tag-pill">${esc(t.trim())}</span>`).join('')}</div>` : ''}
                </div>
                <div class="media-actions">
                  <a href="#/cloud-computing/experiment/${exp.id}" class="btn btn-primary btn-sm">Open Details</a>
                  <button class="btn btn-secondary btn-sm edit-exp-btn" data-id="${exp.id}">Edit</button>
                  <button class="btn btn-danger btn-sm del-exp-btn" data-id="${exp.id}">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </section>
    `;

    document.getElementById('addExperimentBtn').addEventListener('click', () => openExperimentModal());
    const emptyAddBtn = document.getElementById('emptyAddExpBtn');
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', () => openExperimentModal());

    appEl.querySelectorAll('.edit-exp-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (rec) openExperimentModal(rec);
      });
    });

    appEl.querySelectorAll('.del-exp-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this experiment and all its sub-experiments?')) return;
        const subs = await S.listRecords('subExperiments', btn.dataset.id);
        for (const sub of subs) await S.deleteRecord(sub.id);
        await S.deleteRecord(btn.dataset.id);
        showToast('Experiment deleted.');
        renderCloudComputing();
      });
    });
  }

  // =========================================================================
  // MODULE DETAIL PAGE (Official PDF + Module-Specific Class Notes)
  // =========================================================================
  async function renderModuleDetail(moduleId) {
    const mod = await S.getRecord(moduleId);
    if (!mod) {
      appEl.innerHTML = `<div class="empty-state"><h3>Module Not Found</h3><a href="#/cloud-computing" class="btn btn-primary" style="margin-top:12px;">Back to Cloud Computing</a></div>`;
      return;
    }

    const [allModulePdfs, notes] = await Promise.all([
      S.listRecords('modulePdfs', moduleId),
      S.listRecords('moduleNotes', moduleId)
    ]);
    const officialPdf = allModulePdfs[0] || null;

    appEl.innerHTML = `
      <section class="page-view">
        <a href="#/cloud-computing" class="breadcrumb">&larr; Back to Cloud Computing</a>

        <div class="glass-card panel accent-bar ${esc(mod.data.grad || 'grad-m1')}">
          <span class="module-num">${esc(mod.data.num)}</span>
          <h1 class="section-title" style="margin-top:4px;">${esc(mod.data.title)}</h1>
          <p class="section-subtitle">${esc(mod.data.description)}</p>
        </div>

        <!-- Official Module PDF -->
        <div class="glass-card panel">
          <div class="section-header" style="margin-bottom:16px;">
            <div>
              <h2 style="font-size:1.2rem;">Official Module PDF</h2>
              <p class="section-subtitle">College syllabus / official unit material for ${esc(mod.data.num)}</p>
            </div>
            <button id="uploadOfficialPdfBtn" class="btn btn-primary btn-sm">
              ${officialPdf ? 'Replace PDF' : '+ Add PDF'}
            </button>
          </div>

          ${!officialPdf ? `
            <div class="pdf-empty">
              <p>No PDF added yet. Upload your module PDF to get started.</p>
            </div>
          ` : `
            <div class="pdf-bar">
              <div>
                <strong>${esc(officialPdf.fileMeta.name)}</strong>
                <div style="font-size:0.8rem;color:var(--text-secondary);">Size: ${formatBytes(officialPdf.fileMeta.size)}</div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button id="openOfficialPdfBtn" class="btn btn-primary btn-sm">Open PDF</button>
                <button id="downloadOfficialPdfBtn" class="btn btn-secondary btn-sm">Download PDF</button>
                <button id="replaceOfficialPdfBtn" class="btn btn-secondary btn-sm">Replace PDF</button>
                <button id="deleteOfficialPdfBtn" class="btn btn-danger btn-sm">Delete PDF</button>
              </div>
            </div>
          `}
        </div>

        <!-- Independent Class Notes for this Module -->
        <div class="glass-card panel">
          <div class="section-header" style="margin-bottom:16px;">
            <div>
              <h2 style="font-size:1.2rem;">Class Notes — ${esc(mod.data.num)}</h2>
              <p class="section-subtitle">Independent classroom notes collection stored exclusively under ${esc(mod.data.num)}</p>
            </div>
            <button id="addNoteBtn" class="btn btn-primary btn-sm">+ Add Notes PDF</button>
          </div>

          ${notes.length === 0 ? `
            <div class="pdf-empty">
              <p>No class notes uploaded for ${esc(mod.data.num)} yet. Add your classroom session PDFs here.</p>
            </div>
          ` : notes.map((note) => `
            <div class="note-item">
              <div style="flex:1;min-width:220px;">
                <div style="font-weight:700;font-size:1rem;">${esc(note.data.title)}</div>
                <div style="font-size:0.85rem;color:var(--text-secondary);margin-top:2px;">${esc(note.data.description || 'No description')}</div>
                <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">${esc(note.fileMeta.name)} • ${formatBytes(note.fileMeta.size)}</div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="btn btn-primary btn-sm view-note-btn" data-id="${note.id}">View</button>
                <button class="btn btn-secondary btn-sm dl-note-btn" data-id="${note.id}">Download</button>
                <button class="btn btn-secondary btn-sm replace-note-btn" data-id="${note.id}">Replace</button>
                <button class="btn btn-danger btn-sm del-note-btn" data-id="${note.id}">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    const triggerOfficialUpload = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/pdf,.pdf';
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        try {
          const fileMeta = await S.saveFile(file, 'pdf');
          if (officialPdf) await S.deleteRecord(officialPdf.id);
          await S.putRecord('modulePdfs', {
            id: `pdf_${moduleId}`,
            parentId: moduleId,
            data: { moduleId, title: `${mod.data.num} Official PDF` },
            fileMeta
          });
          showToast('Official module PDF saved.');
          renderModuleDetail(moduleId);
        } catch (err) {
          showToast(err.message, true);
        }
      };
      input.click();
    };

    document.getElementById('uploadOfficialPdfBtn').addEventListener('click', triggerOfficialUpload);
    if (officialPdf) {
      document.getElementById('openOfficialPdfBtn').addEventListener('click', () => openPdfViewer(officialPdf.fileMeta, `${mod.data.num} - Official PDF`));
      document.getElementById('downloadOfficialPdfBtn').addEventListener('click', () => downloadStoredFile(officialPdf.fileMeta));
      document.getElementById('replaceOfficialPdfBtn').addEventListener('click', triggerOfficialUpload);
      document.getElementById('deleteOfficialPdfBtn').addEventListener('click', async () => {
        if (!confirm('Delete the official PDF for this module?')) return;
        await S.deleteRecord(officialPdf.id);
        showToast('Official PDF deleted.');
        renderModuleDetail(moduleId);
      });
    }

    document.getElementById('addNoteBtn').addEventListener('click', () => openNoteModal(moduleId));

    appEl.querySelectorAll('.view-note-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const note = await S.getRecord(btn.dataset.id);
        if (note) openPdfViewer(note.fileMeta, note.data.title);
      });
    });

    appEl.querySelectorAll('.dl-note-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const note = await S.getRecord(btn.dataset.id);
        if (note) downloadStoredFile(note.fileMeta);
      });
    });

    appEl.querySelectorAll('.replace-note-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const note = await S.getRecord(btn.dataset.id);
        if (note) openNoteModal(moduleId, note);
      });
    });

    appEl.querySelectorAll('.del-note-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this class note PDF?')) return;
        await S.deleteRecord(btn.dataset.id);
        showToast('Class note deleted.');
        renderModuleDetail(moduleId);
      });
    });
  }

  function openNoteModal(moduleId, existingNote = null) {
    openModal(existingNote ? 'Replace / Edit Class Note' : 'Add Class Notes PDF', `
      <form id="noteForm">
        <div class="form-group">
          <label for="noteTitle">Notes Title *</label>
          <input id="noteTitle" class="form-control" required value="${esc(existingNote?.data.title || '')}" placeholder="e.g. Lecture 03 - Docker Networking" />
        </div>
        <div class="form-group">
          <label for="noteDesc">Short Description</label>
          <textarea id="noteDesc" class="form-control" placeholder="Classroom session notes summary...">${esc(existingNote?.data.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label for="noteFile">Upload Notes PDF ${existingNote ? '(optional if keeping existing file)' : '*'}</label>
          <input id="noteFile" type="file" accept="application/pdf,.pdf" class="form-control" ${existingNote ? '' : 'required'} />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
          <button type="button" class="btn btn-secondary" id="cancelNoteBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Notes</button>
        </div>
      </form>
    `);

    document.getElementById('cancelNoteBtn').addEventListener('click', closeModal);
    document.getElementById('noteForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('noteTitle').value.trim();
      const description = document.getElementById('noteDesc').value.trim();
      const file = document.getElementById('noteFile').files[0];

      try {
        let fileMeta = existingNote?.fileMeta || null;
        if (file) {
          fileMeta = await S.saveFile(file, 'pdf');
          if (existingNote?.fileMeta?.fileId) await S.deleteFile(existingNote.fileMeta.fileId);
        }
        await S.putRecord('moduleNotes', {
          id: existingNote?.id || S.uid('note'),
          parentId: moduleId,
          data: { title, description, moduleId },
          fileMeta,
          createdAt: existingNote?.createdAt
        });
        closeModal();
        showToast('Class notes saved.');
        renderModuleDetail(moduleId);
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  // =========================================================================
  // EXPERIMENT DETAIL PAGE & MODALS (with Sub-Experiments)
  // =========================================================================
  function openExperimentModal(existing = null) {
    const d = existing?.data || {};
    openModal(existing ? 'Edit Experiment' : 'Add Experiment', `
      <form id="experimentForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="expNumber">Experiment Number *</label>
            <input id="expNumber" class="form-control" required value="${esc(d.number || '')}" placeholder="e.g. 01" />
          </div>
          <div class="form-group">
            <label for="expTools">Tools Used</label>
            <input id="expTools" class="form-control" value="${esc(d.tools || '')}" placeholder="e.g. AWS EC2, Docker, Ubuntu" />
          </div>
          <div class="form-group full">
            <label for="expTitle">Experiment Title *</label>
            <input id="expTitle" class="form-control" required value="${esc(d.title || '')}" placeholder="e.g. Launching and Configuring an AWS EC2 Instance" />
          </div>
          <div class="form-group full">
            <label for="expDesc">Experiment Description</label>
            <textarea id="expDesc" class="form-control">${esc(d.description || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="expAim">Aim</label>
            <textarea id="expAim" class="form-control">${esc(d.aim || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="expProc">Procedure</label>
            <textarea id="expProc" class="form-control">${esc(d.procedure || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="expCode">Source Code</label>
            <textarea id="expCode" class="form-control mono">${esc(d.sourceCode || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="expOutput">Output</label>
            <textarea id="expOutput" class="form-control mono">${esc(d.output || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="expYoutube">YouTube Video Link (optional)</label>
            <input id="expYoutube" type="url" class="form-control" value="${esc(d.youtubeUrl || '')}" placeholder="https://www.youtube.com/watch?v=..." />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
          <button type="button" class="btn btn-secondary" id="cancelExpBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Experiment</button>
        </div>
      </form>
    `, true);

    document.getElementById('cancelExpBtn').addEventListener('click', closeModal);
    document.getElementById('experimentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        number: document.getElementById('expNumber').value.trim(),
        tools: document.getElementById('expTools').value.trim(),
        title: document.getElementById('expTitle').value.trim(),
        description: document.getElementById('expDesc').value.trim(),
        aim: document.getElementById('expAim').value.trim(),
        procedure: document.getElementById('expProc').value.trim(),
        sourceCode: document.getElementById('expCode').value,
        output: document.getElementById('expOutput').value,
        youtubeUrl: document.getElementById('expYoutube').value.trim()
      };
      const saved = await S.putRecord('experiments', {
        id: existing?.id || S.uid('exp'),
        data: payload,
        createdAt: existing?.createdAt
      });
      closeModal();
      showToast('Experiment saved.');
      if (window.location.hash.includes('/experiment/')) {
        renderExperimentDetail(saved.id);
      } else {
        renderCloudComputing();
      }
    });
  }

  async function renderExperimentDetail(expId) {
    const exp = await S.getRecord(expId);
    if (!exp) {
      appEl.innerHTML = `<div class="empty-state"><h3>Experiment Not Found</h3><a href="#/cloud-computing" class="btn btn-primary" style="margin-top:12px;">Back to Cloud Computing</a></div>`;
      return;
    }
    const subs = await S.listRecords('subExperiments', expId);
    const d = exp.data;

    appEl.innerHTML = `
      <section class="page-view">
        <a href="#/cloud-computing" class="breadcrumb">&larr; Back to Cloud Computing</a>

        <div class="glass-card panel accent-bar grad-m4">
          <div class="section-header" style="margin-bottom:12px;">
            <div>
              <span class="module-num">Experiment ${esc(d.number)}</span>
              <h1 class="section-title">${esc(d.title)}</h1>
            </div>
            <div style="display:flex;gap:8px;">
              <button id="editThisExpBtn" class="btn btn-secondary btn-sm">Edit Experiment</button>
              <button id="addSubExpBtn" class="btn btn-primary btn-sm">+ Add Sub-Experiment</button>
            </div>
          </div>
          ${d.description ? `<p class="section-subtitle">${esc(d.description)}</p>` : ''}
          ${d.tools ? `<div class="tag-list" style="margin-top:12px;">${d.tools.split(',').map((t) => `<span class="tag-pill">${esc(t.trim())}</span>`).join('')}</div>` : ''}
          ${d.youtubeUrl ? `<div style="margin-top:14px;"><a href="${esc(d.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">▶ Watch YouTube Reference</a></div>` : ''}
        </div>

        <div class="grid-2" style="margin-bottom:24px;">
          <div class="glass-card panel" style="margin-bottom:0;">
            <h3 style="margin-bottom:8px;">Aim</h3>
            <p style="color:var(--text-secondary);white-space:pre-wrap;">${esc(d.aim || 'Not specified')}</p>
          </div>
          <div class="glass-card panel" style="margin-bottom:0;">
            <h3 style="margin-bottom:8px;">Procedure</h3>
            <p style="color:var(--text-secondary);white-space:pre-wrap;">${esc(d.procedure || 'Not specified')}</p>
          </div>
        </div>

        ${d.sourceCode ? `
          <div class="glass-card panel">
            <h3 style="margin-bottom:10px;">Source Code</h3>
            <pre class="code-block">${esc(d.sourceCode)}</pre>
          </div>
        ` : ''}

        ${d.output ? `
          <div class="glass-card panel">
            <h3 style="margin-bottom:10px;">Output</h3>
            <pre class="code-block">${esc(d.output)}</pre>
          </div>
        ` : ''}

        <div class="section-header" style="margin-top:32px;">
          <div>
            <h2 class="section-title">Sub-Experiments</h2>
            <p class="section-subtitle">Related sub-tasks and variations under Experiment ${esc(d.number)}</p>
          </div>
        </div>

        ${subs.length === 0 ? `
          <div class="empty-state">
            <p>No sub-experiments added yet. Click "+ Add Sub-Experiment" above to add one.</p>
          </div>
        ` : subs.map((sub, idx) => `
          <div class="glass-card panel">
            <div class="section-header" style="margin-bottom:10px;">
              <div>
                <span class="badge">Sub-Experiment ${idx + 1}</span>
                <h3 style="margin-top:6px;">${esc(sub.data.title)}</h3>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-secondary btn-sm edit-sub-btn" data-id="${sub.id}">Edit</button>
                <button class="btn btn-danger btn-sm del-sub-btn" data-id="${sub.id}">Delete</button>
              </div>
            </div>
            ${sub.data.aim ? `<p style="color:var(--text-secondary);margin-bottom:10px;"><strong>Aim:</strong> ${esc(sub.data.aim)}</p>` : ''}
            ${sub.data.procedure ? `<p style="color:var(--text-secondary);margin-bottom:10px;white-space:pre-wrap;"><strong>Procedure:</strong> ${esc(sub.data.procedure)}</p>` : ''}
            ${sub.data.sourceCode ? `<pre class="code-block" style="margin-bottom:10px;">${esc(sub.data.sourceCode)}</pre>` : ''}
            ${sub.data.output ? `<pre class="code-block">${esc(sub.data.output)}</pre>` : ''}
          </div>
        `).join('')}
      </section>
    `;

    document.getElementById('editThisExpBtn').addEventListener('click', () => openExperimentModal(exp));
    document.getElementById('addSubExpBtn').addEventListener('click', () => openSubExperimentModal(expId));

    appEl.querySelectorAll('.edit-sub-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sub = await S.getRecord(btn.dataset.id);
        if (sub) openSubExperimentModal(expId, sub);
      });
    });

    appEl.querySelectorAll('.del-sub-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this sub-experiment?')) return;
        await S.deleteRecord(btn.dataset.id);
        showToast('Sub-experiment deleted.');
        renderExperimentDetail(expId);
      });
    });
  }

  function openSubExperimentModal(expId, existing = null) {
    const d = existing?.data || {};
    openModal(existing ? 'Edit Sub-Experiment' : 'Add Sub-Experiment', `
      <form id="subExpForm">
        <div class="form-group">
          <label for="subTitle">Sub-Experiment Title *</label>
          <input id="subTitle" class="form-control" required value="${esc(d.title || '')}" />
        </div>
        <div class="form-group">
          <label for="subAim">Aim</label>
          <textarea id="subAim" class="form-control">${esc(d.aim || '')}</textarea>
        </div>
        <div class="form-group">
          <label for="subProc">Procedure</label>
          <textarea id="subProc" class="form-control">${esc(d.procedure || '')}</textarea>
        </div>
        <div class="form-group">
          <label for="subCode">Source Code</label>
          <textarea id="subCode" class="form-control mono">${esc(d.sourceCode || '')}</textarea>
        </div>
        <div class="form-group">
          <label for="subOutput">Output</label>
          <textarea id="subOutput" class="form-control mono">${esc(d.output || '')}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
          <button type="button" class="btn btn-secondary" id="cancelSubBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Sub-Experiment</button>
        </div>
      </form>
    `);

    document.getElementById('cancelSubBtn').addEventListener('click', closeModal);
    document.getElementById('subExpForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await S.putRecord('subExperiments', {
        id: existing?.id || S.uid('subexp'),
        parentId: expId,
        data: {
          title: document.getElementById('subTitle').value.trim(),
          aim: document.getElementById('subAim').value.trim(),
          procedure: document.getElementById('subProc').value.trim(),
          sourceCode: document.getElementById('subCode').value,
          output: document.getElementById('subOutput').value
        },
        createdAt: existing?.createdAt
      });
      closeModal();
      showToast('Sub-experiment saved.');
      renderExperimentDetail(expId);
    });
  }

  // =========================================================================
  // PAGE 3: SUBJECTS
  // =========================================================================
  function renderSubjects() {
    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">Subjects</h1>
            <p class="section-subtitle">Core academic tracks in Cloud Computing and Data Science</p>
          </div>
        </div>

        <div class="grid-2">
          <a href="#/cloud-computing" class="glass-card float-card accent-bar grad-m1 subject-card">
            <div class="subject-icon">☁️</div>
            <div>
              <span class="module-num">Subject 01</span>
              <h2 class="module-title" style="font-size:1.5rem;">Cloud Computing</h2>
              <p class="module-desc">
                Access all five Cloud Computing modules, official syllabus PDFs, classroom notes, and lab experiments.
              </p>
            </div>
            <div class="module-footer">
              <span>Open Cloud Computing Portal</span>
              <span>&rarr;</span>
            </div>
          </a>

          <a href="https://gani-kalki.github.io/Sriram-Data-Science/" target="_blank" rel="noopener noreferrer" class="glass-card float-card accent-bar grad-m3 subject-card">
            <div class="subject-icon" style="background:var(--grad-m3);">📊</div>
            <div>
              <span class="module-num">Subject 02</span>
              <h2 class="module-title" style="font-size:1.5rem;">Data Science</h2>
              <p class="module-desc">
                Explore Sriram's Data Science Learning Portal repository, notebooks, analytics workflows, and datasets.
              </p>
            </div>
            <div class="module-footer">
              <span>Opens external website in new tab</span>
              <span>↗</span>
            </div>
          </a>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // PAGE 4: HACKATHONS
  // =========================================================================
  async function renderHackathons() {
    const hackathons = await S.listRecords('hackathons');
    const cardsHtml = await Promise.all(hackathons.map(async (h) => {
      const imgUrl = await resolveAssetUrl(h.fileMeta?.fileId, '');
      const d = h.data;
      return `
        <article class="glass-card float-card accent-bar grad-m3 media-card">
          ${imgUrl ? `<img src="${imgUrl}" alt="${esc(d.name)}" class="media-thumb" />` : `<div class="media-thumb" style="display:grid;place-items:center;color:var(--text-muted);">No Image</div>`}
          <div class="media-body">
            <span class="badge">${esc(d.org)}</span>
            <h2 style="font-size:1.2rem;">${esc(d.name)}</h2>
            <div style="font-size:0.82rem;color:var(--text-secondary);">📅 ${esc(d.date)} • 📍 ${esc(d.location)}</div>
            <p style="font-size:0.88rem;color:var(--text-secondary);">${esc(d.shortDesc)}</p>
            <div class="media-actions">
              <button class="btn btn-primary btn-sm view-hack-btn" data-id="${h.id}">View Details</button>
              <button class="btn btn-secondary btn-sm edit-hack-btn" data-id="${h.id}">Edit</button>
              <button class="btn btn-danger btn-sm del-hack-btn" data-id="${h.id}">Delete</button>
            </div>
          </div>
        </article>
      `;
    }));

    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">HACKATHONS</h1>
            <p class="section-subtitle">Track competitions, team builds, and event milestones</p>
          </div>
          <button id="addHackathonBtn" class="btn btn-primary">+ ADD HACKATHON</button>
        </div>

        ${hackathons.length === 0 ? `
          <div class="empty-state">
            <h3>No Hackathons Added Yet</h3>
            <p style="margin-bottom:16px;">Showcase the hackathons you have participated in or plan to join.</p>
            <button id="emptyHackBtn" class="btn btn-primary">+ ADD HACKATHON</button>
          </div>
        ` : `<div class="grid-auto">${cardsHtml.join('')}</div>`}
      </section>
    `;

    document.getElementById('addHackathonBtn').addEventListener('click', () => openHackathonModal());
    const emptyBtn = document.getElementById('emptyHackBtn');
    if (emptyBtn) emptyBtn.addEventListener('click', () => openHackathonModal());

    appEl.querySelectorAll('.view-hack-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (!rec) return;
        const imgUrl = await resolveAssetUrl(rec.fileMeta?.fileId, '');
        const d = rec.data;
        openModal(d.name, `
          ${imgUrl ? `<img src="${imgUrl}" alt="${esc(d.name)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:14px;margin-bottom:16px;" />` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <span class="badge">${esc(d.org)}</span>
            <span class="badge">📅 ${esc(d.date)}</span>
            <span class="badge">📍 ${esc(d.location)}</span>
          </div>
          <p style="font-weight:600;margin-bottom:10px;">${esc(d.shortDesc)}</p>
          <p style="color:var(--text-secondary);white-space:pre-wrap;margin-bottom:16px;">${esc(d.detailedSummary)}</p>
          ${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Event / Registration Link ↗</a>` : ''}
        `);
      });
    });

    appEl.querySelectorAll('.edit-hack-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (rec) openHackathonModal(rec);
      });
    });

    appEl.querySelectorAll('.del-hack-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this hackathon entry?')) return;
        await S.deleteRecord(btn.dataset.id);
        showToast('Hackathon deleted.');
        renderHackathons();
      });
    });
  }

  function openHackathonModal(existing = null) {
    const d = existing?.data || {};
    openModal(existing ? 'Edit Hackathon' : 'Add Hackathon', `
      <form id="hackathonForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="hackName">Hackathon Name *</label>
            <input id="hackName" class="form-control" required value="${esc(d.name || '')}" />
          </div>
          <div class="form-group">
            <label for="hackOrg">Organising Company / Organisation *</label>
            <input id="hackOrg" class="form-control" required value="${esc(d.org || '')}" />
          </div>
          <div class="form-group">
            <label for="hackDate">Date *</label>
            <input id="hackDate" type="date" class="form-control" required value="${esc(d.date || '')}" />
          </div>
          <div class="form-group">
            <label for="hackLoc">Location *</label>
            <input id="hackLoc" class="form-control" required value="${esc(d.location || '')}" placeholder="e.g. Tirupati / Online" />
          </div>
          <div class="form-group full">
            <label for="hackShort">Short Description *</label>
            <input id="hackShort" class="form-control" required value="${esc(d.shortDesc || '')}" />
          </div>
          <div class="form-group full">
            <label for="hackDetail">Detailed Summary</label>
            <textarea id="hackDetail" class="form-control">${esc(d.detailedSummary || '')}</textarea>
          </div>
          <div class="form-group">
            <label for="hackImg">Hackathon Image Upload</label>
            <input id="hackImg" type="file" accept="image/*" class="form-control" />
          </div>
          <div class="form-group">
            <label for="hackLink">Registration / Event Link (optional)</label>
            <input id="hackLink" type="url" class="form-control" value="${esc(d.link || '')}" placeholder="https://..." />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
          <button type="button" class="btn btn-secondary" id="cancelHackBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">SAVE HACKATHON</button>
        </div>
      </form>
    `);

    document.getElementById('cancelHackBtn').addEventListener('click', closeModal);
    document.getElementById('hackathonForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('hackImg').files[0];
      try {
        let fileMeta = existing?.fileMeta || null;
        if (file) {
          fileMeta = await S.saveFile(file, 'image');
          if (existing?.fileMeta?.fileId) await S.deleteFile(existing.fileMeta.fileId);
        }
        await S.putRecord('hackathons', {
          id: existing?.id || S.uid('hack'),
          data: {
            name: document.getElementById('hackName').value.trim(),
            org: document.getElementById('hackOrg').value.trim(),
            date: document.getElementById('hackDate').value,
            location: document.getElementById('hackLoc').value.trim(),
            shortDesc: document.getElementById('hackShort').value.trim(),
            detailedSummary: document.getElementById('hackDetail').value.trim(),
            link: document.getElementById('hackLink').value.trim()
          },
          fileMeta,
          createdAt: existing?.createdAt
        });
        closeModal();
        showToast('Hackathon saved.');
        renderHackathons();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  // =========================================================================
  // PAGE 5: PROJECTS
  // =========================================================================
  async function renderProjects() {
    const projects = await S.listRecords('projects');
    const cardsHtml = await Promise.all(projects.map(async (p) => {
      const imgUrl = await resolveAssetUrl(p.fileMeta?.fileId, '');
      const d = p.data;
      return `
        <article class="glass-card float-card accent-bar grad-m2 media-card">
          ${imgUrl ? `<img src="${imgUrl}" alt="${esc(d.title)}" class="media-thumb" />` : `<div class="media-thumb" style="display:grid;place-items:center;color:var(--text-muted);">No Project Image</div>`}
          <div class="media-body">
            <span class="badge">${esc(d.category || 'Project')}</span>
            <h2 style="font-size:1.2rem;">${esc(d.title)}</h2>
            <p style="font-size:0.88rem;color:var(--text-secondary);">${esc(d.shortDesc)}</p>
            ${d.tech ? `<div class="tag-list">${d.tech.split(',').map((t) => `<span class="tag-pill">${esc(t.trim())}</span>`).join('')}</div>` : ''}
            <div class="media-actions">
              <button class="btn btn-primary btn-sm view-proj-btn" data-id="${p.id}">View Details</button>
              ${d.github ? `<a href="${esc(d.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">GitHub ↗</a>` : ''}
              ${d.liveUrl ? `<a href="${esc(d.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Live Demo ↗</a>` : ''}
              <button class="btn btn-secondary btn-sm edit-proj-btn" data-id="${p.id}">Edit</button>
              <button class="btn btn-danger btn-sm del-proj-btn" data-id="${p.id}">Delete</button>
            </div>
          </div>
        </article>
      `;
    }));

    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">MY PROJECTS</h1>
            <p class="section-subtitle">Cloud Computing, Machine Learning, and Full-Stack builds</p>
          </div>
          <button id="addProjectBtn" class="btn btn-primary">+ ADD PROJECT</button>
        </div>

        ${projects.length === 0 ? `
          <div class="empty-state">
            <h3>No Projects Added Yet</h3>
            <p style="margin-bottom:16px;">Build your portfolio by adding your Cloud, Flask, Java, or ML projects.</p>
            <button id="emptyProjBtn" class="btn btn-primary">+ ADD PROJECT</button>
          </div>
        ` : `<div class="grid-auto">${cardsHtml.join('')}</div>`}
      </section>
    `;

    document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal());
    const emptyBtn = document.getElementById('emptyProjBtn');
    if (emptyBtn) emptyBtn.addEventListener('click', () => openProjectModal());

    appEl.querySelectorAll('.view-proj-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (!rec) return;
        const imgUrl = await resolveAssetUrl(rec.fileMeta?.fileId, '');
        const d = rec.data;
        openModal(d.title, `
          ${imgUrl ? `<img src="${imgUrl}" alt="${esc(d.title)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:14px;margin-bottom:16px;" />` : ''}
          <span class="badge" style="margin-bottom:10px;">${esc(d.category)}</span>
          <p style="font-weight:600;margin-bottom:10px;">${esc(d.shortDesc)}</p>
          <p style="color:var(--text-secondary);white-space:pre-wrap;margin-bottom:14px;">${esc(d.detailedDesc)}</p>
          ${d.tech ? `<div class="tag-list" style="margin-bottom:16px;">${d.tech.split(',').map((t) => `<span class="tag-pill">${esc(t.trim())}</span>`).join('')}</div>` : ''}
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${d.github ? `<a href="${esc(d.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">GitHub Repository ↗</a>` : ''}
            ${d.liveUrl ? `<a href="${esc(d.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Live Demo ↗</a>` : ''}
          </div>
        `);
      });
    });

    appEl.querySelectorAll('.edit-proj-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (rec) openProjectModal(rec);
      });
    });

    appEl.querySelectorAll('.del-proj-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this project?')) return;
        await S.deleteRecord(btn.dataset.id);
        showToast('Project deleted.');
        renderProjects();
      });
    });
  }

  function openProjectModal(existing = null) {
    const d = existing?.data || {};
    openModal(existing ? 'Edit Project' : 'Add Project', `
      <form id="projectForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="projTitle">Project Title *</label>
            <input id="projTitle" class="form-control" required value="${esc(d.title || '')}" />
          </div>
          <div class="form-group">
            <label for="projCat">Project Category *</label>
            <input id="projCat" class="form-control" required value="${esc(d.category || '')}" placeholder="e.g. Cloud / AWS / ML" />
          </div>
          <div class="form-group full">
            <label for="projShort">Short Description *</label>
            <input id="projShort" class="form-control" required value="${esc(d.shortDesc || '')}" />
          </div>
          <div class="form-group full">
            <label for="projDetail">Detailed Project Description</label>
            <textarea id="projDetail" class="form-control">${esc(d.detailedDesc || '')}</textarea>
          </div>
          <div class="form-group full">
            <label for="projTech">Technologies Used (comma-separated)</label>
            <input id="projTech" class="form-control" value="${esc(d.tech || '')}" placeholder="e.g. Python, Flask, AWS S3, Docker" />
          </div>
          <div class="form-group full">
            <label for="projImg">Project Image Upload</label>
            <input id="projImg" type="file" accept="image/*" class="form-control" />
          </div>
          <div class="form-group">
            <label for="projGithub">GitHub Repository Link (optional)</label>
            <input id="projGithub" type="url" class="form-control" value="${esc(d.github || '')}" placeholder="https://github.com/..." />
          </div>
          <div class="form-group">
            <label for="projLive">Live Project Link (optional)</label>
            <input id="projLive" type="url" class="form-control" value="${esc(d.liveUrl || '')}" placeholder="https://..." />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
          <button type="button" class="btn btn-secondary" id="cancelProjBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">SAVE PROJECT</button>
        </div>
      </form>
    `);

    document.getElementById('cancelProjBtn').addEventListener('click', closeModal);
    document.getElementById('projectForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('projImg').files[0];
      try {
        let fileMeta = existing?.fileMeta || null;
        if (file) {
          fileMeta = await S.saveFile(file, 'image');
          if (existing?.fileMeta?.fileId) await S.deleteFile(existing.fileMeta.fileId);
        }
        await S.putRecord('projects', {
          id: existing?.id || S.uid('proj'),
          data: {
            title: document.getElementById('projTitle').value.trim(),
            category: document.getElementById('projCat').value.trim(),
            shortDesc: document.getElementById('projShort').value.trim(),
            detailedDesc: document.getElementById('projDetail').value.trim(),
            tech: document.getElementById('projTech').value.trim(),
            github: document.getElementById('projGithub').value.trim(),
            liveUrl: document.getElementById('projLive').value.trim()
          },
          fileMeta,
          createdAt: existing?.createdAt
        });
        closeModal();
        showToast('Project saved.');
        renderProjects();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  // =========================================================================
  // PAGE 6: SKILLS
  // =========================================================================
  function renderSkills() {
    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">Technical Skills</h1>
            <p class="section-subtitle">Core technologies and official learning resources</p>
          </div>
        </div>

        <div class="grid-2">
          ${SKILLS_DATA.map((sk) => `
            <div class="glass-card float-card accent-bar ${sk.grad} skill-card">
              <div class="subject-icon" style="background:var(--card-grad);">${sk.icon}</div>
              <div>
                <h2 style="font-size:1.35rem;margin-bottom:6px;">${esc(sk.name)}</h2>
                <p style="color:var(--text-secondary);font-size:0.92rem;">${esc(sk.description)}</p>
              </div>
              <div style="margin-top:auto;padding-top:10px;">
                <a href="${esc(sk.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Learn More ↗</a>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  // =========================================================================
  // PAGE 7: CAREER
  // =========================================================================
  async function renderCareer() {
    const careers = await S.listRecords('careers');

    appEl.innerHTML = `
      <section class="page-view">
        <div class="section-header">
          <div>
            <h1 class="section-title">Career Opportunities</h1>
            <p class="section-subtitle">Target career roles, required skills, and personalized learning roadmaps</p>
          </div>
        </div>

        <div class="grid-2">
          ${careers.map((c, idx) => {
      const d = c.data;
      return `
              <section class="glass-card float-card accent-bar ${esc(d.grad || 'grad-m2')} career-card">
                <div class="section-header" style="margin-bottom:4px;">
                  <div>
                    <span class="module-num">Career Opportunity 0${idx + 1}</span>
                    <h2 style="font-size:1.45rem;margin-top:4px;">${esc(d.role)}</h2>
                  </div>
                  <button class="btn btn-secondary btn-sm edit-career-btn" data-id="${c.id}">Edit</button>
                </div>

                <p style="color:var(--text-secondary);font-size:0.94rem;">${esc(d.description)}</p>

                <div>
                  <h3 style="font-size:0.95rem;margin-bottom:8px;">Required Skills</h3>
                  <div class="tag-list">
                    ${(d.skills || []).map((sk) => `<span class="tag-pill">${esc(sk)}</span>`).join('')}
                  </div>
                </div>

                <div>
                  <h3 style="font-size:0.95rem;margin-bottom:8px;">Learning Roadmap</h3>
                  <ul class="roadmap-list">
                    ${(d.roadmap || []).map((step) => `<li>${esc(step)}</li>`).join('')}
                  </ul>
                </div>

                <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--border-glass);font-size:0.86rem;color:var(--text-secondary);">
                  <strong>Career Information:</strong> ${esc(d.info)}
                </div>
              </section>
            `;
    }).join('')}
        </div>
      </section>
    `;

    appEl.querySelectorAll('.edit-career-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = await S.getRecord(btn.dataset.id);
        if (!rec) return;
        const d = rec.data;
        openModal(`Edit ${d.role}`, `
          <form id="careerForm">
            <div class="form-group">
              <label for="carRole">Job Role *</label>
              <input id="carRole" class="form-control" required value="${esc(d.role)}" />
            </div>
            <div class="form-group">
              <label for="carDesc">Short Description *</label>
              <textarea id="carDesc" class="form-control" required>${esc(d.description)}</textarea>
            </div>
            <div class="form-group">
              <label for="carSkills">Required Skills (comma-separated)</label>
              <input id="carSkills" class="form-control" value="${esc((d.skills || []).join(', '))}" />
            </div>
            <div class="form-group">
              <label for="carRoadmap">Learning Roadmap (one step per line)</label>
              <textarea id="carRoadmap" class="form-control">${esc((d.roadmap || []).join('\n'))}</textarea>
            </div>
            <div class="form-group">
              <label for="carInfo">Career Information</label>
              <textarea id="carInfo" class="form-control">${esc(d.info || '')}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
              <button type="button" class="btn btn-secondary" id="cancelCareerBtn">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Changes</button>
            </div>
          </form>
        `);
        document.getElementById('cancelCareerBtn').addEventListener('click', closeModal);
        document.getElementById('careerForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          await S.putRecord('careers', {
            id: rec.id,
            data: {
              ...d,
              role: document.getElementById('carRole').value.trim(),
              description: document.getElementById('carDesc').value.trim(),
              skills: document.getElementById('carSkills').value.split(',').map((s) => s.trim()).filter(Boolean),
              roadmap: document.getElementById('carRoadmap').value.split('\n').map((s) => s.trim()).filter(Boolean),
              info: document.getElementById('carInfo').value.trim()
            },
            createdAt: rec.createdAt
          });
          closeModal();
          showToast('Career information updated.');
          renderCareer();
        });
      });
    });
  }

  // =========================================================================
  // STUDENT PROFILE, PHOTO UPLOAD, MBU LOGO & STORAGE SETTINGS MODALS
  // =========================================================================
  function triggerPhotoUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const profile = await getProfile();
        const fileMeta = await S.saveFile(file, 'image');
        if (profile.fileMeta?.fileId) await S.deleteFile(profile.fileMeta.fileId);
        await S.putRecord('profile', { id: DEFAULT_PROFILE.id, data: profile, fileMeta });
        await syncNavbarAssets();
        showToast('Student photograph updated.');
        handleRoute();
      } catch (err) {
        showToast(err.message, true);
      }
    };
    input.click();
  }

  async function openProfileModal() {
    const profile = await getProfile();
    const photoUrl = await resolveAssetUrl(profile.fileMeta?.fileId, 'assets/student-placeholder.svg');
    openModal('Student Profile & Resume', `
      <div style="display:flex;gap:18px;align-items:center;margin-bottom:20px;flex-wrap:wrap;">
        <img src="${photoUrl}" alt="${esc(profile.name)}" style="width:88px;height:100px;object-fit:cover;border-radius:14px;border:2px solid var(--accent-teal);" />
        <div style="flex:1;min-width:200px;">
          <h3 style="font-size:1.25rem;">${esc(profile.name)}</h3>
          <div style="color:var(--accent-teal-bright);font-size:0.86rem;">${esc(profile.university)} • ${esc(profile.branch)}</div>
          <div style="color:var(--text-secondary);font-size:0.82rem;margin-top:2px;">Roll No: ${esc(profile.rollNumber)} • ${esc(profile.year)} (Sec ${esc(profile.section)})</div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <button type="button" id="modalUploadPhotoBtn" class="btn btn-secondary btn-sm">Change Student Photo</button>
            <button type="button" id="modalUploadLogoBtn" class="btn btn-secondary btn-sm">Change MBU Logo</button>
          </div>
        </div>
      </div>

      <form id="profileForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="profName">Name</label>
            <input id="profName" class="form-control" value="${esc(profile.name)}" />
          </div>
          <div class="form-group">
            <label for="profBranch">Branch</label>
            <input id="profBranch" class="form-control" value="${esc(profile.branch)}" />
          </div>
          <div class="form-group">
            <label for="profGithub">GitHub URL</label>
            <input id="profGithub" type="url" class="form-control" value="${esc(profile.github || '')}" />
          </div>
          <div class="form-group">
            <label for="profLinkedin">LinkedIn URL</label>
            <input id="profLinkedin" type="url" class="form-control" value="${esc(profile.linkedin || '')}" />
          </div>
          <div class="form-group full">
            <label for="profResume">Resume Link (Google Drive / PDF URL)</label>
            <input id="profResume" type="url" class="form-control" value="${esc(profile.resumeUrl || '')}" placeholder="https://..." />
          </div>
          <div class="form-group full">
            <label for="profBio">Bio</label>
            <textarea id="profBio" class="form-control">${esc(profile.bio || '')}</textarea>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap;">
          ${profile.resumeUrl ? `<a href="${esc(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Resume ↗</a>` : '<span></span>'}
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn btn-secondary" id="closeProfBtn">Close</button>
            <button type="submit" class="btn btn-primary">Save Profile</button>
          </div>
        </div>
      </form>
    `);

    document.getElementById('modalUploadPhotoBtn').addEventListener('click', triggerPhotoUpload);
    document.getElementById('modalUploadLogoBtn').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        try {
          const prev = await S.getRecord('mbu_logo_asset');
          const fileMeta = await S.saveFile(file, 'image');
          if (prev?.fileMeta?.fileId) await S.deleteFile(prev.fileMeta.fileId);
          await S.putRecord('assets', { id: 'mbu_logo_asset', data: { name: 'MBU Logo' }, fileMeta });
          await syncNavbarAssets();
          showToast('MBU Logo updated.');
          handleRoute();
        } catch (err) {
          showToast(err.message, true);
        }
      };
      input.click();
    });

    document.getElementById('closeProfBtn').addEventListener('click', closeModal);
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const current = await getProfile();
      await S.putRecord('profile', {
        id: DEFAULT_PROFILE.id,
        data: {
          ...current,
          name: document.getElementById('profName').value.trim() || current.name,
          branch: document.getElementById('profBranch').value.trim() || current.branch,
          github: document.getElementById('profGithub').value.trim(),
          linkedin: document.getElementById('profLinkedin').value.trim(),
          resumeUrl: document.getElementById('profResume').value.trim(),
          bio: document.getElementById('profBio').value.trim()
        },
        fileMeta: current.fileMeta || null
      });
      closeModal();
      showToast('Profile updated.');
      handleRoute();
    });
  }

  function openStorageSettingsModal() {
    const cfg = S.getSupabaseConfig() || { url: '', anonKey: '', bucket: 'mbu-portal-files' };
    openModal('Persistent Storage & Supabase Backend', `
      <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:16px;">
        By default, uploaded PDFs and images are stored locally in <strong>IndexedDB</strong> (persists across refreshes with much higher capacity than LocalStorage).
        For production cloud sync across devices, enter your <strong>Supabase</strong> project credentials below.
      </p>
      <form id="supabaseForm">
        <div class="form-group">
          <label for="sbUrl">Supabase Project URL</label>
          <input id="sbUrl" type="url" class="form-control" value="${esc(cfg.url)}" placeholder="https://your-project.supabase.co" />
        </div>
        <div class="form-group">
          <label for="sbKey">Supabase Anon Public Key</label>
          <input id="sbKey" class="form-control" value="${esc(cfg.anonKey)}" placeholder="eyJhbGci..." />
        </div>
        <div class="form-group">
          <label for="sbBucket">Storage Bucket Name</label>
          <input id="sbBucket" class="form-control" value="${esc(cfg.bucket || 'mbu-portal-files')}" />
        </div>
        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap;">
          <button type="button" id="clearSbBtn" class="btn btn-danger btn-sm">Use Local IndexedDB Only</button>
          <div style="display:flex;gap:10px;">
            <button type="button" id="cancelSbBtn" class="btn btn-secondary">Close</button>
            <button type="submit" class="btn btn-primary">Save Backend Config</button>
          </div>
        </div>
      </form>
    `);

    document.getElementById('cancelSbBtn').addEventListener('click', closeModal);
    document.getElementById('clearSbBtn').addEventListener('click', () => {
      S.saveSupabaseConfig(null);
      closeModal();
      showToast('Switched to local IndexedDB storage.');
    });
    document.getElementById('supabaseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      S.saveSupabaseConfig({
        url: document.getElementById('sbUrl').value.trim(),
        anonKey: document.getElementById('sbKey').value.trim(),
        bucket: document.getElementById('sbBucket').value.trim() || 'mbu-portal-files'
      });
      closeModal();
      showToast('Supabase configuration saved.');
    });
  }

  // =========================================================================
  // HASH-BASED ROUTER & INITIALIZATION
  // =========================================================================
  function updateActiveNav(routeKey) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.route === routeKey);
    });
  }

  async function handleRoute() {
    const hash = window.location.hash || '#/home';
    const path = hash.replace(/^#\/?/, '');
    const parts = path.split('/').filter(Boolean);
    const root = parts[0] || 'home';

    // Close mobile menu on navigation
    document.getElementById('navLinks').classList.remove('open');

    if (root === 'home') {
      updateActiveNav('home');
      await renderHome();
    } else if (root === 'cloud-computing') {
      updateActiveNav('cloud-computing');
      if (parts[1] === 'module' && parts[2]) {
        await renderModuleDetail(parts[2]);
      } else if (parts[1] === 'experiment' && parts[2]) {
        await renderExperimentDetail(parts[2]);
      } else {
        await renderCloudComputing();
      }
    } else if (root === 'subjects') {
      updateActiveNav('subjects');
      renderSubjects();
    } else if (root === 'hackathon') {
      updateActiveNav('hackathon');
      await renderHackathons();
    } else if (root === 'projects') {
      updateActiveNav('projects');
      await renderProjects();
    } else if (root === 'skills') {
      updateActiveNav('skills');
      renderSkills();
    } else if (root === 'career') {
      updateActiveNav('career');
      await renderCareer();
    } else {
      window.location.hash = '#/home';
    }
  }

  async function init() {
    S.setTheme(S.getTheme());

    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = S.getTheme() === 'dark' ? 'light' : 'dark';
      S.setTheme(next);
    });

    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      const nav = document.getElementById('navLinks');
      const expanded = nav.classList.toggle('open');
      document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', String(expanded));
    });

    document.getElementById('navProfileBtn').addEventListener('click', openProfileModal);
    document.getElementById('storageSettingsBtn').addEventListener('click', openStorageSettingsModal);

    await ensureSeedData();
    await syncNavbarAssets();

    window.addEventListener('hashchange', handleRoute);
    await handleRoute();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
