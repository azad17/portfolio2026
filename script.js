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

  // Bind missing-GIF placeholder fallback on standalone projects page (workflows-grid)
  const workflowsGrid = document.getElementById('workflows-grid');
  if (workflowsGrid) {
    workflowsGrid.querySelectorAll('.project-gif-img').forEach((img) => {
      const media = img.closest('.project-gif-media');
      if (!media) return;
      const markMissing = () => media.classList.add('is-missing');
      const markLoaded = () => media.classList.remove('is-missing');
      img.addEventListener('error', markMissing);
      img.addEventListener('load', markLoaded);
      if (img.complete) {
        if (img.naturalWidth > 0) markLoaded();
        else markMissing();
      }
    });
  }

  // Manual Circular Spotlight Carousel for Projects (only center card plays GIF)
  const projectsCarousel = document.getElementById('projects-carousel');
  const projectsStage = document.getElementById('projects-stage');
  const projectsPrevBtn = document.getElementById('projects-prev');
  const projectsNextBtn = document.getElementById('projects-next');
  const projectsCounter = document.getElementById('projects-counter');
  const projectsDotsWrap = document.getElementById('projects-dots');

  if (projectsStage) {
    const cards = Array.from(projectsStage.querySelectorAll('.project-gif-card'));
    const total = cards.length;
    let activeIndex = 0;

    // Build dot indicators
    const dots = [];
    if (projectsDotsWrap) {
      cards.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'projects-dot';
        dot.setAttribute('aria-label', `Show project ${idx + 1}`);
        dot.addEventListener('click', () => goToSlide(idx));
        projectsDotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    // Capture frame 1 onto canvas for paused side cards + missing GIF fallback
    cards.forEach((card) => {
      const media = card.querySelector('.project-gif-media');
      const img = card.querySelector('.project-gif-img');
      const canvas = card.querySelector('.project-gif-still');
      if (!media || !img || !canvas) return;

      const captureStillFrame = () => {
        media.classList.remove('is-missing');
        if (!img.naturalWidth || !img.naturalHeight) return;
        try {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.classList.remove('no-frame');
          }
        } catch (err) {
          canvas.classList.add('no-frame');
        }
      };

      const markMissing = () => {
        media.classList.add('is-missing');
        canvas.classList.add('no-frame');
      };

      img.addEventListener('load', captureStillFrame);
      img.addEventListener('error', markMissing);
      if (img.complete) {
        if (img.naturalWidth > 0) {
          captureStillFrame();
        } else {
          markMissing();
        }
      }
    });

    function renderSlides() {
      cards.forEach((card, idx) => {
        card.classList.remove('is-active', 'is-prev', 'is-next', 'is-prev-2', 'is-next-2', 'is-hidden');
        const diff = (idx - activeIndex + total) % total;

        if (diff === 0) {
          card.classList.add('is-active');
          card.setAttribute('aria-hidden', 'false');
        } else if (diff === 1) {
          card.classList.add('is-next');
          card.setAttribute('aria-hidden', 'true');
        } else if (diff === total - 1) {
          card.classList.add('is-prev');
          card.setAttribute('aria-hidden', 'true');
        } else if (diff === 2) {
          card.classList.add('is-next-2');
          card.setAttribute('aria-hidden', 'true');
        } else if (diff === total - 2) {
          card.classList.add('is-prev-2');
          card.setAttribute('aria-hidden', 'true');
        } else {
          card.classList.add('is-hidden');
          card.setAttribute('aria-hidden', 'true');
        }
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === activeIndex);
      });

      if (projectsCounter) {
        projectsCounter.textContent = `${activeIndex + 1} / ${total}`;
      }
    }

    function goToSlide(nextIndex) {
      activeIndex = ((nextIndex % total) + total) % total;
      renderSlides();
    }

    let suppressCardClick = false;

    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (suppressCardClick) {
          e.preventDefault();
          return;
        }
        if (idx !== activeIndex) {
          e.preventDefault();
          goToSlide(idx);
        }
      });
    });

    if (projectsPrevBtn) {
      projectsPrevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
    }

    if (projectsNextBtn) {
      projectsNextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));
    }

    if (projectsCarousel) {
      projectsCarousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(activeIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(activeIndex + 1);
        }
      });
    }

    // Mousepad / trackpad horizontal scroll support
    let wheelCooldown = false;
    let wheelAccum = 0;

    projectsStage.addEventListener('wheel', (e) => {
      const horizDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : (e.shiftKey ? e.deltaY : 0);

      if (Math.abs(horizDelta) < 4) return;
      e.preventDefault();

      if (wheelCooldown) return;
      wheelAccum += horizDelta;

      if (Math.abs(wheelAccum) >= 24) {
        goToSlide(wheelAccum > 0 ? activeIndex + 1 : activeIndex - 1);
        wheelAccum = 0;
        wheelCooldown = true;
        setTimeout(() => {
          wheelCooldown = false;
        }, 380);
      }
    }, { passive: false });

    // Mouse drag support
    let mouseDown = false;
    let mouseStartX = 0;

    projectsStage.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('a, button')) return;
      mouseDown = true;
      mouseStartX = e.clientX;
      projectsStage.classList.add('is-dragging');
    });

    window.addEventListener('mouseup', (e) => {
      if (!mouseDown) return;
      mouseDown = false;
      projectsStage.classList.remove('is-dragging');
      const dx = e.clientX - mouseStartX;
      if (Math.abs(dx) > 40) {
        suppressCardClick = true;
        goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        setTimeout(() => {
          suppressCardClick = false;
        }, 60);
      }
    });

    // Touch swipe support for mobile & iPad
    let touchStartX = 0;
    let touchStartY = 0;

    projectsStage.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    projectsStage.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }, { passive: true });

    renderSlides();
  }

  if (window.location.hash === '#cv') {
    openCvModal();
  }
});

