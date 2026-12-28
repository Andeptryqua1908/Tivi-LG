import * as THREE from 'three';

export function createPlayer(scene) {
  const root = new THREE.Group();
  root.position.set(0, 0, 2.2);

  // Materials
  const aoDaiRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.45,
    roughness: 0.3
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd7b5, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // --- LEGS (Black silk trousers / quần lụa) ---
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.13, 0.52, 0);
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.52, 10), pantsMat);
  leftLeg.position.y = -0.25;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.13, 0.52, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.52, 10), pantsMat);
  rightLeg.position.y = -0.25;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);

  bodyPivot.add(leftLegPivot, rightLegPivot);

  // --- TORSO & ÁO DÀI PANELS (Tà áo dài đỏ thêu vàng) ---
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.64, 14), aoDaiRedMat);
  torso.position.y = 0.82;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Mandarin collar (Cổ áo dài truyền thống viền vàng)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.1, 14), goldAccentMat);
  collar.position.y = 1.16;
  bodyPivot.add(collar);

  // Golden lucky coin motif on chest
  const motif = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), goldAccentMat);
  motif.position.set(0, 0.92, 0.235);
  bodyPivot.add(motif);

  // Flowing Front & Back Áo Dài Silk Flaps (Tà trước & Tà sau)
  const frontFlap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.04), aoDaiRedMat);
  frontFlap.position.set(0, 0.42, 0.22);
  frontFlap.rotation.x = -0.08;
  frontFlap.castShadow = true;

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.385, 0.05, 0.045), goldAccentMat);
  frontTrim.position.set(0, 0.17, 0.24);

  const backFlap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.04), aoDaiRedMat);
  backFlap.position.set(0, 0.42, -0.22);
  backFlap.rotation.x = 0.08;
  backFlap.castShadow = true;

  bodyPivot.add(frontFlap, frontTrim, backFlap);

  // --- HEAD, CUTE FACE & TRADITIONAL KHĂN ĐÓNG HEADPIECE ---
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.44;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Hair back cap
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairBack.rotation.x = -0.35;
  headGroup.add(hairBack);

  // Festive Red-and-Gold Khăn Đóng (Traditional Tet turban)
  const khanDong = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.068, 10, 22), aoDaiRedMat);
  khanDong.rotation.x = Math.PI / 2 - 0.12;
  khanDong.position.set(0, 0.12, -0.01);
  headGroup.add(khanDong);

  const khanRing = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.022, 8, 22), goldAccentMat);
  khanRing.rotation.x = Math.PI / 2 - 0.12;
  khanRing.position.set(0, 0.145, -0.01);
  headGroup.add(khanRing);

  // Eyes & Rosy Cheeks
  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), hairMat);
    eye.position.set(ex, -0.01, 0.225);
    headGroup.add(eye);

    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.036, 10), blushMat);
    cheek.position.set(ex * 1.45, -0.065, 0.228);
    cheek.rotation.y = ex * 0.9;
    headGroup.add(cheek);
  });

  bodyPivot.add(headGroup);

  // --- ARMS & HANDS HOLD ANCHOR ---
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 1.05, 0);
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.42, 10), aoDaiRedMat);
  leftSleeve.position.y = -0.18;
  leftSleeve.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skinMat);
  leftHand.position.y = -0.41;
  leftArmPivot.add(leftSleeve, leftHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 1.05, 0);
  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.42, 10), aoDaiRedMat);
  rightSleeve.position.y = -0.18;
  rightSleeve.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skinMat);
  rightHand.position.y = -0.41;
  rightArmPivot.add(rightSleeve, rightHand);

  bodyPivot.add(leftArmPivot, rightArmPivot);

  // Anchor right in front of the player's hands where carried trash is displayed!
  const holdAnchor = new THREE.Group();
  holdAnchor.position.set(0, 0.88, 0.52);
  bodyPivot.add(holdAnchor);

  // Subtle footstep ring under player
  const shadowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.39, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42
    })
  );
  shadowRing.rotation.x = -Math.PI / 2;
  shadowRing.position.y = 0.015;
  root.add(shadowRing);

  scene.add(root);

  let walkPhase = 0;
  let currentYaw = 0;

  function updatePlayer(moveVec, isCarrying, obstacles, dt) {
    const speed = isCarrying ? 5.7 : 6.4;
    const isMoving = moveVec.lengthSq() > 0.001;

    if (isMoving) {
      let nextX = root.position.x + moveVec.x * speed * dt;
      let nextZ = root.position.z + moveVec.z * speed * dt;

      // Clamp to courtyard & traditional living room bounds
      nextX = THREE.MathUtils.clamp(nextX, -10.2, 10.2);
      nextZ = THREE.MathUtils.clamp(nextZ, -8.85, 9.8);
      // Side walls of living room when inside house veranda (z < -3.4)
      if (nextZ < -3.4) {
        nextX = THREE.MathUtils.clamp(nextX, -7.05, 7.05);
      }

      // Smooth circular obstacle collision resolution
      const playerRadius = 0.42;
      for (const obs of obstacles) {
        const dx = nextX - obs.x;
        const dz = nextZ - obs.z;
        const dist = Math.hypot(dx, dz);
        const minDist = obs.r + playerRadius;
        if (dist < minDist && dist > 0.0001) {
          const push = (minDist - dist);
          nextX += (dx / dist) * push;
          nextZ += (dz / dist) * push;
        }
      }

      root.position.x = nextX;
      root.position.z = nextZ;

      // Smoothly turn character toward movement direction
      const targetYaw = Math.atan2(moveVec.x, moveVec.z);
      let diff = targetYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentYaw += diff * Math.min(1, dt * 14);
      bodyPivot.rotation.y = currentYaw;

      // Walk cycle animation
      walkPhase += dt * 12;
      const swing = Math.sin(walkPhase) * 0.55;
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      frontFlap.rotation.x = -0.08 - Math.abs(swing) * 0.18;
      backFlap.rotation.x = 0.08 + Math.abs(swing) * 0.18;
      bodyPivot.position.y = Math.abs(Math.sin(walkPhase)) * 0.06;

      if (isCarrying) {
        leftArmPivot.rotation.x = -1.15 + Math.sin(walkPhase * 2) * 0.06;
        rightArmPivot.rotation.x = -1.15 + Math.sin(walkPhase * 2) * 0.06;
        leftArmPivot.rotation.z = -0.18;
        rightArmPivot.rotation.z = 0.18;
      } else {
        leftArmPivot.rotation.x = -swing * 0.75;
        rightArmPivot.rotation.x = swing * 0.75;
        leftArmPivot.rotation.z = 0.08;
        rightArmPivot.rotation.z = -0.08;
      }
    } else {
      // Idle gentle breathing pose
      walkPhase += dt * 2.5;
      leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0, dt * 10);
      rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, 0, dt * 10);
      bodyPivot.position.y = Math.sin(walkPhase) * 0.02;

      if (isCarrying) {
        leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, -1.15, dt * 12);
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -1.15, dt * 12);
        leftArmPivot.rotation.z = -0.18;
        rightArmPivot.rotation.z = 0.18;
      } else {
        leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, 0, dt * 10);
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, 0, dt * 10);
        leftArmPivot.rotation.z = 0.08;
        rightArmPivot.rotation.z = -0.08;
      }
    }

    // Step height adjustment when entering the raised wooden living room (z < -3.3)
    const targetFloorY = root.position.z < -3.3 ? 0.14 : 0.0;
    root.position.y = THREE.MathUtils.lerp(root.position.y, targetFloorY, Math.min(1, dt * 16));
  }

  return {
    root,
    holdAnchor,
    updatePlayer
  };
}
