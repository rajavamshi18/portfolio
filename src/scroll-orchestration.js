import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

export function initScrollOrchestration(threeSceneInstance) {
  // 1. Map Scroll Position to 3D Camera Path
  // We'll calculate the scroll percentage of the main scroll container
  // and pass it to our ThreeScene to move the camera.
  
  const sections = document.querySelectorAll('.section-content');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Create a continuous scrub animation for the camera
  gsap.to({}, {
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1, // Smooth scrolling transition lag
      onUpdate: (self) => {
        // Pass progress (0 to 1) to threeJS camera system
        threeSceneInstance.updateCameraScroll(self.progress);
      }
    }
  });

  // 2. Navigation Highlighting & Elements Reveal (Intersection Observer)
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -40% 0px', // Center region of viewport
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        // Update navigation active class
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });

        // Trigger reveal animations for content inside this section
        const revealElements = entry.target.querySelectorAll('.animate-on-scroll');
        revealElements.forEach((el, index) => {
          setTimeout(() => {
            el.classList.add('in-view');
          }, index * 150); // Stagger element entries
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // 3. Smooth Lerp Cursor Glow Follower
  const cursorGlow = document.getElementById('custom-cursor-glow');
  let mouseX = -9999;
  let mouseY = -9999;
  let cursorX = -9999;
  let cursorY = -9999;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // On very first movement, position cursor instantly to prevent snapping
    if (cursorX === -9999) {
      cursorX = mouseX;
      cursorY = mouseY;
    }
  });

  function updateCursorPosition() {
    if (cursorX !== -9999) {
      // Lerp logic: currentPos += (targetPos - currentPos) * speed
      cursorX += (mouseX - cursorX) * 0.08;
      cursorY += (mouseY - cursorY) * 0.08;
      
      cursorGlow.style.left = `${cursorX}px`;
      cursorGlow.style.top = `${cursorY}px`;
    }
    requestAnimationFrame(updateCursorPosition);
  }
  updateCursorPosition();

  // 4. Interactive Console Log Simulation (Contact Section)
  const contactForm = document.getElementById('contact-form');
  const consoleLog = document.querySelector('.console-log');
  const inputs = contactForm.querySelectorAll('.console-input');

  const consoleLogsList = {
    'form-name': '>> PARSING PARAM_SENDER_NAME... LOADED.\n>> Setting CDFF transaction metadata context...\n>> Awaiting payload definition...',
    'form-email': '>> VALIDATING PARAM_SENDER_EMAIL... COMPLETED.\n>> Lookup table verification for routing path: [ROUTE_OK]\n>> FlowOne service interface standby...',
    'form-message': '>> COMPILING MESSAGE_PAYLOAD... BUFFER READY [1024kb]\n>> BST InstantLink log status: ACTIVE.\n>> Awaiting final bst_dispatch.sh invoke script.'
  };

  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      const id = input.getAttribute('id');
      if (consoleLogsList[id]) {
        // Output new system lines to the terminal mockup
        const newLogLine = document.createElement('div');
        newLogLine.className = 'system-msg';
        newLogLine.style.color = '#00dfd8';
        newLogLine.style.marginTop = '8px';
        newLogLine.innerHTML = consoleLogsList[id].replace(/\n/g, '<br/>');
        
        consoleLog.appendChild(newLogLine);
        
        // Auto-scroll terminal container
        consoleLog.scrollTop = consoleLog.scrollHeight;
      }
    });
  });

  // Handle Form Dispatch Animation
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('form-submit-btn');
    const nameVal = document.getElementById('form-name').value;
    
    // Lock submit button
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> DISPATCHING ORDER...';
    
    // Add logs
    const lines = [
      '>> Launching bst_dispatch.sh payload orchestration...',
      `>> Executing BST Logic insert: INSERT INTO catalog_orders (sender, time) VALUES ('${nameVal}', NOW())`,
      '>> CDFF-E integration bridge: Syncing with Nokia FlowOne CDPA Gateway...',
      '>> Transmitting packet payload... [OK]',
      '>> SUCCESS: Telecommunication service configuration order fulfilled successfully! :)'
    ];

    lines.forEach((line, index) => {
      setTimeout(() => {
        const logLine = document.createElement('div');
        logLine.className = 'system-msg';
        logLine.style.color = index === lines.length - 1 ? '#27c93f' : '#0070f3';
        logLine.style.marginTop = '4px';
        logLine.innerHTML = line;
        
        consoleLog.appendChild(logLine);
        consoleLog.scrollTop = consoleLog.scrollHeight;
        
        if (index === lines.length - 1) {
          submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> FULFILLED';
          contactForm.reset();
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-terminal"></i> RUN bst_dispatch.sh';
          }, 3000);
        }
      }, (index + 1) * 800);
    });
  });
}
