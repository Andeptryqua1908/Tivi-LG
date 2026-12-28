import * as THREE from 'three';

export const BIN_TYPES = {
  ORGANIC: 'ORGANIC',
  RECYCLE: 'RECYCLE',
  HAZARDOUS: 'HAZARDOUS'
};

export const TRASH_CATALOG = [
  // --- ORGANIC (Hữu cơ) ---
  {
    typeId: 'banana_leaves',
    nameEN: 'Banana & Dong Leaves',
    nameVI: 'Lá dong gói bánh chưng',
    category: BIN_TYPES.ORGANIC,
    tip: 'Compost into organic fertilizer to prevent landfill methane!'
  },
  {
    typeId: 'tangerine_peels',
    nameEN: 'Tangerine Peels',
    nameVI: 'Vỏ quýt Tết',
    category: BIN_TYPES.ORGANIC,
    tip: 'Citrus peels decompose naturally in the green organic bin.'
  },
  {
    typeId: 'melon_seeds',
    nameEN: 'Melon Seed Shells',
    nameVI: 'Vỏ hạt dưa & cuống hoa quả',
    category: BIN_TYPES.ORGANIC,
    tip: 'Organic food scraps belong in the green bin for composting.'
  },
  {
    typeId: 'wilted_marigold',
    nameEN: 'Wilted Tet Flowers',
    nameVI: 'Hoa cúc / vạn thọ héo',
    category: BIN_TYPES.ORGANIC,
    tip: 'Wilted flowers can be composted instead of sent to landfills.'
  },

  // --- RECYCLE (Tái chế) ---
  {
    typeId: 'plastic_bottle',
    nameEN: 'Empty Plastic Bottle',
    nameVI: 'Chai nhựa rỗng',
    category: BIN_TYPES.RECYCLE,
    tip: 'Recycling plastic saves fossil fuels and cuts your carbon footprint!'
  },
  {
    typeId: 'soda_can',
    nameEN: 'Aluminum Soda Can',
    nameVI: 'Vỏ lon nước ngọt',
    category: BIN_TYPES.RECYCLE,
    tip: 'Recycling aluminum uses 95% less energy than making new cans!'
  },
  {
    typeId: 'gift_box',
    nameEN: 'Cardboard Tet Gift Box',
    nameVI: 'Hộp giấy quà Tết',
    category: BIN_TYPES.RECYCLE,
    tip: 'Recycling paper & cardboard helps reduce deforestation.'
  },
  {
    typeId: 'old_newspaper',
    nameEN: 'Old Wrapping Paper',
    nameVI: 'Giấy gói quà & báo cũ',
    category: BIN_TYPES.RECYCLE,
    tip: 'Clean paper products go into the blue recycle bin.'
  },

  // --- HAZARDOUS / POLLUTANTS (Độc hại) ---
  {
    typeId: 'coal_briquette',
    nameEN: 'Used Coal Briquette',
    nameVI: 'Than tổ ong đã đốt',
    category: BIN_TYPES.HAZARDOUS,
    tip: 'Coal briquettes emit toxic CO, CO2, and heat-trapping black soot!'
  },
  {
    typeId: 'old_batteries',
    nameEN: 'Old Leaking Batteries',
    nameVI: 'Pin cũ độc hại',
    category: BIN_TYPES.HAZARDOUS,
    tip: 'Batteries contain heavy metals and must be handled as hazardous waste.'
  },
  {
    typeId: 'dirty_plastic_bag',
    nameEN: 'Chemical-Stained Nylon Bag',
    nameVI: 'Túi nilon bẩn dính dầu/hóa chất',
    category: BIN_TYPES.HAZARDOUS,
    tip: 'Never burn dirty plastic bags—they release toxic dioxins and soot!'
  },
  {
    typeId: 'spray_can',
    nameEN: 'Empty Bug Spray Can',
    nameVI: 'Bình xịt hóa chất hết',
    category: BIN_TYPES.HAZARDOUS,
    tip: 'Pressurized chemical cans belong in the red hazardous bin.'
  }
];

export function createTrashMesh(typeId, isQuizItem = false) {
  const group = new THREE.Group();

  switch (typeId) {
    case 'banana_leaves': {
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d7a31, roughness: 0.65 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa1, roughness: 0.8 });
      for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.24), leafMat);
        leaf.position.set(0, 0.05 + i * 0.045, (i - 1) * 0.04);
        leaf.rotation.y = (i - 1) * 0.22;
        leaf.rotation.z = (i - 1) * 0.06;
        leaf.castShadow = true;
        group.add(leaf);
      }
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 16), tieMat);
      tie.rotation.y = Math.PI / 2;
      tie.position.y = 0.1;
      group.add(tie);
      break;
    }

    case 'tangerine_peels': {
      const peelMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
      const pithMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 0.9, 0, Math.PI * 0.55), peelMat);
        seg.position.set(Math.cos(angle) * 0.12, 0.08, Math.sin(angle) * 0.12);
        seg.rotation.set(0.4, angle, 0.3);
        seg.castShadow = true;
        group.add(seg);
      }
      const center = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09), pithMat);
      center.position.y = 0.08;
      group.add(center);
      break;
    }

    case 'melon_seeds': {
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8 });
      const seedRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
      const stemGreen = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.7 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.04, 12), plateMat);
      base.position.y = 0.02;
      group.add(base);
      for (let i = 0; i < 9; i++) {
        const seed = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 6), i % 3 === 0 ? stemGreen : seedRed);
        seed.position.set((Math.random() - 0.5) * 0.26, 0.06, (Math.random() - 0.5) * 0.26);
        seed.rotation.set(Math.PI / 2, Math.random() * Math.PI, 0.2);
        seed.castShadow = true;
        group.add(seed);
      }
      break;
    }

    case 'wilted_marigold': {
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.8 });
      const flowerMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
      for (let i = 0; i < 3; i++) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 6), stemMat);
        stem.rotation.z = Math.PI / 2 - 0.2;
        stem.rotation.y = (i - 1) * 0.35;
        stem.position.set(0, 0.07, (i - 1) * 0.07);
        group.add(stem);

        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1), flowerMat);
        bloom.position.set(0.18, 0.11, (i - 1) * 0.12);
        bloom.castShadow = true;
        group.add(bloom);
      }
      break;
    }

    case 'plastic_bottle': {
      const bottleMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        roughness: 0.15,
        metalness: 0.1
      });
      const labelMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 14), bottleMat);
      body.position.y = 0.18;
      body.castShadow = true;

      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.124, 0.12, 14), labelMat);
      label.position.y = 0.19;

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.1, 12), bottleMat);
      neck.position.y = 0.41;

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), capMat);
      cap.position.y = 0.48;

      const bottleGroup = new THREE.Group();
      bottleGroup.add(body, label, neck, cap);
      bottleGroup.rotation.z = 0.35;
      bottleGroup.position.y = 0.05;
      group.add(bottleGroup);
      break;
    }

    case 'soda_can': {
      const canMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.55, roughness: 0.25 });
      const goldBandMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.32, 16), canMat);
      can.position.y = 0.17;
      can.castShadow = true;

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.123, 0.123, 0.07, 16), goldBandMat);
      band.position.y = 0.17;

      const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 16), rimMat);
      topRim.position.y = 0.34;

      group.add(can, band, topRim);
      break;
    }

    case 'gift_box': {
      const boxMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
      const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.32), boxMat);
      box.position.y = 0.13;
      box.castShadow = true;

      const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.27, 0.06), ribbonMat);
      stripe1.position.y = 0.13;
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.16), boxMat);
      flap.position.set(0, 0.29, 0.14);
      flap.rotation.x = -0.5;

      group.add(box, stripe1, flap);
      break;
    }

    case 'old_newspaper': {
      const paperMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
      const sheet1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.3), paperMat);
      sheet1.position.y = 0.04;
      sheet1.castShadow = true;

      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 12), accentMat);
      roll.rotation.z = Math.PI / 2;
      roll.rotation.y = 0.3;
      roll.position.set(0, 0.11, 0.02);
      roll.castShadow = true;

      group.add(sheet1, roll);
      break;
    }

    case 'coal_briquette': {
      // Iconic Vietnamese "than tổ ong" honeycomb coal briquette
      const coalMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.95 });
      const holeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 1.0 });
      const glowHoleMat = new THREE.MeshStandardMaterial({
        color: 0x7c2d12,
        emissive: 0x9a3412,
        emissiveIntensity: 0.45
      });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.25, 18), coalMat);
      body.position.y = 0.125;
      body.castShadow = true;
      group.add(body);

      const holeCoords = [
        [0, 0],
        [0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09],
        [0.065, 0.065], [-0.065, 0.065], [0.065, -0.065], [-0.065, -0.065]
      ];
      holeCoords.forEach(([hx, hz], idx) => {
        const dot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8),
          idx % 3 === 0 ? glowHoleMat : holeMat
        );
        dot.position.set(hx, 0.126, hz);
        group.add(dot);
      });
      break;
    }

    case 'old_batteries': {
      const blackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 });
      const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 });
      const leakMat = new THREE.MeshStandardMaterial({
        color: 0x84cc16,
        emissive: 0x4d7c0f,
        emissiveIntensity: 0.35
      });

      for (let i = 0; i < 2; i++) {
        const bat = new THREE.Group();
        const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 14), blackMat);
        const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.09, 14), copperMat);
        b2.position.y = 0.08;
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), leakMat);
        tip.position.y = 0.14;
        bat.add(b1, b2, tip);
        bat.position.set((i - 0.5) * 0.16, 0.09, (i - 0.5) * 0.06);
        if (i === 1) {
          bat.rotation.z = Math.PI / 2;
          bat.rotation.y = 0.4;
          bat.position.y = 0.075;
        }
        bat.castShadow = true;
        group.add(bat);
      }
      break;
    }

    case 'dirty_plastic_bag': {
      const bagMat = new THREE.MeshStandardMaterial({
        color: 0x3b0764,
        roughness: 0.3,
        metalness: 0.15
      });
      const stainMat = new THREE.MeshStandardMaterial({ color: 0x422006, roughness: 0.8 });
      const blob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), bagMat);
      blob.scale.set(1.1, 0.85, 1.0);
      blob.position.y = 0.15;
      blob.castShadow = true;

      const knot1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), bagMat);
      knot1.position.set(-0.07, 0.31, 0);
      knot1.rotation.z = 0.35;

      const knot2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), bagMat);
      knot2.position.set(0.07, 0.31, 0);
      knot2.rotation.z = -0.35;

      const stain = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), stainMat);
      stain.position.set(0.09, 0.12, 0.1);

      group.add(blob, knot1, knot2, stain);
      break;
    }

    case 'spray_can': {
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, metalness: 0.45, roughness: 0.35 });
      const warnMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
      const topMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.36, 14), bodyMat);
      body.position.y = 0.18;
      body.castShadow = true;

      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.14, 14), warnMat);
      label.position.y = 0.2;

      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.093, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), topMat);
      dome.position.y = 0.36;

      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), warnMat);
      nozzle.position.y = 0.45;

      group.add(body, label, dome, nozzle);
      break;
    }

    default: {
      const fallback = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b })
      );
      fallback.position.y = 0.15;
      group.add(fallback);
    }
  }

  // Subtle base contact ring so every item pops visually against the red-tile floor
  const ringColor = isQuizItem ? 0xfacc15 : 0xffffff;
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.31, 24),
    new THREE.MeshBasicMaterial({
      color: ringColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isQuizItem ? 0.88 : 0.28
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.012;
  baseRing.name = 'baseRing';
  group.add(baseRing);

  // Special Golden Glow for Grade 11 Quiz Items!
  if (isQuizItem) {
    const auraGeo = new THREE.RingGeometry(0.33, 0.44, 28);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.018;
    aura.name = 'quizAura';
    group.add(aura);

    // Floating golden star/diamond badge above special quiz item
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      metalness: 0.3,
      roughness: 0.2
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
    gem.position.y = 0.68;
    gem.name = 'quizGem';
    group.add(gem);
  }

  return group;
}
