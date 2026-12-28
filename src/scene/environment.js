import * as THREE from 'three';

function createTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Mortar background
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, 0, 256, 256);

  // 4x4 traditional Vietnamese terracotta courtyard tiles (gạch đỏ Bát Tràng / Hạ Long)
  const size = 64;
  const pad = 3;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const shade = ((x + y) % 2 === 0) ? '#b93822' : '#c7422a';
      ctx.fillStyle = shade;
      ctx.fillRect(x * size + pad, y * size + pad, size - pad * 2, size - pad * 2);

      // Subtle warm highlight
      ctx.strokeStyle = 'rgba(255, 195, 150, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * size + pad + 2, y * size + pad + 2, size - pad * 2 - 4, size - pad * 2 - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5c341d';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    ctx.fillStyle = i % 2 === 0 ? '#683b21' : '#56301a';
    ctx.fillRect(0, y + 1, 256, 30);
    ctx.fillStyle = '#3b1e0e';
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCoupletTexture(lines) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Festive crimson silk background
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 160, 640);

  // Double golden border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 140, 620);
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 120, 600);

  // Gold calligraphy text stacked vertically
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const step = 540 / lines.length;
  lines.forEach((word, idx) => {
    const y = 65 + idx * step + step * 0.35;
    // Decorative diamond behind word
    ctx.save();
    ctx.translate(80, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.fillRect(-26, -26, 52, 52);
    ctx.restore();

    ctx.fillStyle = '#fde047';
    ctx.fillText(word, 80, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 640, 180);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 620, 160);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHÚC MỪNG NĂM MỚI', 320, 82);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('TẾT XANH • GIẢM NHIỆT HÀNH TINH', 320, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEnvironment(scene) {
  const envGroup = new THREE.Group();
  const obstacles = []; // { x, z, r } circular colliders for pillars, table, tree, bins
  const lanterns = [];
  const maiBlossoms = [];

  // --- 1. LIGHTING & SKY ---
  const ambientLight = new THREE.AmbientLight(0xffeedd, 0.85);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xffe4b5, 0x7c2d12, 0.65);
  scene.add(hemiLight);

  const isMobileGPU =
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900);

  const sunLight = new THREE.DirectionalLight(0xffd28a, 1.35);
  sunLight.position.set(12, 18, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = isMobileGPU ? 1024 : 2048;
  sunLight.shadow.mapSize.height = isMobileGPU ? 1024 : 2048;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 50;
  const d = 15;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Warm interior living room point light
  const houseWarmLight = new THREE.PointLight(0xffaa44, 1.5, 16);
  houseWarmLight.position.set(0, 3.4, -6.0);
  scene.add(houseWarmLight);

  // --- 2. RED-TILE COURTYARD & OUTER GROUND ---
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x293222, roughness: 1 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.05;
  envGroup.add(outerGround);

  const courtyardGeo = new THREE.BoxGeometry(24, 0.12, 22);
  const courtyardMat = new THREE.MeshStandardMaterial({
    map: createTileTexture(),
    roughness: 0.72
  });
  const courtyard = new THREE.Mesh(courtyardGeo, courtyardMat);
  courtyard.position.set(0, -0.06, 0.5);
  courtyard.receiveShadow = true;
  envGroup.add(courtyard);

  // --- 3. TRADITIONAL VIETNAMESE WOODEN LIVING ROOM (North Side: z = -9.5 to -3.5) ---
  const woodFloorMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.55
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
  const wallWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b3416, roughness: 0.7 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.5,
    roughness: 0.3
  });

  // Slightly raised veranda platform (0.14m high so player steps right onto it smoothly)
  const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.14, 6.4), woodFloorMat);
  houseFloor.position.set(0, 0.07, -6.5);
  houseFloor.receiveShadow = true;
  envGroup.add(houseFloor);

  // Back wooden wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(15.5, 4.4, 0.35), wallWoodMat);
  backWall.position.set(0, 2.2, -9.55);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  envGroup.add(backWall);

  // Side partial wooden screens
  [-7.6, 7.6].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 6.2), wallWoodMat);
    sideWall.position.set(sx, 2.1, -6.5);
    sideWall.castShadow = true;
    envGroup.add(sideWall);
  });

  // Festive Horizontal Banner on back wall ("CHÚC MỪNG NĂM MỚI")
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.5, 0.08),
    new THREE.MeshStandardMaterial({ map: createBannerTexture(), roughness: 0.4 })
  );
  banner.position.set(0, 3.05, -9.32);
  envGroup.add(banner);

  // Four Main Wooden Pillars (Cột gỗ lim) along front veranda + Red Couplets (Câu Đối Đỏ)
  const pillarXPositions = [-6.8, -2.6, 2.6, 6.8];
  const coupletLeftTex = createCoupletTexture(['TẾT', 'XANH', 'NHÀ', 'SẠCH', 'XUÂN', 'VUI']);
  const coupletRightTex = createCoupletTexture(['GIẢM', 'NHIỆT', 'TRÁI', 'ĐẤT', 'PHÚC', 'ĐẦY']);

  pillarXPositions.forEach((px, index) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 4.3, 16), darkWoodMat);
    pillar.position.set(px, 2.15, -3.55);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    envGroup.add(pillar);

    const baseStone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.38, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.8 })
    );
    baseStone.position.set(px, 0.11, -3.55);
    envGroup.add(baseStone);

    obstacles.push({ x: px, z: -3.55, r: 0.55 });

    // Attach Red Couplets (Câu đối đỏ) to the two central pillars!
    if (index === 1 || index === 2) {
      const tex = index === 1 ? coupletLeftTex : coupletRightTex;
      const scroll = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 2.35, 0.04),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
      );
      scroll.position.set(px, 2.25, -3.27);
      envGroup.add(scroll);

      // Gold scroll rods top & bottom
      [-1.2, 1.2].forEach((ry) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), goldTrimMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(px, 2.25 + ry, -3.26);
        envGroup.add(rod);
      });
    }
  });

  // Traditional Sloped Red-Tile Roof Eaves (Mái ngói đỏ)
  const roofEave = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.25, 3.2), roofTileMat);
  roofEave.position.set(0, 4.45, -3.4);
  roofEave.rotation.x = 0.28;
  roofEave.castShadow = true;
  envGroup.add(roofEave);

  const roofTop = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.3, 5.2), roofTileMat);
  roofTop.position.set(0, 5.05, -7.1);
  roofTop.rotation.x = 0.12;
  envGroup.add(roofTop);

  // Gold ridge trim
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(16.85, 0.12, 0.14), goldTrimMat);
  roofTrim.position.set(0, 4.02, -1.9);
  envGroup.add(roofTrim);

  // --- 4. TEA TABLE WITH BÁNH CHƯNG & FRUIT TRAY (Mâm Ngũ Quả) ---
  const teaGroup = new THREE.Group();
  teaGroup.position.set(0, 0.14, -6.7);

  // Table top & 4 carved legs
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 1.5), darkWoodMat);
  tableTop.position.y = 0.68;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  teaGroup.add(tableTop);

  [[-1.15, -0.6], [1.15, -0.6], [-1.15, 0.6], [1.15, 0.6]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.14), darkWoodMat);
    leg.position.set(lx, 0.34, lz);
    leg.castShadow = true;
    teaGroup.add(leg);
  });

  // Two wooden benches
  [-1.15, 1.15].forEach((bz) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.38, 0.42), darkWoodMat);
    bench.position.set(0, 0.19, bz);
    bench.castShadow = true;
    teaGroup.add(bench);
  });

  // 3D BÁNH CHƯNG on a red plate!
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
  const bcPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.05, 18), plateMat);
  bcPlate.position.set(-0.68, 0.77, 0.05);
  teaGroup.add(bcPlate);

  const banhChung = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.13, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.6 })
  );
  banhChung.position.set(-0.68, 0.85, 0.05);
  banhChung.castShadow = true;
  teaGroup.add(banhChung);

  // Ivory bamboo strings (lạt buộc bánh chưng)
  const latMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  [-0.1, 0.1].forEach((offset) => {
    const lat1 = new THREE.Mesh(new THREE.BoxGeometry(0.435, 0.14, 0.025), latMat);
    lat1.position.set(-0.68, 0.85, 0.05 + offset);
    const lat2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.435), latMat);
    lat2.position.set(-0.68 + offset, 0.85, 0.05);
    teaGroup.add(lat1, lat2);
  });

  // 3D FRUIT TRAY (Mâm Ngũ Quả)
  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.3, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.4, roughness: 0.35 })
  );
  tray.position.set(0.65, 0.79, 0);
  teaGroup.add(tray);

  // Pomelo (bưởi vàng), tangerines (quýt), custard apple (mãng cầu), red apple/persimmon
  const pomelo = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 })
  );
  pomelo.position.set(0.65, 0.96, 0);
  teaGroup.add(pomelo);

  const fruitColors = [0xf97316, 0xef4444, 0xfacc15, 0x22c55e, 0xfb923c];
  fruitColors.forEach((fc, idx) => {
    const ang = (idx / fruitColors.length) * Math.PI * 2;
    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.4 })
    );
    fruit.position.set(0.65 + Math.cos(ang) * 0.22, 0.88, Math.sin(ang) * 0.22);
    teaGroup.add(fruit);
  });

  // Ceramic Teapot & Cups in center
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.25 });
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), ceramicMat);
  teapot.position.set(0, 0.86, -0.08);
  teaGroup.add(teapot);
  [-0.18, 0, 0.18].forEach((cx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), ceramicMat);
    cup.position.set(cx, 0.785, 0.22);
    teaGroup.add(cup);
  });

  envGroup.add(teaGroup);
  obstacles.push({ x: -0.75, z: -6.7, r: 1.35 });
  obstacles.push({ x: 0.75, z: -6.7, r: 1.35 });

  // --- 5. YELLOW APRICOT BLOSSOM TREE (CÂY MAI VÀNG RỰC RỠ) ---
  const maiGroup = new THREE.Group();
  maiGroup.position.set(-6.2, 0, 1.4);

  // Ornate ceramic pot
  const potMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.35 });
  const potRimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.35 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.62, 0.82, 18), potMat);
  pot.position.y = 0.41;
  pot.castShadow = true;
  maiGroup.add(pot);

  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 10, 24), potRimMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.82;
  maiGroup.add(potRim);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x3f2312, roughness: 1 })
  );
  soil.position.y = 0.79;
  maiGroup.add(soil);

  // Gnarled trunk & branches
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.7, 10), trunkMat);
  trunk.position.y = 1.55;
  trunk.rotation.z = -0.08;
  trunk.castShadow = true;
  maiGroup.add(trunk);

  const branchSpecs = [
    { pos: [0.45, 2.5, 0.2], rot: [0.2, 0, -0.58], len: 1.5 },
    { pos: [-0.45, 2.45, -0.2], rot: [-0.25, 0, 0.55], len: 1.45 },
    { pos: [0.15, 2.75, -0.45], rot: [-0.55, 0, -0.2], len: 1.35 },
    { pos: [-0.2, 2.65, 0.48], rot: [0.55, 0, 0.25], len: 1.35 },
    { pos: [0.0, 3.15, 0.0], rot: [0.08, 0, -0.1], len: 1.2 }
  ];

  const maiPetalMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.3
  });
  const budMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.5 });
  const lixiMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.25
  });

  branchSpecs.forEach((b, bIdx) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, b.len, 8), trunkMat);
    br.position.set(...b.pos);
    br.rotation.set(...b.rot);
    br.castShadow = true;
    maiGroup.add(br);

    // Clusters of glowing yellow Mai blossoms around each branch!
    for (let i = 0; i < 14; i++) {
      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.03, 0), maiPetalMat);
      const spread = 0.75;
      blossom.position.set(
        b.pos[0] + (Math.random() - 0.5) * spread * 1.6,
        b.pos[1] + 0.2 + (Math.random() - 0.3) * spread * 1.3,
        b.pos[2] + (Math.random() - 0.5) * spread * 1.6
      );
      blossom.castShadow = true;
      maiGroup.add(blossom);
      maiBlossoms.push(blossom);
    }

    // Fresh spring leaf buds
    for (let j = 0; j < 4; j++) {
      const bud = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), budMat);
      bud.position.set(
        b.pos[0] + (Math.random() - 0.5) * 0.9,
        b.pos[1] + 0.25 + (Math.random() - 0.4) * 0.8,
        b.pos[2] + (Math.random() - 0.5) * 0.9
      );
      maiGroup.add(bud);
    }

    // Hanging lucky Red Envelopes (Bao Lì Xì) on the Mai tree!
    const lixi = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.02), lixiMat);
    lixi.position.set(b.pos[0] * 1.25, b.pos[1] - 0.15, b.pos[2] * 1.25);
    maiGroup.add(lixi);
    lanterns.push({ mesh: lixi, phase: bIdx * 1.1, amp: 0.14 });
  });

  // Dedicated golden point light inside the Mai tree canopy
  const maiLight = new THREE.PointLight(0xffd700, 0.8, 9);
  maiLight.position.set(-6.2, 3.1, 1.4);
  scene.add(maiLight);

  envGroup.add(maiGroup);
  obstacles.push({ x: -6.2, z: 1.4, r: 1.15 });

  // --- 6. SWAYING RED LANTERNS (ĐÈN LỒNG ĐỎ) ---
  const lanternBodyMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.55,
    roughness: 0.35
  });

  const lanternPositions = [
    [-4.7, 3.85, -2.1],
    [0.0, 3.85, -2.1],
    [4.7, 3.85, -2.1],
    [-8.6, 3.5, 2.2],
    [8.6, 3.5, 2.2],
    [8.6, 3.5, -2.2]
  ];

  // Decorative wooden lantern posts in courtyard corners
  [[-8.6, 2.2], [8.6, 2.2], [8.6, -2.2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.8, 10), darkWoodMat);
    post.position.set(px, 1.9, pz);
    post.castShadow = true;
    envGroup.add(post);
    obstacles.push({ x: px, z: pz, r: 0.32 });
  });

  lanternPositions.forEach(([lx, ly, lz], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), goldTrimMat);
    cord.position.y = -0.17;
    pivot.add(cord);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), lanternBodyMat);
    globe.scale.set(1, 0.85, 1);
    globe.position.y = -0.52;
    pivot.add(globe);

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.08, 12), goldTrimMat);
    capTop.position.y = -0.26;
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.08, 12), goldTrimMat);
    capBot.position.y = -0.78;
    pivot.add(capTop, capBot);

    const tassel = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
    );
    tassel.rotation.x = Math.PI;
    tassel.position.y = -0.96;
    pivot.add(tassel);

    envGroup.add(pivot);
    lanterns.push({ mesh: pivot, phase: idx * 0.95, amp: 0.09 });
  });

  // --- 7. COURTYARD LOW BRICK GARDEN WALL & KUMQUAT POTS (Cây Quất Tết) ---
  const brickWallMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 });
  const capWallMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });

  const walls = [
    { pos: [0, 0.42, 10.6], size: [22.4, 0.84, 0.45] },
    { pos: [-11.0, 0.42, 0.6], size: [0.45, 0.84, 20.4] },
    { pos: [11.0, 0.42, 0.6], size: [0.45, 0.84, 20.4] }
  ];
  walls.forEach((w) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...w.size), brickWallMat);
    m.position.set(...w.pos);
    m.castShadow = true;
    m.receiveShadow = true;
    envGroup.add(m);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(w.size[0] + 0.08, 0.1, w.size[2] + 0.08),
      capWallMat
    );
    cap.position.set(w.pos[0], w.pos[1] + 0.45, w.pos[2]);
    envGroup.add(cap);
  });

  // Two decorative Kumquat pots (Cây quất vàng) near entrance steps
  [[-9.4, 8.8], [9.4, 8.8]].forEach(([kx, kz]) => {
    const kGroup = new THREE.Group();
    kGroup.position.set(kx, 0, kz);
    const kPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.34, 0.55, 14),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
    );
    kPot.position.y = 0.27;
    kGroup.add(kPot);

    const foliage = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.45, 12),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
    );
    foliage.position.y = 1.2;
    foliage.castShadow = true;
    kGroup.add(foliage);

    for (let f = 0; f < 10; f++) {
      const ang = (f / 10) * Math.PI * 2;
      const h = 0.78 + (f % 3) * 0.28;
      const rad = 0.48 - (f % 3) * 0.11;
      const kumquat = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.2 })
      );
      kumquat.position.set(Math.cos(ang) * rad, h, Math.sin(ang) * rad);
      kGroup.add(kumquat);
    }

    envGroup.add(kGroup);
    obstacles.push({ x: kx, z: kz, r: 0.68 });
  });

  scene.add(envGroup);

  // Dynamic atmosphere updater called every frame
  const smogSky = new THREE.Color(0x4a3b34);
  const startSky = new THREE.Color(0x2a1f2d);
  const festiveSky = new THREE.Color(0x161b3d);

  function updateAtmosphere(cleanProgress, globalTemp, time) {
    // 1. Gently sway red lanterns and lucky envelopes
    lanterns.forEach((item) => {
      item.mesh.rotation.z = Math.sin(time * 2.1 + item.phase) * item.amp;
      item.mesh.rotation.x = Math.cos(time * 1.6 + item.phase) * (item.amp * 0.5);
    });

    // 2. Make Mai tree bloom brighter & fuller as cleanProgress goes from 0 -> 1
    const bloomScale = 0.88 + cleanProgress * 0.34;
    maiPetalMat.emissiveIntensity = 0.25 + cleanProgress * 0.85;
    maiLight.intensity = 0.6 + cleanProgress * 2.2;
    maiBlossoms.forEach((b, idx) => {
      const pulse = 1 + Math.sin(time * 3 + idx) * 0.04 * cleanProgress;
      b.scale.setScalar(bloomScale * pulse);
    });

    // 3. Brighten festive lighting as house & courtyard get cleaner
    lanternBodyMat.emissiveIntensity = 0.45 + cleanProgress * 0.75;
    houseWarmLight.intensity = 1.3 + cleanProgress * 1.4;
    sunLight.intensity = 1.15 + cleanProgress * 0.55;
    ambientLight.intensity = 0.75 + cleanProgress * 0.35;

    // 4. Sky & Fog react to both Clean Progress and Global Temperature (1.5°C baseline)
    const heatStress = THREE.MathUtils.clamp((globalTemp - 1.5) / 1.0, 0, 1);
    const baseSky = startSky.clone().lerp(festiveSky, cleanProgress);
    baseSky.lerp(smogSky, heatStress * 0.65);

    scene.background = baseSky;
    if (scene.fog) {
      scene.fog.color.copy(baseSky);
      scene.fog.near = 22 + cleanProgress * 10 - heatStress * 6;
      scene.fog.far = 52 + cleanProgress * 16 - heatStress * 10;
    }
  }

  return {
    envGroup,
    obstacles,
    updateAtmosphere
  };
}
