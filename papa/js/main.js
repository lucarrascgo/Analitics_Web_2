/**
 * ==========================================================================
 * CONSULTORÍA EMPRESARIAL & PYMES - JAVASCRIPT PRINCIPAL
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCounters();
  initDiagnosticQuiz();
  initFaqAccordion();
  initScrollAnimations();
  initContactForm();
});

/**
 * 1. NAVBAR & MOBILE MENU
 */
function initNavbar() {
  const header = document.querySelector('.header');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  const allNavLinks = document.querySelectorAll('.nav-link');

  // Sticky Header Blur effect on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    updateActiveNavLink();
  });

  // Mobile menu toggle
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const isExpanded = navLinks.classList.contains('active');
      mobileToggle.setAttribute('aria-expanded', isExpanded);
      mobileToggle.innerHTML = isExpanded 
        ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
        : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
    });

    // Close mobile menu on clicking any link
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        if (mobileToggle) {
          mobileToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
        }
      });
    });

    // Close mobile menu on clicking outside
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        navLinks.classList.remove('active');
        if (mobileToggle) {
          mobileToggle.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
        }
      }
    });
  }

  // Active section indicator
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        allNavLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }
}

/**
 * 2. ANIMATED STAT COUNTERS
 */
function initCounters() {
  const counterElements = document.querySelectorAll('.metric-number, .metric-counter, .counter');
  if (!counterElements.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 2000; // ms
        const startTime = performance.now();

        function updateCount(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          
          // easeOutQuad calculation
          const easeProgress = 1 - (1 - progress) * (1 - progress);
          const currentCount = Math.floor(easeProgress * target);

          el.textContent = currentCount.toLocaleString();

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            el.textContent = target.toLocaleString();
          }
        }

        requestAnimationFrame(updateCount);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counterElements.forEach(counter => observer.observe(counter));
}

/**
 * 3. INTERACTIVE DIAGNOSTIC QUIZ (TEST DE MADUREZ PYME)
 */
function initDiagnosticQuiz() {
  const quizContainer = document.querySelector('.diagnostic-card');
  if (!quizContainer) return;

  let currentStep = 1;
  const totalSteps = 4;
  const answers = {
    step1: null,
    step2: null,
    step3: null,
    step4: null
  };

  const steps = quizContainer.querySelectorAll('.quiz-step');
  const progressBar = quizContainer.querySelector('.quiz-progress-fill');
  const prevBtn = quizContainer.querySelector('#quiz-prev-btn');
  const nextBtn = quizContainer.querySelector('#quiz-next-btn');

  // Option selection handling
  quizContainer.addEventListener('click', (e) => {
    const optionBtn = e.target.closest('.quiz-option-btn');
    if (!optionBtn) return;

    const parentStep = optionBtn.closest('.quiz-step');
    const stepNum = parseInt(parentStep.getAttribute('data-step'), 10);
    const value = parseInt(optionBtn.getAttribute('data-value'), 10);

    // Deselect siblings
    parentStep.querySelectorAll('.quiz-option-btn').forEach(btn => btn.classList.remove('selected'));
    optionBtn.classList.add('selected');

    answers[`step${stepNum}`] = value;
    if (nextBtn) nextBtn.disabled = false;
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
      } else if (currentStep === totalSteps) {
        // Calculate and show results
        calculateAndShowResults();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
      }
    });
  }

  function showStep(step) {
    steps.forEach(s => s.classList.remove('active'));
    const activeStepEl = quizContainer.querySelector(`.quiz-step[data-step="${step}"]`);
    if (activeStepEl) activeStepEl.classList.add('active');

    // Update progress bar
    if (progressBar) {
      progressBar.style.width = `${(step / totalSteps) * 100}%`;
    }

    // Update button states
    if (prevBtn) {
      prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
    }

    if (nextBtn) {
      nextBtn.textContent = step === totalSteps ? 'Calcular Diagnóstico 🚀' : 'Siguiente';
      // Disable next if not yet answered
      nextBtn.disabled = answers[`step${step}`] === null;
    }
  }

  function calculateAndShowResults() {
    const totalScore = (answers.step1 || 0) + (answers.step2 || 0) + (answers.step3 || 0) + (answers.step4 || 0);
    // Score is out of 100
    const resultStep = quizContainer.querySelector('.quiz-step-result');
    const scoreNum = resultStep.querySelector('#result-score-number');
    const resultTitle = resultStep.querySelector('#result-title');
    const resultDesc = resultStep.querySelector('#result-description');
    const interestField = document.querySelector('#contact-interest');

    steps.forEach(s => s.classList.remove('active'));
    resultStep.classList.add('active');
    if (progressBar) progressBar.style.width = '100%';
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';

    scoreNum.textContent = `${totalScore}%`;

    if (totalScore >= 75) {
      resultTitle.textContent = "Excelente Nivel: Fase de Expansión y Escalamiento";
      resultDesc.textContent = "Tu empresa tiene bases sólidas en gestión y procesos. El siguiente paso estratégico es la automatización avanzada, optimización de márgenes y preparación para nuevas líneas o mercados.";
      if (interestField) interestField.value = "Escalamiento y Expansión";
    } else if (totalScore >= 45) {
      resultTitle.textContent = "Nivel Medio: Cuellos de Botella Operativos y Financieros";
      resultDesc.textContent = "Tu empresa genera ventas, pero la rentabilidad y el tiempo del equipo se ven frenados por falta de procesos estandarizados y claridad en flujos de caja. Una consultoría estratégica te permitirá ganar hasta un 35% de eficiencia.";
      if (interestField) interestField.value = "Optimización de Procesos y Rentabilidad";
    } else {
      resultTitle.textContent = "Nivel Crítico: Requiere Reestructuración Prioritaria";
      resultDesc.textContent = "Detectamos una alta dependencia de tareas manuales, riesgo en flujo de caja y falta de métricas clave. Es prioritario implementar un orden financiero y de control para asegurar la sostenibilidad del negocio.";
      if (interestField) interestField.value = "Reestructuración y Diagnóstico 360°";
    }

    // Scroll smoothly to diagnostic result
    quizContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Initial step setup
  showStep(1);
}

/**
 * 4. FAQ ACCORDION
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all others
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });

      // Toggle current
      item.classList.toggle('active', !isActive);
    });
  });
}

/**
 * 5. SCROLL REVEAL ANIMATIONS
 */
function initScrollAnimations() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => observer.observe(el));
}

/**
 * 6. CONTACT FORM HANDLING & MODAL FEEDBACK
 */
function initContactForm() {
  const form = document.querySelector('#consulting-contact-form');
  const modal = document.querySelector('#contact-success-modal');
  const closeModalBtn = document.querySelector('#modal-close-btn');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('#contact-name')?.value || '';
    const email = form.querySelector('#contact-email')?.value || '';
    const phone = form.querySelector('#contact-phone')?.value || '';
    const company = form.querySelector('#contact-company')?.value || '';
    const interest = form.querySelector('#contact-interest')?.value || 'General';
    const message = form.querySelector('#contact-message')?.value || '';

    // Show confirmation modal
    if (modal) {
      modal.classList.add('active');
    }

    console.log("Lead captured:", { name, email, phone, company, interest, message });
    form.reset();
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }
}
