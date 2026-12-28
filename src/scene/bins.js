import * as THREE from 'three';
import { BIN_TYPES } from '../data/trashItems.js';

function drawBinVectorBadge(ctx, cx, cy, category) {
  ctx.save();
  ctx.translate(cx, cy);

  // Crisp white circular badge backdrop
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (category === BIN_TYPES.ORGANIC) {
    // Stylized Vector Leaf
    ctx.beginPath();
    ctx.moveTo(-10, 11);
    ctx.quadraticCurveTo(-11, -9, 12, -12);
    ctx.quadraticCurveTo(11, 10, -10, 11);
    ctx.fill();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-9, 10);
    ctx.quadraticCurveTo(1, 0, 8, -8);
    ctx.stroke();
  } else if (category === BIN_TYPES.RECYCLE) {
    // Stylized Recycle Loop Arrows
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.arc(0, 0, 13, -0.55, 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, 12);
      ctx.lineTo(15, 9);
      ctx.lineTo(12, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Stylized Hazard Warning Triangle + Exclamation
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(14, 11);
    ctx.lineTo(-14, 11);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 3);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 7.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function createBinSignTexture(titleEN, titleVI, hexColor, category) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  // Rounded card background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 220);

  ctx.strokeStyle = hexColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 204);

  // Colored header bar
  ctx.fillStyle = hexColor;
  ctx.fillRect(14, 14, 484, 88);

  // Draw crisp vector icon + English label centered cleanly
  ctx.font = 'bold 36px sans-serif';
  const textWidth = ctx.measureText(titleEN).width;
  const totalWidth = 58 + textWidth;
  const startX = (512 - totalWidth) / 2;

  drawBinVectorBadge(ctx, startX + 22, 58, category);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleEN, startX + 56, 59);

  // Vietnamese subtitle
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(titleVI, 256, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSortingBins(scene, obstacles) {
  const binSpecs = [
    {
      category: BIN_TYPES.ORGANIC,
      titleEN: 'ORGANIC',
      titleVI: '(Hữu cơ)',
      fullLabel: 'ORGANIC (Hữu cơ)',
      color: 0x16a34a,
      hex: '#16a34a',
      position: new THREE.Vector3(3.2, 0, 3.8)
    },
    {
      category: BIN_TYPES.RECYCLE,
      titleEN: 'RECYCLE',
      titleVI: '(Tái chế)',
      fullLabel: 'RECYCLE (Tái chế)',
      color: 0x2563eb,
      hex: '#2563eb',
      position: new THREE.Vector3(5.8, 0, 3.8)
    },
    {
      category: BIN_TYPES.HAZARDOUS,
      titleEN: 'HAZARDOUS / POLLUTANTS',
      titleVI: '(Độc hại)',
      fullLabel: 'HAZARDOUS / POLLUTANTS (Độc hại)',
      color: 0xdc2626,
      hex: '#dc2626',
      position: new THREE.Vector3(8.4, 0, 3.8)
    }
  ];

  const padMesh = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.08, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 })
  );
  padMesh.position.set(5.8, 0.04, 3.8);
  padMesh.receiveShadow = true;
  scene.add(padMesh);

  const bins = [];

  binSpecs.forEach((spec) => {
    const group = new THREE.Group();
    group.position.copy(spec.position);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      roughness: 0.4,
      metalness: 0.1
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.32, 0.96), bodyMat);
    body.position.y = 0.72;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.06), bodyMat);
    collar.position.y = 1.38;
    group.add(collar);

    const innerHole = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.05, 0.84),
      new THREE.MeshBasicMaterial({ color: 0x090d16 })
    );
    innerHole.position.y = 1.42;
    group.add(innerHole);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.44, -0.48);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 1.06), bodyMat);
    lidMesh.position.set(0, 0.04, 0.5);
    lidMesh.castShadow = true;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.08), darkMat);
    handle.position.set(0, 0.11, 0.92);
    lidPivot.add(lidMesh, handle);
    group.add(lidPivot);

    [-0.46, 0.46].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), darkMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.14, -0.35);
      group.add(wheel);
    });

    const signLabelEN = spec.category === BIN_TYPES.HAZARDOUS ? 'HAZARDOUS' : spec.titleEN;
    const signTex = createBinSignTexture(signLabelEN, spec.titleVI, spec.hex, spec.category);

    const frontPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.46),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    frontPlaque.position.set(0, 0.82, 0.49);
    group.add(frontPlaque);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.25, 8), darkMat);
    pole.position.set(0, 1.15, -0.58);
    group.add(pole);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 0.84, 0.08),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signBoard.position.set(0, 2.38, -0.58);
    signBoard.rotation.x = -0.18;
    group.add(signBoard);

    const ringMat = new THREE.MeshBasicMaterial({
      color: spec.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.96, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.095;
    group.add(ring);

    scene.add(group);
    obstacles.push({ x: spec.position.x, z: spec.position.z, r: 0.78 });

    bins.push({
      category: spec.category,
      fullLabel: spec.fullLabel,
      colorHex: spec.hex,
      color: spec.color,
      group,
      position: spec.position,
      lidPivot,
      ring,
      ringMat,
      lidOpenAmount: 0
    });
  });

  function updateBins(playerPos, isCarrying, dt, time) {
    let activeBin = null;
    let minDist = Infinity;

    bins.forEach((bin) => {
      const dist = playerPos.distanceTo(bin.position);
      const inRange = dist < 2.35;
      if (inRange && dist < minDist) {
        minDist = dist;
        activeBin = bin;
      }

      const targetOpen = inRange && isCarrying ? -1.05 : inRange ? -0.35 : 0;
      bin.lidOpenAmount = THREE.MathUtils.lerp(bin.lidOpenAmount, targetOpen, Math.min(1, dt * 10));
      bin.lidPivot.rotation.x = bin.lidOpenAmount;

      if (inRange && isCarrying) {
        bin.ringMat.opacity = 0.65 + Math.sin(time * 7) * 0.25;
        bin.ring.scale.setScalar(1.12);
      } else {
        bin.ringMat.opacity = 0.32;
        bin.ring.scale.setScalar(1.0);
      }
    });

    return activeBin;
  }

  return {
    bins,
    updateBins
  };
}
