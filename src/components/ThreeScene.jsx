import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js WebGL Background & Hero 3D Sculpture
 * Reacts to mouse movement, hero hover intensity, and Lenis/window scroll progress.
 */
export default function ThreeScene({ heroHovered = false }) {
  const containerRef = useRef(null);
  const heroHoverRef = useRef(heroHovered);

  useEffect(() => {
    heroHoverRef.current = heroHovered;
  }, [heroHovered]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Master group centered slightly right on desktop for editorial balance
    const mainGroup = new THREE.Group();
    const getBaseX = () => (window.innerWidth > 960 ? 1.85 : 0);
    mainGroup.position.set(getBaseX(), 0.1, 0);
    scene.add(mainGroup);

    // 1. Sculptural Iridescent Torus Knot Core
    const knotGeo = new THREE.TorusKnotGeometry(1.18, 0.34, 180, 32, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x16161c,
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: 0x0a0d06,
      emissiveIntensity: 0.35,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    mainGroup.add(knotMesh);

    // 2. Wireframe Outer Cage (flares on hero hover!)
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff3e,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    mainGroup.add(cageMesh);

    // 3. Orbiting Precision Rings
    const ringGeo1 = new THREE.TorusGeometry(2.55, 0.012, 16, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xf4f2ec,
      transparent: true,
      opacity: 0.25,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    mainGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.95, 0.01, 16, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xc8ff3e,
      transparent: true,
      opacity: 0.22,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.2;
    mainGroup.add(ring2);

    // 4. Small Accent Satellite Nodes on Ring
    const satGeo = new THREE.OctahedronGeometry(0.11, 0);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xc8ff3e });
    const sat1 = new THREE.Mesh(satGeo, satMat);
    sat1.position.set(2.55, 0, 0);
    ring1.add(sat1);

    const sat2 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    );
    sat2.position.set(-2.95, 0, 0);
    ring2.add(sat2);

    // 5. Reactive Ambient Particle Field
    const particleCount = 460;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const c1 = new THREE.Color(0xc8ff3e);
    const c2 = new THREE.Color(0xf4f2ec);
    const c3 = new THREE.Color(0x7b61ff);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 3.2 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i3 + 2] = (Math.random() - 0.5) * 9.0;

      const mix = Math.random();
      const chosen = mix > 0.72 ? c1 : mix > 0.35 ? c2 : c3;
      colors[i3] = chosen.r;
      colors[i3 + 1] = chosen.g;
      colors[i3 + 2] = chosen.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    const limeLight = new THREE.PointLight(0xc8ff3e, 42, 22);
    limeLight.position.set(4, 3, 4);
    scene.add(limeLight);

    const violetLight = new THREE.PointLight(0x7b61ff, 34, 22);
    violetLight.position.set(-4, -3, 3);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight(0x00e5ff, 22, 18);
    cyanLight.position.set(0, 4, -2);
    scene.add(cyanLight);

    // Pointer + Scroll tracking
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;
    let smoothScroll = 0;
    let hoverBoost = 0;

    const onPointerMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;
      smoothScroll += (scrollProgress - smoothScroll) * 0.05;

      const targetBoost = heroHoverRef.current ? 1 : 0;
      hoverBoost += (targetBoost - hoverBoost) * 0.07;

      // Dynamic knot animation
      const speedMult = 1 + hoverBoost * 1.15;
      knotMesh.rotation.x = elapsed * 0.16 * speedMult + smoothScroll * Math.PI * 1.4;
      knotMesh.rotation.y = elapsed * 0.24 * speedMult + mouse.x * 0.65;
      knotMesh.rotation.z = mouse.y * 0.25;

      // Hover flare on wireframe cage
      const cageScale = 1 + hoverBoost * 0.14 + Math.sin(elapsed * 1.6) * 0.025;
      cageMesh.scale.setScalar(cageScale);
      cageMesh.rotation.y = -elapsed * 0.12 - mouse.x * 0.4;
      cageMesh.rotation.x = elapsed * 0.08 + mouse.y * 0.35;
      cageMat.opacity = 0.14 + hoverBoost * 0.24;

      // Rings counter-rotation
      ring1.rotation.z = elapsed * 0.18 + smoothScroll * 2.2;
      ring2.rotation.y = -elapsed * 0.22 - smoothScroll * 1.8;

      // Subtle breathing + scroll drift of master group
      const baseX = getBaseX();
      mainGroup.position.x = baseX - smoothScroll * (window.innerWidth > 960 ? 2.4 : 0) + mouse.x * 0.38;
      mainGroup.position.y =
        0.1 + Math.sin(elapsed * 0.8) * 0.14 + mouse.y * 0.28 + smoothScroll * 0.6;

      // Camera zooms out softly as user scrolls deeper so content stays crisp
      camera.position.z = 7.2 + smoothScroll * 2.8 - hoverBoost * 0.45;
      camera.position.x = mouse.x * 0.3;
      camera.position.y = mouse.y * 0.2;
      camera.lookAt(0, 0, 0);

      // Lights follow pointer
      limeLight.position.x = 3.5 + mouse.x * 4.5;
      limeLight.position.y = 2.5 + mouse.y * 4.0;
      limeLight.intensity = 42 + hoverBoost * 24;

      violetLight.position.x = -3.8 - mouse.x * 3.0;
      violetLight.position.y = -2.5 - mouse.y * 3.0;

      // Particle field drift
      particles.rotation.y = elapsed * 0.03 + mouse.x * 0.1;
      particles.rotation.x = elapsed * 0.015 + smoothScroll * 0.6;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="webgl-bg" aria-hidden="true" />;
}
