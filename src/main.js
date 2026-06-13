import './style.css';
import { ThreeScene } from './three-scene.js';
import { initScrollOrchestration } from './scroll-orchestration.js';

// Setup custom assets and UI loaders
document.addEventListener('DOMContentLoaded', () => {
  const loaderBar = document.getElementById('loader-bar');
  const loaderStatus = document.getElementById('loader-status');
  const loaderScreen = document.getElementById('loader-screen');

  let loadProgress = 0;

  // Fake progressive loading increments to simulate catalog network synchronization
  const progressInterval = setInterval(() => {
    if (loadProgress < 85) {
      loadProgress += Math.floor(Math.random() * 8) + 2;
      updateLoader(loadProgress);
    }
  }, 100);

  function updateLoader(value) {
    loaderBar.style.width = `${value}%`;
    
    // Status text shifts matching Raja's specialized framework skills
    if (value < 30) {
      loaderStatus.innerText = 'Synchronizing Nokia FlowOne catalog...';
    } else if (value < 60) {
      loaderStatus.innerText = 'Initializing InstantLink BST logics...';
    } else if (value < 85) {
      loaderStatus.innerText = 'Building CDPA, CDFF data orchestration paths...';
    } else if (value >= 100) {
      loaderStatus.innerText = 'Fulfillment connection established!';
    }
  }

  // Initialize the 3D Scene
  // The callback is triggered when ThreeJS finishes setting up nodes
  const sceneInstance = new ThreeScene('bg-canvas', () => {
    clearInterval(progressInterval);
    updateLoader(100);
    
    // Smooth loader fade-out sequence
    setTimeout(() => {
      loaderScreen.style.opacity = '0';
      loaderScreen.style.visibility = 'hidden';
      
      // Reveal the main HTML content overlays immediately
      document.body.classList.add('reveal-active');
      
      // Initialize GSAP camera scrolling and visual effect bindings
      initScrollOrchestration(sceneInstance);
    }, 1000);
  });
});
