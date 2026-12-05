/**
 * Azad Lal - Portfolio Interactive Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  // Update copyright year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Navbar scroll background change & progress indicator
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${scrollPercent}%`;
    }

    if (navbar) {
      if (scrollTop > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    updateActiveNavLink();
  });

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
      const isOpen = mobileDrawer.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close mobile drawer when clicking any link inside
    const mobileLinks = mobileDrawer.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
      });
    });
  }

  // Active navigation link tracking based on scroll position
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveNavLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Project Filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active filter button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Copy Email to Clipboard
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = document.getElementById('email-text');

  if (copyBtn && emailText) {
    copyBtn.addEventListener('click', () => {
      const email = emailText.textContent.trim();
      navigator.clipboard.writeText(email).then(() => {
        showToast('Email address copied to clipboard!');
      }).catch(() => {
        showToast(`Email: ${email}`);
      });
    });
  }

  // Toast notification helper
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  let toastTimeout;

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // In-Page Resume / CV Viewer Modal
  const cvModal = document.getElementById('cv-modal');
  const cvModalBody = document.getElementById('cv-modal-body');
  const cvPages = document.getElementById('cv-pages');
  const cvIframe = document.getElementById('cv-iframe');
  const cvBackdrop = document.getElementById('cv-modal-backdrop');
  const closeCvBtn = document.getElementById('close-cv-modal');
  const cvTriggers = document.querySelectorAll('[data-open-cv]');
  const cvFileUrl = 'assets/cv.pdf';
  const cvIframeUrl = 'assets/cv.pdf#toolbar=0&navpanes=0&view=FitH';
  let cvRendered = false;
  let cvLoading = false;

  function showIframeFallback() {
    if (cvPages) cvPages.hidden = true;
    if (cvIframe) {
      cvIframe.hidden = false;
      if (!cvIframe.getAttribute('src')) {
        cvIframe.setAttribute('src', cvIframeUrl);
      }
    }
  }

  async function renderCvPages() {
    if (cvRendered || cvLoading) return;
    if (window.location.protocol === 'file:' || !window.pdfjsLib) {
      showIframeFallback();
      cvRendered = true;
      return;
    }

    cvLoading = true;
    if (cvPages) {
      cvPages.hidden = false;
      cvPages.innerHTML = '<p class="cv-status-msg">Loading resume...</p>';
    }
    if (cvIframe) cvIframe.hidden = true;

    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.js';
      const loadingTask = window.pdfjsLib.getDocument({
        url: cvFileUrl,
        disableWorker: !!window.pdfjsWorker,
      });
      const pdf = await loadingTask.promise;
      if (!cvPages) return;
      cvPages.innerHTML = '';

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const containerWidth = Math.min(820, Math.max((cvModalBody ? cvModalBody.clientWidth : window.innerWidth) - 32, 280));

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
        const page = await pdf.getPage(pageNum);
        const baseViewport = page.getViewport({ scale: 1 });
        const renderScale = (containerWidth / baseViewport.width) * dpr * 1.4;
        const viewport = page.getViewport({ scale: renderScale });

        const canvas = document.createElement('canvas');
        canvas.className = 'cv-page-canvas';
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        cvPages.appendChild(canvas);
      }
      cvRendered = true;
    } catch (err) {
      showIframeFallback();
    } finally {
      cvLoading = false;
    }
  }

  function openCvModal() {
    if (!cvModal) return;
    cvModal.hidden = false;
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    if (cvModalBody) cvModalBody.scrollTop = 0;
    renderCvPages();
    if (closeCvBtn) closeCvBtn.focus();
  }

  function closeCvModal() {
    if (!cvModal) return;
    cvModal.hidden = true;
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
  }

  cvTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openCvModal();
    });
  });

  if (closeCvBtn) {
    closeCvBtn.addEventListener('click', closeCvModal);
  }

  if (cvBackdrop) {
    cvBackdrop.addEventListener('click', closeCvModal);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cvModal && !cvModal.hidden) {
      closeCvModal();
    }
  });

  if (window.location.hash === '#cv') {
    openCvModal();
  }
});

