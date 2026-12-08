/**
 * taxhelp - Pakistani FBR Tax Filing System Frontend JS
 * Modular vanilla JS + Bootstrap 5 integration (WordPress enqueue-ready)
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initNavbarScrollAndActiveSpy();
  initParallaxEngine();
  initScrollReveal();
  initAnimatedCounters();
  initPakistanTaxCalculator();
  initFilingWizard();
});

/* ==========================================================================
   1. Light / Dark Mode Switcher (Persists in localStorage)
   ========================================================================== */
function initThemeSwitcher() {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById('themeToggleBtn');
  const toggleIcon = document.getElementById('themeToggleIcon');

  const savedTheme = localStorage.getItem('taxhelp_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-bs-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('taxhelp_theme', next);
    });
  }

  function applyTheme(theme) {
    htmlEl.setAttribute('data-bs-theme', theme);
    if (toggleIcon) {
      toggleIcon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    }
  }
}

/* ==========================================================================
   2. Navbar Sticky Shadow, Active Click & ScrollSpy Section Highlighting
   ========================================================================== */
function initNavbarScrollAndActiveSpy() {
  const navbar = document.querySelector('.th-navbar');
  const navLinks = document.querySelectorAll('#mainNav .nav-link[href^="#"]');
  const navCollapse = document.getElementById('mainNav');
  if (!navbar || !navLinks.length) return;

  // Map nav links to their target sections
  const sections = [];
  navLinks.forEach((link) => {
    const targetId = link.getAttribute('href');
    if (targetId && targetId.length > 1) {
      const sectionEl = document.querySelector(targetId);
      if (sectionEl) {
        sections.push({ id: targetId, el: sectionEl, link });
      }
    }
  });

  function setActiveLink(targetHref) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === targetHref;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  // Immediate active state on click + auto-close mobile drawer
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      setActiveLink(href);

      if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
        const bsCollapse = bootstrap.Collapse.getInstance(navCollapse) || new bootstrap.Collapse(navCollapse, { toggle: false });
        bsCollapse.hide();
      }
    });
  });

  // Update active nav item dynamically while scrolling
  function updateOnScroll() {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    const scrollPosition = window.scrollY + 140; // offset for fixed header
    let currentSectionId = '';

    // Check if scrolled near bottom of page -> activate last section
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40 && sections.length) {
      currentSectionId = sections[sections.length - 1].id;
    } else {
      for (let i = 0; i < sections.length; i++) {
        const secTop = sections[i].el.offsetTop;
        const secHeight = sections[i].el.offsetHeight;
        if (scrollPosition >= secTop && scrollPosition < secTop + secHeight) {
          currentSectionId = sections[i].id;
          break;
        }
      }
    }

    if (currentSectionId) {
      setActiveLink(currentSectionId);
    } else if (window.scrollY < 250) {
      // Clear section highlight when at very top hero
      navLinks.forEach((l) => l.classList.remove('active'));
    }
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();
}

/* ==========================================================================
   3. Smooth Hardware-Accelerated Parallax Engine
   ========================================================================== */
function initParallaxEngine() {
  const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
  if (!parallaxElements.length) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;

    parallaxElements.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0.15;
      const rect = el.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const distance = scrollY - elementTop;

      if (rect.top < viewportHeight + 200 && rect.bottom > -200) {
        const yOffset = distance * speed;
        el.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
      }
    });

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateParallax();
}

/* ==========================================================================
   4. Scroll Reveal Animations (IntersectionObserver)
   ========================================================================== */
function initScrollReveal() {
  const revealItems = document.querySelectorAll('.reveal-up');
  if (!revealItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, parseInt(delay, 10));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. Animated Trust Counters
   ========================================================================== */
function initAnimatedCounters() {
  const counters = document.querySelectorAll('[data-count-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count-target'), 10);
          const suffix = el.getAttribute('data-count-suffix') || '';
          const duration = 1600;
          const startTime = performance.now();

          function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(easeOut * target);
            el.textContent = currentVal.toLocaleString('en-PK') + suffix;
            if (progress < 1) {
              requestAnimationFrame(step);
            }
          }
          requestAnimationFrame(step);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* ==========================================================================
   6. Live Pakistani FBR Income Tax Calculator (Salaried, PSEB IT, Business)
   ========================================================================== */
function initPakistanTaxCalculator() {
  const incomeTypeSelect = document.getElementById('calcIncomeType');
  const incomeInput = document.getElementById('calcAnnualIncome');
  const incomeRange = document.getElementById('calcIncomeRange');
  const taxOutput = document.getElementById('calcTaxOutput');
  const effectiveRateBadge = document.getElementById('calcEffectiveRate');
  const monthlyTaxText = document.getElementById('calcMonthlyTax');
  const bars = document.querySelectorAll('.chart-bar');

  if (!incomeTypeSelect || !incomeInput || !taxOutput) return;

  function calculatePakistaniTax(type, annualIncome) {
    const income = Math.max(0, Number(annualIncome) || 0);
    let annualTax = 0;

    if (type === 'salaried') {
      if (income <= 600000) {
        annualTax = 0;
      } else if (income <= 1200000) {
        annualTax = (income - 600000) * 0.05;
      } else if (income <= 2200000) {
        annualTax = 30000 + (income - 1200000) * 0.15;
      } else if (income <= 3200000) {
        annualTax = 180000 + (income - 2200000) * 0.25;
      } else if (income <= 4100000) {
        annualTax = 430000 + (income - 3200000) * 0.30;
      } else {
        annualTax = 700000 + (income - 4100000) * 0.35;
      }
    } else if (type === 'pseb') {
      annualTax = income * 0.0025;
    } else if (type === 'freelance_non_pseb') {
      annualTax = income * 0.01;
    } else {
      if (income <= 600000) {
        annualTax = 0;
      } else if (income <= 1200000) {
        annualTax = (income - 600000) * 0.15;
      } else if (income <= 1600000) {
        annualTax = 90000 + (income - 1200000) * 0.20;
      } else if (income <= 3200000) {
        annualTax = 170000 + (income - 1600000) * 0.30;
      } else if (income <= 5600000) {
        annualTax = 650000 + (income - 3200000) * 0.40;
      } else {
        annualTax = 1610000 + (income - 5600000) * 0.45;
      }
    }

    return Math.round(annualTax);
  }

  function updateCalculatorUI() {
    const type = incomeTypeSelect.value;
    const rawVal = incomeInput.value.replace(/,/g, '');
    const income = Math.max(0, parseInt(rawVal, 10) || 0);

    const tax = calculatePakistaniTax(type, income);
    const monthly = Math.round(tax / 12);
    const effectiveRate = income > 0 ? ((tax / income) * 100).toFixed(2) : '0.00';

    taxOutput.textContent = `PKR ${tax.toLocaleString('en-PK')}`;
    if (monthlyTaxText) {
      monthlyTaxText.textContent = `PKR ${monthly.toLocaleString('en-PK')} / month`;
    }
    if (effectiveRateBadge) {
      effectiveRateBadge.textContent = `${effectiveRate}% Effective Rate`;
    }

    if (bars.length) {
      const ratio = Math.min(income / 6000000, 1);
      const activeIndex = Math.min(bars.length - 1, Math.floor(ratio * bars.length));
      bars.forEach((bar, idx) => {
        bar.classList.toggle('active', idx <= activeIndex && income > 0);
      });
    }
  }

  incomeInput.addEventListener('input', () => {
    const numeric = parseInt(incomeInput.value.replace(/[^0-9]/g, ''), 10) || 0;
    incomeInput.value = numeric.toLocaleString('en-PK');
    if (incomeRange) {
      incomeRange.value = Math.min(numeric, 10000000);
    }
    updateCalculatorUI();
  });

  if (incomeRange) {
    incomeRange.addEventListener('input', () => {
      const val = parseInt(incomeRange.value, 10) || 0;
      incomeInput.value = val.toLocaleString('en-PK');
      updateCalculatorUI();
    });
  }

  incomeTypeSelect.addEventListener('change', updateCalculatorUI);
  updateCalculatorUI();
}

/* ==========================================================================
   8. Multi-Step FBR Tax Filing Wizard Modal
   ========================================================================== */
function initFilingWizard() {
  const step1 = document.getElementById('wizardStep1');
  const step2 = document.getElementById('wizardStep2');
  const step3 = document.getElementById('wizardStep3');
  const progressBar = document.getElementById('wizardProgressBar');
  const nextTo2Btn = document.getElementById('wizardNextTo2');
  const backTo1Btn = document.getElementById('wizardBackTo1');
  const submitBtn = document.getElementById('wizardSubmitBtn');

  if (!step1 || !step2 || !step3) return;

  function showStep(stepNum) {
    step1.classList.toggle('d-none', stepNum !== 1);
    step2.classList.toggle('d-none', stepNum !== 2);
    step3.classList.toggle('d-none', stepNum !== 3);
    if (progressBar) {
      progressBar.style.width = stepNum === 1 ? '33%' : stepNum === 2 ? '68%' : '100%';
    }
  }

  if (nextTo2Btn) {
    nextTo2Btn.addEventListener('click', () => showStep(2));
  }
  if (backTo1Btn) {
    backTo1Btn.addEventListener('click', () => showStep(1));
  }
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const refNum = 'TH-PK-' + Math.floor(100000 + Math.random() * 900000);
      const refEl = document.getElementById('wizardRefCode');
      if (refEl) refEl.textContent = refNum;
      showStep(3);
    });
  }
}
