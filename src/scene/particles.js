import * as THREE from 'three';

export function createParticleSystem(scene) {
  const bursts = [];

  // 1. Dark Soot Particles (Muội than đen) when player sorts wrong or misses a quiz!
  function spawnSootCloud(origin) {
    const count = 28;
    const particles = [];
    const geo = new THREE.DodecahedronGeometry(0.14, 0);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0x27272a : 0x09090b,
        roughness: 1,
        transparent: true,
        opacity: 0.92
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      mesh.position.y += 0.8 + Math.random() * 0.5;
      mesh.position.x += (Math.random() - 0.5) * 0.6;
      mesh.position.z += (Math.random() - 0.5) * 0.6;

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2.2,
        1.4 + Math.random() * 2.4,
        (Math.random() - 0.5) * 2.2
      );
      scene.add(mesh);
      particles.push({ mesh, mat, vel, rotSpeed: (Math.random() - 0.5) * 4 });
    }

    bursts.push({
      type: 'soot',
      age: 0,
      maxAge: 1.75,
      particles
    });
  }

  // 2. Festive Green & Golden Sparkles on Correct Sort / Answer
  function spawnCleanSparkles(origin, baseColor = 0x22c55e) {
    const count = 22;
    const particles = [];
    const geo = new THREE.OctahedronGeometry(0.09, 0);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfacc15 : baseColor,
        transparent: true,
        opacity: 1
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      mesh.position.y += 0.9;

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.6 + Math.random() * 2.4;
      const vel = new THREE.Vector3(
        Math.cos(angle) * speed,
        2.2 + Math.random() * 2.6,
        Math.sin(angle) * speed
      );
      scene.add(mesh);
      particles.push({ mesh, mat, vel, rotSpeed: 6 });
    }

    bursts.push({
      type: 'sparkle',
      age: 0,
      maxAge: 1.15,
      particles
    });
  }

  // 3. 3D Tet Victory Fireworks in the Sky (Pháo hoa Giao Thừa!)
  function spawnFirework(center) {
    const palette = [0xfacc15, 0xef4444, 0x22c55e, 0x38bdf8, 0xf472b6, 0xfb923c];
    const mainColor = palette[Math.floor(Math.random() * palette.length)];
    const accentColor = palette[Math.floor(Math.random() * palette.length)];

    const count = 48;
    const particles = [];
    const geo = new THREE.SphereGeometry(0.11, 6, 6);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? accentColor : mainColor,
        transparent: true,
        opacity: 1
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(center);

      // Spherical explosion vector
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.5 + Math.random() * 4.5;
      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed
      );

      scene.add(mesh);
      particles.push({ mesh, mat, vel, rotSpeed: 0 });
    }

    // Flash light at explosion center
    const flash = new THREE.PointLight(mainColor, 5, 22);
    flash.position.copy(center);
    scene.add(flash);

    bursts.push({
      type: 'firework',
      age: 0,
      maxAge: 1.65,
      particles,
      flash
    });
  }

  function updateParticles(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const t = Math.min(1, b.age / b.maxAge);

      b.particles.forEach((p) => {
        p.mesh.position.addScaledVector(p.vel, dt);

        if (b.type === 'soot') {
          p.vel.x *= 0.96;
          p.vel.z *= 0.96;
          p.mesh.scale.setScalar(1 + t * 1.45);
          p.mesh.rotation.x += p.rotSpeed * dt;
          p.mesh.rotation.y += p.rotSpeed * dt;
          p.mat.opacity = (1 - t) * 0.88;
        } else if (b.type === 'sparkle') {
          p.vel.y -= 5.8 * dt;
          p.mesh.rotation.y += p.rotSpeed * dt;
          p.mesh.scale.setScalar(1 - t * 0.5);
          p.mat.opacity = 1 - t;
        } else if (b.type === 'firework') {
          p.vel.multiplyScalar(0.95);
          p.vel.y -= 3.2 * dt;
          p.mesh.scale.setScalar(Math.max(0.1, 1.15 - t));
          p.mat.opacity = 1 - t * t;
        }
      });

      if (b.flash) {
        b.flash.intensity = Math.max(0, 5 * (1 - t * 1.8));
      }

      if (b.age >= b.maxAge) {
        b.particles.forEach((p) => {
          scene.remove(p.mesh);
          p.mat.dispose();
        });
        if (b.particles[0]?.mesh?.geometry) {
          b.particles[0].mesh.geometry.dispose();
        }
        if (b.flash) {
          scene.remove(b.flash);
        }
        bursts.splice(i, 1);
      }
    }
  }

  function clearAll() {
    while (bursts.length > 0) {
      const b = bursts.pop();
      b.particles.forEach((p) => {
        scene.remove(p.mesh);
        p.mat.dispose();
      });
      if (b.particles[0]?.mesh?.geometry) {
        b.particles[0].mesh.geometry.dispose();
      }
      if (b.flash) scene.remove(b.flash);
    }
  }

  return {
    spawnSootCloud,
    spawnCleanSparkles,
    spawnFirework,
    updateParticles,
    clearAll
  };
}
