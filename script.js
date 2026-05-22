/**
 * AETHER PORTFOLIO DASHBOARD - INTERACTIVE SCRIPT
 * Implements theme toggling, animations, viewport observation, filtering, and form control.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. THEME SWITCHER
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    /* ==========================================================================
       2. MOBILE NAVIGATION MENU
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        mobileToggle.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
        });
    });

    /* ==========================================================================
       3. TYPEWRITER EFFECT
       ========================================================================== */
    const typewriterElement = document.getElementById('typewriter-text');
    const roles = [
        'Creative Frontend Developer.',
        'UI/UX Interaction Engineer.',
        'Dedicated Problem Solver.'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function handleTypewriter() {
        const currentRole = roles[roleIndex];
        
        if (isDeleting) {
            typewriterElement.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Delete faster
        } else {
            typewriterElement.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120; // Type naturally
        }

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at end of sentence
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(handleTypewriter, typingSpeed);
    }
    
    // Initialize typewriter if element exists
    if (typewriterElement) {
        handleTypewriter();
    }

    /* ==========================================================================
       4. INTERSECTION OBSERVER FOR STATS & SKILLS & TIMELINE
       ========================================================================== */
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    // Callback to trigger when section enters viewport
    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // If it is the Stats Section
                if (entry.target.classList.contains('section-stats')) {
                    animateStats();
                }
                
                // If it is the Skills Section
                if (entry.target.id === 'skills') {
                    animateSkills();
                }

                // If it is the Experience Timeline
                if (entry.target.id === 'experience') {
                    animateTimeline();
                }
                
                // Unobserve after animating
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Register sections for observation
    const statsSection = document.querySelector('.section-stats');
    const skillsSection = document.getElementById('skills');
    const experienceSection = document.getElementById('experience');

    if (statsSection) sectionObserver.observe(statsSection);
    if (skillsSection) sectionObserver.observe(skillsSection);
    if (experienceSection) sectionObserver.observe(experienceSection);

    /* --- Stat Counter Function --- */
    function animateStats() {
        const stats = document.querySelectorAll('.stat-num');
        stats.forEach(stat => {
            const target = +stat.getAttribute('data-val');
            let count = 0;
            const duration = 1500; // 1.5 seconds animation
            const increment = target / (duration / 16); // ~60fps

            const updateCount = () => {
                count += increment;
                if (count < target) {
                    stat.textContent = Math.ceil(count) + "+";
                    requestAnimationFrame(updateCount);
                } else {
                    stat.textContent = target + "+";
                }
            };
            updateCount();
        });
    }

    /* --- Skill Bar Fill Function --- */
    function animateSkills() {
        const progressBars = document.querySelectorAll('.skill-bar-fill');
        progressBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-percent');
            bar.style.width = targetWidth;
        });
    }

    /* --- Timeline Animate In --- */
    function animateTimeline() {
        const timelineItems = document.querySelectorAll('.timeline-item');
        timelineItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('visible');
            }, index * 250); // Cascade animations
        });
    }

    /* ==========================================================================
       5. PORTFOLIO FILTERING
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active state in buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // If it matches filter value or 'all'
                if (filterValue === 'all' || category === filterValue) {
                    // Remove hidden states
                    card.classList.remove('filtered-out');
                    setTimeout(() => {
                        card.classList.remove('animating-out');
                    }, 50);
                } else {
                    // Add animation-out first, then hide after transition completes
                    card.classList.add('animating-out');
                    card.addEventListener('transitionend', function hideCard(e) {
                        if (e.propertyName === 'opacity' && card.classList.contains('animating-out')) {
                            card.classList.add('filtered-out');
                        }
                        card.removeEventListener('transitionend', hideCard);
                    });
                }
            });
        });
    });

    /* ==========================================================================
       6. ACTIVE NAVIGATION SCROLL-SPY
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       7. CONTACT FORM VALIDATION & INTERACTIVE OVERLAY
       ========================================================================== */
    const contactForm = document.getElementById('portfolio-contact-form');
    const successOverlay = document.getElementById('form-success');
    const successCloseBtn = document.getElementById('success-close');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Elements
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const subjectInput = document.getElementById('subject');
            const messageInput = document.getElementById('message');

            let isFormValid = true;

            // Name validation
            if (!nameInput.value.trim()) {
                showError(nameInput, 'name-error');
                isFormValid = false;
            } else {
                hideError(nameInput, 'name-error');
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailInput.value.trim() || !emailRegex.test(emailInput.value)) {
                showError(emailInput, 'email-error');
                isFormValid = false;
            } else {
                hideError(emailInput, 'email-error');
            }

            // Subject validation
            if (!subjectInput.value.trim()) {
                showError(subjectInput, 'subject-error');
                isFormValid = false;
            } else {
                hideError(subjectInput, 'subject-error');
            }

            // Message validation
            if (!messageInput.value.trim()) {
                showError(messageInput, 'message-error');
                isFormValid = false;
            } else {
                hideError(messageInput, 'message-error');
            }

            if (isFormValid) {
                // Animate success overlay in
                successOverlay.classList.add('active');
                
                // Clear input elements
                contactForm.reset();
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => {
            successOverlay.classList.remove('active');
        });
    }

    // Helper functions for errors
    function showError(input, errorId) {
        input.classList.add('invalid');
        const errorDiv = document.getElementById(errorId);
        if (errorDiv) {
            errorDiv.style.display = 'block';
        }
    }

    function hideError(input, errorId) {
        input.classList.remove('invalid');
        const errorDiv = document.getElementById(errorId);
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }
});
