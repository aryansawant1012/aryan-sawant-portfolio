import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function SceneCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.15, 7.6);

    // Signature MoncyDev obsidian lighting: soft lavender + subtle teal rim
    const ambient = new THREE.AmbientLight('#f3e8ff', 0.44);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.0);
    keyLight.position.set(3.8, 5.2, 5.5);
    scene.add(keyLight);

    const rimViolet = new THREE.PointLight('#c2a4ff', 30, 22);
    rimViolet.position.set(-4.0, 2.2, 3.0);
    scene.add(rimViolet);

    const rimTeal = new THREE.PointLight('#5eead4', 22, 20);
    rimTeal.position.set(4.4, -1.6, 3.0);
    scene.add(rimTeal);

    // --- Floating 3D Companion Bot ---
    const botRoot = new THREE.Group();
    scene.add(botRoot);
    const bodyBobGroup = new THREE.Group();
    botRoot.add(bodyBobGroup);

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#eae5f0'),
      metalness: 0.16,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 0.7,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [150, 480],
    });

    const darkMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1c1624'),
      metalness: 0.74,
      roughness: 0.28,
      clearcoat: 0.5,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#07040a'),
      metalness: 0.22,
      roughness: 0.04,
      clearcoat: 1.0,
      reflectivity: 1.0,
    });

    const glowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2d4ff'),
      emissive: new THREE.Color('#c2a4ff'),
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.1,
    });

    const glowRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#5eead4'),
      transparent: true,
      opacity: 0.55,
    });

    const disposables: (THREE.BufferGeometry | THREE.Material)[] = [
      shellMat,
      darkMetalMat,
      visorMat,
      glowMat,
      glowRingMat,
    ];

    // Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.82, 0);
    bodyBobGroup.add(headGroup);

    const headGeom = new THREE.SphereGeometry(0.95, 64, 48);
    headGeom.scale(1.16, 0.88, 0.96);
    headGroup.add(new THREE.Mesh(headGeom, shellMat));
    disposables.push(headGeom);

    const visorGeom = new THREE.SphereGeometry(
      0.84,
      56,
      40,
      -Math.PI * 0.42,
      Math.PI * 0.84,
      Math.PI * 0.26,
      Math.PI * 0.48
    );
    visorGeom.scale(1.1, 0.82, 0.94);
    const visorMesh = new THREE.Mesh(visorGeom, visorMat);
    visorMesh.rotation.y = Math.PI * 0.5;
    visorMesh.position.set(0, 0.02, 0.14);
    headGroup.add(visorMesh);
    disposables.push(visorGeom);

    // Eyes
    const eyeGeom = new THREE.CapsuleGeometry(0.11, 0.14, 10, 20);
    const leftEye = new THREE.Mesh(eyeGeom, glowMat);
    leftEye.position.set(-0.34, 0.06, 0.93);
    leftEye.rotation.y = -0.18;
    const rightEye = new THREE.Mesh(eyeGeom, glowMat);
    rightEye.position.set(0.34, 0.06, 0.93);
    rightEye.rotation.y = 0.18;
    headGroup.add(leftEye, rightEye);
    disposables.push(eyeGeom);

    // Smile
    const smileGeom = new THREE.TorusGeometry(0.16, 0.024, 12, 32, Math.PI * 0.82);
    const smileMesh = new THREE.Mesh(smileGeom, glowMat);
    smileMesh.position.set(0, -0.16, 0.91);
    smileMesh.rotation.z = Math.PI + Math.PI * 0.09;
    headGroup.add(smileMesh);
    disposables.push(smileGeom);

    // Ears
    const earPodGeom = new THREE.CylinderGeometry(0.27, 0.27, 0.18, 36);
    earPodGeom.rotateZ(Math.PI * 0.5);
    const earRingGeom = new THREE.TorusGeometry(0.2, 0.026, 12, 36);
    earRingGeom.rotateY(Math.PI * 0.5);
    disposables.push(earPodGeom, earRingGeom);
    [-1.12, 1.12].forEach((xPos) => {
      const pod = new THREE.Mesh(earPodGeom, darkMetalMat);
      pod.position.set(xPos, 0, 0);
      headGroup.add(pod);
      const ring = new THREE.Mesh(earRingGeom, glowMat);
      ring.position.set(xPos + (xPos > 0 ? 0.09 : -0.09), 0, 0);
      headGroup.add(ring);
    });

    // Antenna
    const antennaStemGeom = new THREE.CylinderGeometry(0.036, 0.055, 0.48, 20);
    const antennaStem = new THREE.Mesh(antennaStemGeom, darkMetalMat);
    antennaStem.position.set(0, 1.0, 0);
    headGroup.add(antennaStem);
    const antennaBulbGeom = new THREE.SphereGeometry(0.14, 32, 32);
    const antennaBulb = new THREE.Mesh(antennaBulbGeom, glowMat);
    antennaBulb.position.set(0, 1.28, 0);
    headGroup.add(antennaBulb);
    disposables.push(antennaStemGeom, antennaBulbGeom);

    // Neck & Torso
    const neckGeom = new THREE.CylinderGeometry(0.32, 0.38, 0.22, 32);
    const neckMesh = new THREE.Mesh(neckGeom, darkMetalMat);
    neckMesh.position.set(0, 0.04, 0);
    bodyBobGroup.add(neckMesh);

    const torsoGeom = new THREE.SphereGeometry(0.76, 56, 44);
    torsoGeom.scale(0.95, 1.02, 0.82);
    const torsoMesh = new THREE.Mesh(torsoGeom, shellMat);
    torsoMesh.position.set(0, -0.68, 0);
    bodyBobGroup.add(torsoMesh);

    const chestPlateGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 36);
    chestPlateGeom.rotateX(Math.PI * 0.5);
    const chestPlate = new THREE.Mesh(chestPlateGeom, darkMetalMat);
    chestPlate.position.set(0, -0.58, 0.59);
    bodyBobGroup.add(chestPlate);

    const chestCoreGeom = new THREE.TorusGeometry(0.14, 0.032, 16, 40);
    const chestCore = new THREE.Mesh(chestCoreGeom, glowMat);
    chestCore.position.set(0, -0.58, 0.64);
    bodyBobGroup.add(chestCore);

    const chestDotGeom = new THREE.SphereGeometry(0.065, 20, 20);
    const chestDot = new THREE.Mesh(chestDotGeom, glowMat);
    chestDot.position.set(0, -0.58, 0.64);
    bodyBobGroup.add(chestDot);
    disposables.push(neckGeom, torsoGeom, chestPlateGeom, chestCoreGeom, chestDotGeom);

    // Floating hands
    const handGeom = new THREE.CapsuleGeometry(0.18, 0.34, 16, 24);
    const cuffGeom = new THREE.TorusGeometry(0.185, 0.025, 12, 28);
    cuffGeom.rotateX(Math.PI * 0.5);
    disposables.push(handGeom, cuffGeom);

    const leftHandGroup = new THREE.Group();
    leftHandGroup.position.set(-1.18, -0.65, 0.14);
    const leftHand = new THREE.Mesh(handGeom, shellMat);
    const leftCuff = new THREE.Mesh(cuffGeom, glowMat);
    leftCuff.position.set(0, 0.1, 0);
    leftHandGroup.add(leftHand, leftCuff);
    bodyBobGroup.add(leftHandGroup);

    const rightHandGroup = new THREE.Group();
    rightHandGroup.position.set(1.18, -0.55, 0.2);
    const rightHand = new THREE.Mesh(handGeom, shellMat);
    const rightCuff = new THREE.Mesh(cuffGeom, glowMat);
    rightCuff.position.set(0, 0.1, 0);
    rightHandGroup.add(rightHand, rightCuff);
    bodyBobGroup.add(rightHandGroup);

    // Hover ring
    const hoverRingOuterGeom = new THREE.TorusGeometry(0.62, 0.024, 16, 64);
    hoverRingOuterGeom.rotateX(Math.PI * 0.5);
    const hoverRingOuter = new THREE.Mesh(hoverRingOuterGeom, glowMat);
    hoverRingOuter.position.set(0, -1.62, 0);
    bodyBobGroup.add(hoverRingOuter);

    const hoverRingInnerGeom = new THREE.TorusGeometry(0.4, 0.016, 12, 48);
    hoverRingInnerGeom.rotateX(Math.PI * 0.5);
    const hoverRingInner = new THREE.Mesh(hoverRingInnerGeom, glowRingMat);
    hoverRingInner.position.set(0, -1.78, 0);
    bodyBobGroup.add(hoverRingInner);
    disposables.push(hoverRingOuterGeom, hoverRingInnerGeom);

    // Subtle tilted halo ring behind bot
    const orbitRingGeom = new THREE.TorusGeometry(2.1, 0.014, 12, 120);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#c2a4ff'),
      transparent: true,
      opacity: 0.26,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeom, orbitRingMat);
    orbitRing.rotation.x = Math.PI * 0.36;
    orbitRing.rotation.y = Math.PI * 0.14;
    botRoot.add(orbitRing);
    disposables.push(orbitRingGeom, orbitRingMat);

    // Ambient dust particles
    const particleCount = 130;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2.5;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color('#c2a4ff'),
      size: 0.038,
      transparent: true,
      opacity: 0.36,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);
    disposables.push(pGeom, pMat);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = true;
    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    let rafId = 0;
    const clock = new THREE.Clock();
    let nextBlink = 2.6;
    let blinkTimer = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const isNarrow = container.clientWidth < 900;

      // Smooth scroll progress (0 = top hero, 1 = about, >1.5 = fades gracefully behind work/career)
      const vh = Math.max(window.innerHeight, 1);
      const sp = window.scrollY / vh;

      const damp = Math.min(1, dt * 3.6);
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5.0);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5.0);

      // Hero -> centered; About -> left/center balance; Later -> soft drifting backdrop
      let targetX = 0;
      let targetY = isNarrow ? 0.35 : -0.1;
      let targetZ = 0;
      let targetScale = isNarrow ? 0.62 : 0.88;
      let targetRotY = 0;
      let targetOpacity = 1;

      if (sp < 0.7) {
        const k = Math.max(0, sp / 0.7);
        targetX = THREE.MathUtils.lerp(0, isNarrow ? 0 : -2.15, k);
        targetY = THREE.MathUtils.lerp(isNarrow ? 0.2 : -0.1, 0.05, k);
        targetScale = THREE.MathUtils.lerp(isNarrow ? 0.62 : 0.9, isNarrow ? 0.5 : 0.78, k);
        targetRotY = THREE.MathUtils.lerp(0, 0.38, k);
      } else if (sp < 1.6) {
        const k = (sp - 0.7) / 0.9;
        targetX = THREE.MathUtils.lerp(isNarrow ? 0 : -2.15, isNarrow ? 0 : 2.35, k);
        targetY = THREE.MathUtils.lerp(0.05, 0.35, k);
        targetZ = THREE.MathUtils.lerp(0, -1.8, k);
        targetScale = THREE.MathUtils.lerp(isNarrow ? 0.5 : 0.78, 0.52, k);
        targetRotY = THREE.MathUtils.lerp(0.38, -0.35, k);
        targetOpacity = THREE.MathUtils.lerp(1, 0.38, k);
      } else {
        targetX = isNarrow ? 0 : 2.4;
        targetY = 0.5;
        targetZ = -2.8;
        targetScale = 0.42;
        targetRotY = -0.2;
        targetOpacity = 0.18;
      }

      container.style.opacity = String(
        THREE.MathUtils.lerp(Number(container.style.opacity || 1), targetOpacity, damp)
      );

      botRoot.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), damp);
      botRoot.rotation.y += (targetRotY + pointer.x * 0.12 - botRoot.rotation.y) * damp;
      const nextScale = THREE.MathUtils.lerp(botRoot.scale.x, targetScale, damp);
      botRoot.scale.setScalar(nextScale);

      bodyBobGroup.position.y = Math.sin(t * 2.1) * 0.13;
      bodyBobGroup.rotation.z = Math.sin(t * 1.1) * 0.032;

      headGroup.rotation.y += (pointer.x * 0.34 - headGroup.rotation.y) * Math.min(1, dt * 6);
      headGroup.rotation.x += (-pointer.y * 0.22 - headGroup.rotation.x) * Math.min(1, dt * 6);

      // Blinking
      nextBlink -= dt;
      if (nextBlink <= 0) {
        blinkTimer = 0.16;
        nextBlink = 2.4 + Math.random() * 3.0;
      }
      if (blinkTimer > 0) {
        blinkTimer -= dt;
        const p = Math.sin((blinkTimer / 0.16) * Math.PI);
        const sy = Math.max(0.1, 1 - p * 0.92);
        leftEye.scale.y = sy;
        rightEye.scale.y = sy;
      } else {
        leftEye.scale.y = THREE.MathUtils.lerp(leftEye.scale.y, 1, 0.3);
        rightEye.scale.y = THREE.MathUtils.lerp(rightEye.scale.y, 1, 0.3);
      }

      // Friendly wave near top
      rightHandGroup.position.y = -0.35 + Math.sin(t * 2.8) * 0.12;
      rightHandGroup.rotation.z = -0.45 + Math.sin(t * 4.2) * 0.22;
      leftHandGroup.position.y = -0.65 + Math.sin(t * 2.4 + Math.PI) * 0.08;
      leftHandGroup.rotation.z = 0.12 + Math.cos(t * 1.8) * 0.06;

      const pulse = 1 + Math.sin(t * 4.0) * 0.06;
      hoverRingOuter.scale.set(pulse, 1, pulse);
      hoverRingInner.scale.set(1.1 - (pulse - 1) * 0.5, 1, 1.1 - (pulse - 1) * 0.5);
      antennaBulb.scale.setScalar(0.94 + Math.sin(t * 3.4) * 0.1);
      orbitRing.rotation.z = t * 0.22;

      particles.rotation.y = t * 0.02 + pointer.x * 0.04;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none transition-opacity duration-300"
    />
  );
}
