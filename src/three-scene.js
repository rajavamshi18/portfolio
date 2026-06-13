import * as THREE from 'three';

export class ThreeScene {
  constructor(canvasId, onLoadCallback) {
    this.canvas = document.getElementById(canvasId);
    this.onLoadCallback = onLoadCallback;
    
    this.nodes = [];
    this.edges = [];
    this.particles = [];
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-9999, -9999);
    this.hoveredNode = null;
    this.clock = new THREE.Clock();
    
    // Scene setup parameters
    this.sceneParams = {
      nodeCount: 45,
      maxEdgeDistance: 45,
      particleSpeed: 0.15,
      maxParticles: 35
    };
    
    this.init();
  }

  init() {
    // 1. Scene & Renderer Setup
    this.scene = new THREE.Scene();
    
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 70); // Centered camera position
    
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // 2. Lights Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x0070f3, 2, 120); // Nokia blue glow
    pointLight1.position.set(20, 20, 20);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00dfd8, 2, 120); // Cyan glow
    pointLight2.position.set(-20, -20, 10);
    this.scene.add(pointLight2);

    // 3. Create Network Nodes & Connections
    this.createNetwork();

    // 4. Set up Event Listeners
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));

    // 5. Start Render loop
    this.animate();
    
    if (this.onLoadCallback) {
      this.onLoadCallback();
    }
  }

  createNetwork() {
    const spaceRange = 80;
    const geometry = new THREE.SphereGeometry(0.8, 16, 16);
    
    for (let i = 0; i < this.sceneParams.nodeCount; i++) {
      const ratio = Math.random();
      const color = ratio > 0.4 ? 0x0070f3 : 0x00dfd8;
      
      const material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.8,
        roughness: 0.1,
        metalness: 0.8
      });

      const mesh = new THREE.Mesh(geometry, material);
      
      mesh.position.set(
        (Math.random() - 0.5) * spaceRange * 1.5,
        (Math.random() - 0.5) * spaceRange,
        (Math.random() - 0.5) * spaceRange * 0.8
      );
      
      mesh.userData = {
        originalPos: mesh.position.clone(),
        driftPhase: Math.random() * Math.PI * 2,
        baseScale: 0.6 + Math.random() * 0.8
      };
      
      const scale = mesh.userData.baseScale;
      mesh.scale.set(scale, scale, scale);

      this.scene.add(mesh);
      this.nodes.push(mesh);
    }

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x0070f3,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dist = this.nodes[i].position.distanceTo(this.nodes[j].position);
        
        if (dist < this.sceneParams.maxEdgeDistance) {
          const points = [this.nodes[i].position, this.nodes[j].position];
          const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
          const line = new THREE.Line(lineGeometry, lineMaterial);
          
          this.scene.add(line);
          this.edges.push({
            mesh: line,
            nodeA: this.nodes[i],
            nodeB: this.nodes[j]
          });
        }
      }
    }
  }

  spawnParticle() {
    if (this.particles.length >= this.sceneParams.maxParticles || this.edges.length === 0) return;
    
    const edge = this.edges[Math.floor(Math.random() * this.edges.length)];
    const geom = new THREE.SphereGeometry(0.3, 8, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00dfd8,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    
    const mesh = new THREE.Mesh(geom, mat);
    this.scene.add(mesh);
    
    this.particles.push({
      mesh: mesh,
      startNode: edge.nodeA,
      endNode: edge.nodeB,
      progress: 0,
      speed: (0.005 + Math.random() * 0.01) * this.sceneParams.particleSpeed * 60
    });
  }

  updateNetwork(time, delta) {
    this.nodes.forEach(node => {
      const data = node.userData;
      const phase = data.driftPhase + time * 0.5;
      
      node.position.x = data.originalPos.x + Math.sin(phase * 1.2) * 2;
      node.position.y = data.originalPos.y + Math.cos(phase * 0.8) * 1.5;
      node.position.z = data.originalPos.z + Math.sin(phase * 0.5) * 2;
      
      const targetScale = node === this.hoveredNode ? data.baseScale * 1.8 : data.baseScale;
      node.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    });

    this.edges.forEach(edge => {
      const positions = edge.mesh.geometry.attributes.position.array;
      positions[0] = edge.nodeA.position.x;
      positions[1] = edge.nodeA.position.y;
      positions[2] = edge.nodeA.position.z;
      positions[3] = edge.nodeB.position.x;
      positions[4] = edge.nodeB.position.y;
      positions[5] = edge.nodeB.position.z;
      edge.mesh.geometry.attributes.position.needsUpdate = true;
    });

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.progress += p.speed * (delta * 60);
      
      if (p.progress >= 1.0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      } else {
        p.mesh.position.lerpVectors(p.startNode.position, p.endNode.position, p.progress);
        p.mesh.material.opacity = 0.9 * Math.sin(p.progress * Math.PI);
      }
    }

    if (Math.random() < 0.12) {
      this.spawnParticle();
    }
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    
    const delta = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();
    
    this.updateNetwork(time, delta);
    
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.nodes);
    
    if (intersects.length > 0) {
      const intersectedNode = intersects[0].object;
      
      if (this.hoveredNode !== intersectedNode) {
        if (this.hoveredNode) {
          this.hoveredNode.material.emissiveIntensity = 0.8;
        }
        this.hoveredNode = intersectedNode;
        this.hoveredNode.material.emissiveIntensity = 2.5;
        
        const cursor = document.getElementById('custom-cursor-glow');
        if (cursor) {
          cursor.style.width = '550px';
          cursor.style.height = '550px';
        }
      }
    } else {
      if (this.hoveredNode) {
        this.hoveredNode.material.emissiveIntensity = 0.8;
        this.hoveredNode = null;
        
        const cursor = document.getElementById('custom-cursor-glow');
        if (cursor) {
          cursor.style.width = '400px';
          cursor.style.height = '400px';
        }
      }
    }
    
    this.renderer.render(this.scene, this.camera);
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  updateCameraScroll(progress) {
    const radius = 70 - progress * 40;
    const angle = progress * Math.PI * 0.8;
    
    this.camera.position.x = Math.sin(angle) * radius;
    this.camera.position.y = -progress * 45;
    this.camera.position.z = Math.cos(angle) * radius;
    
    const lookY = -progress * 25;
    this.camera.lookAt(0, lookY, 0);
  }
}
