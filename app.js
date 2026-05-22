/**
 * Aether Voyages - Interactive Application Script
 * Orchestrates custom cursor, voyage calculator, telemetry updates, and modals
 */

document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  initNavigation();
  initModals();
  initVoyageConfigurator();
  initTelemetryDashboard();
  initContactForm();
});

/* ==========================================
   1. CUSTOM CURSOR
   ========================================== */
function initCustomCursor() {
  const cursor = document.getElementById('cursor');
  const cursorOutline = document.getElementById('cursor-outline');

  if (!cursor || !cursorOutline) return;

  let mouseX = 0;
  let mouseY = 0;
  let outlineX = 0;
  let outlineY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Set immediate position for inner dot
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
  });

  // Smooth lerp animation for outer ring
  function animateOutline() {
    const ease = 0.15;
    outlineX += (mouseX - outlineX) * ease;
    outlineY += (mouseY - outlineY) * ease;

    cursorOutline.style.left = `${outlineX}px`;
    cursorOutline.style.top = `${outlineY}px`;

    requestAnimationFrame(animateOutline);
  }
  requestAnimationFrame(animateOutline);

  // Add scale hover effect on interactive elements
  const hoverables = document.querySelectorAll('a, button, .destination-card, .dest-option, .ship-option, input, select, textarea');
  hoverables.forEach(item => {
    item.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
      cursor.style.backgroundColor = 'var(--accent-purple)';
      cursor.style.boxShadow = 'var(--glow-purple)';
      cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.3)';
      cursorOutline.style.borderColor = 'var(--accent-purple)';
    });

    item.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.backgroundColor = 'var(--accent-cyan)';
      cursor.style.boxShadow = 'var(--glow-cyan)';
      cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
      cursorOutline.style.borderColor = 'var(--accent-cyan)';
    });
  });
}

/* ==========================================
   2. NAVIGATION & HEADER EFFECTS
   ========================================== */
function initNavigation() {
  const header = document.getElementById('header');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  // Sticky header on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close menu when clicking link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }
}

/* ==========================================
   3. MODALS FOR DESTINATIONS
   ========================================== */
function initModals() {
  const cards = document.querySelectorAll('.destination-card');
  const modals = document.querySelectorAll('.modal');
  const closes = document.querySelectorAll('.modal-close');
  const bookBtns = document.querySelectorAll('.modal-book-btn');

  cards.forEach(card => {
    card.addEventListener('click', () => {
      const dest = card.getAttribute('data-destination');
      const targetModal = document.getElementById(`modal-${dest}`);
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock scroll
      }
    });
  });

  const closeModal = (modal) => {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto'; // Restore scroll
  };

  closes.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const modal = btn.closest('.modal');
      if (modal) closeModal(modal);
    });
  });

  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  // Modal booking links - auto configure
  bookBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal');
      const destName = modal.id.replace('modal-', '');
      closeModal(modal);

      // Select destination option in configurator
      const destOption = document.querySelector(`.dest-option[data-dest-val="${destName}"]`);
      if (destOption) {
        destOption.click();
      }
    });
  });
}

/* ==========================================
   4. VOYAGE COST CONFIGURATOR
   ========================================== */
function initVoyageConfigurator() {
  const form = document.getElementById('voyage-form');
  if (!form) return;

  const destOptions = document.querySelectorAll('.dest-option');
  const shipOptions = document.querySelectorAll('.ship-option');
  const durationRange = document.getElementById('duration-range');
  const durationVal = document.getElementById('duration-val');
  const addonChecks = form.querySelectorAll('input[name="addon"]');

  // Slider bounds based on destination
  const destParams = {
    lunar: { min: 3, max: 15, baseName: 'Lunar Oasis Resort', basePrice: 250000 },
    mars: { min: 30, max: 90, baseName: 'Red Canyons Colony', basePrice: 1200000 },
    europa: { min: 90, max: 240, baseName: 'Europa Ice Caverns', basePrice: 4500000 }
  };

  let selectedDest = 'lunar';
  let selectedShip = 'odyssey';
  let shipMultiplier = 1.0;
  let shipLabelName = 'Odyssey Class (x1.0)';
  let selectedDuration = 3;
  let currentPrice = 250000;

  // Handle Destination Select
  destOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      destOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      selectedDest = opt.getAttribute('data-dest-val');
      
      // Update slider bounds & defaults
      const params = destParams[selectedDest];
      durationRange.min = params.min;
      durationRange.max = params.max;
      durationRange.value = params.min;
      selectedDuration = params.min;
      durationVal.textContent = params.min;
      
      // Update slider text limits
      document.getElementById('slider-min').textContent = `${params.min} Days`;
      document.getElementById('slider-max').textContent = `${params.max} Days`;

      calculatePrice();
    });
  });

  // Handle Ship Select
  shipOptions.forEach(opt => {
    // Make sure we only capture ship options, not add-on boxes styled as ship options
    const radio = opt.querySelector('input[name="calc-ship"]');
    if (!radio) return;

    opt.addEventListener('click', () => {
      shipOptions.forEach(o => {
        if (o.querySelector('input[name="calc-ship"]')) {
          o.classList.remove('selected');
        }
      });
      opt.classList.add('selected');
      radio.checked = true;

      shipMultiplier = parseFloat(opt.getAttribute('data-multiplier'));
      selectedShip = radio.value;
      shipLabelName = selectedShip === 'odyssey' ? 'Odyssey Class (x1.0)' : 'Hyperion Luxury (x1.8)';

      calculatePrice();
    });
  });

  // Handle duration range slider
  durationRange.addEventListener('input', () => {
    selectedDuration = parseInt(durationRange.value);
    durationVal.textContent = selectedDuration;
    calculatePrice();
  });

  // Handle checkboxes (add-ons)
  addonChecks.forEach(chk => {
    const parentLabel = chk.closest('.ship-option');
    chk.addEventListener('change', () => {
      if (chk.checked) {
        parentLabel.classList.add('selected');
      } else {
        parentLabel.classList.remove('selected');
      }
      calculatePrice();
    });
  });

  // Calculate prices and animate
  function calculatePrice() {
    const params = destParams[selectedDest];
    const basePrice = params.basePrice;
    
    // Duration premium: 1.5% of base price per day over the minimum duration
    const extraDays = selectedDuration - params.min;
    const durationPremium = extraDays * (basePrice * 0.015);

    // Addons cost calculation
    let addonsTotal = 0;
    addonChecks.forEach(chk => {
      if (chk.checked) {
        const addonLabel = chk.closest('.ship-option');
        addonsTotal += parseInt(addonLabel.getAttribute('data-addon-price'));
      }
    });

    // Vessel multiplication applies to base price
    const vesselCost = basePrice * shipMultiplier;
    const finalTotal = vesselCost + durationPremium + addonsTotal;

    // Update reservation details text
    document.getElementById('breakdown-dest').textContent = params.baseName;
    document.getElementById('breakdown-base').textContent = `$${basePrice.toLocaleString()}`;
    document.getElementById('breakdown-ship').textContent = shipLabelName;
    document.getElementById('breakdown-duration').textContent = `$${Math.round(durationPremium).toLocaleString()}`;
    document.getElementById('breakdown-addons').textContent = `$${addonsTotal.toLocaleString()}`;

    animatePrice(finalTotal);
  }

  // Price ticking counter animation
  let animationFrameId = null;
  function animatePrice(targetVal) {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    
    const displayElement = document.getElementById('total-price-val');
    const startVal = parseInt(displayElement.textContent.replace(/,/g, '')) || 0;
    const duration = 500; // ms
    const startTime = performance.now();

    function updateCounter(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function: easeOutQuad
      const easedProgress = progress * (2 - progress);
      const currentVal = Math.round(startVal + (targetVal - startVal) * easedProgress);
      
      displayElement.textContent = currentVal.toLocaleString();

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateCounter);
      } else {
        displayElement.textContent = targetVal.toLocaleString();
      }
    }
    animationFrameId = requestAnimationFrame(updateCounter);
  }

  // Initial calculation run
  calculatePrice();
}

/* ==========================================
   5. TELEMETRY DASHBOARD SIMULATOR
   ========================================== */
function initTelemetryDashboard() {
  const speedEl = document.getElementById('telemetry-speed');
  const distanceEl = document.getElementById('telemetry-distance');
  const fuelValEl = document.getElementById('fuel-val');
  const fuelBarEl = document.getElementById('fuel-bar');
  const oxygenTextEl = document.getElementById('oxygen-text');
  const oxygenBarEl = document.getElementById('oxygen-bar');
  const logConsole = document.getElementById('log-console');

  if (!speedEl) return;

  // Initial dashboard values
  let speed = 28450;
  let distance = 192400;
  let fuel = 82.45;
  let oxygen = 95;

  // Logs system
  const logMessages = [
    { text: "Ion thrusters emitting stabilized plume grid.", type: "system" },
    { text: "Gravitational compensators calibrated to 1.0G cabin norm.", type: "system" },
    { text: "Solar wind density within acceptable threshold.", type: "success" },
    { text: "Micro-meteoroid shield charge operating at 100%.", type: "success" },
    { text: "Cabin environmental life cycles active and stable.", type: "success" },
    { text: "Minor debris detected at orbital quadrant delta-9. Trajectory clear.", type: "warning" },
    { text: "Updating telemetry connection parameters with Lunar base.", type: "system" },
    { text: "Recalibrating stellar navigation orientation matrix.", type: "system" }
  ];

  function addLog(text, type = 'system') {
    const time = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`;
    
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `
      <span class="log-timestamp">[${timeStr}]</span>
      <span class="log-msg ${type}">${text}</span>
    `;

    logConsole.appendChild(entry);
    
    // Limit console length to 20 lines
    while (logConsole.childElementCount > 20) {
      logConsole.removeChild(logConsole.firstChild);
    }
    
    logConsole.scrollTop = logConsole.scrollHeight;
  }

  // Set initial logs
  addLog("Telemetry sub-routines online.", "success");
  addLog("Vessel Hyperion telemetry link established.", "success");
  addLog("Commencing flight logs...", "system");

  // Telemetry loop
  setInterval(() => {
    // Speed fluctuation
    const speedChange = Math.floor(Math.random() * 21) - 10; // -10 to +10
    speed += speedChange;
    speedEl.textContent = speed.toLocaleString();

    // Distance decay
    distance -= Math.floor(Math.random() * 3) + 1; // 1 to 3 km closer
    if (distance < 0) distance = 384400; // Reset loop back
    distanceEl.textContent = distance.toLocaleString();

    // Fuel gradual burn
    fuel -= 0.001;
    if (fuel < 5) fuel = 98; // refuel simulator
    fuelValEl.textContent = `${fuel.toFixed(2)}%`;
    fuelBarEl.style.width = `${fuel}%`;

    // Oxygen level small variation
    if (Math.random() > 0.8) {
      oxygen = Math.max(92, Math.min(99, oxygen + (Math.random() > 0.5 ? 1 : -1)));
      oxygenTextEl.textContent = `${oxygen}%`;
      
      // Radial dash offset calculation: 377 is total stroke-dasharray (circumference of r=60)
      // offset = circumference - (percent / 100) * circumference
      const offset = 377 - (oxygen / 100) * 377;
      oxygenBarEl.style.strokeDashoffset = offset;
    }

    // Occasional random logs
    if (Math.random() > 0.75) {
      const idx = Math.floor(Math.random() * logMessages.length);
      addLog(logMessages[idx].text, logMessages[idx].type);
    }
  }, 2000);
}

/* ==========================================
   6. CONTACT / SIGN UP FORM VALIDATION
   ========================================== */
function initContactForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const nameInput = document.getElementById('pass-name');
  const emailInput = document.getElementById('pass-email');
  const destSelect = document.getElementById('pass-dest');
  const submitSuccess = document.getElementById('form-submit-success');

  const nameFeedback = document.getElementById('feedback-name');
  const emailFeedback = document.getElementById('feedback-email');
  const destFeedback = document.getElementById('feedback-dest');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitSuccess.textContent = "";

    let isValid = true;

    // Validate Name
    if (nameInput.value.trim().length < 3) {
      nameFeedback.textContent = "Please enter your full name (minimum 3 characters).";
      nameFeedback.className = "form-feedback error";
      nameInput.style.borderColor = "#ff6b6b";
      isValid = false;
    } else {
      nameFeedback.textContent = "";
      nameFeedback.className = "form-feedback";
      nameInput.style.borderColor = "var(--glass-border)";
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      emailFeedback.textContent = "Please enter a valid inter-grid email address.";
      emailFeedback.className = "form-feedback error";
      emailInput.style.borderColor = "#ff6b6b";
      isValid = false;
    } else {
      emailFeedback.textContent = "";
      emailFeedback.className = "form-feedback";
      emailInput.style.borderColor = "var(--glass-border)";
    }

    // Validate Destination
    if (destSelect.value === "") {
      destFeedback.textContent = "Please select your target destination.";
      destFeedback.className = "form-feedback error";
      destSelect.style.borderColor = "#ff6b6b";
      isValid = false;
    } else {
      destFeedback.textContent = "";
      destFeedback.className = "form-feedback";
      destSelect.style.borderColor = "var(--glass-border)";
    }

    if (isValid) {
      // Complete visual success response
      const passName = nameInput.value;
      const selectDestLabel = destSelect.options[destSelect.selectedIndex].text;
      
      submitSuccess.innerHTML = `
        ✦ Launch sequence registered! Thank you, Passenger <strong>${passName}</strong>.<br>
        Your flight dossier for <strong>${selectDestLabel}</strong> has been created. A flight director will contact you shortly.
      `;
      submitSuccess.className = "form-feedback success";
      
      // Clear inputs
      form.reset();
      
      // Remove input glow styling
      nameInput.style.borderColor = "var(--glass-border)";
      emailInput.style.borderColor = "var(--glass-border)";
      destSelect.style.borderColor = "var(--glass-border)";

      // Scroll form to success message view
      submitSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}
