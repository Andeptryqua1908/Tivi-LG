// MOBA-Style Virtual Analog Touch Joystick (Multi-touch safe)

export function createMobaJoystick({ zoneEl, baseEl, knobEl }) {
  const vector = { x: 0, z: 0, active: false };
  let activeTouchId = null;
  let activePointerId = null;
  let centerX = 0;
  let centerY = 0;
  const maxRadius = 46; // px max thumb travel from joystick center

  function updateKnob(clientX, clientY) {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    let clampedX = dx;
    let clampedY = dy;
    if (dist > maxRadius) {
      const ratio = maxRadius / dist;
      clampedX = dx * ratio;
      clampedY = dy * ratio;
    }

    knobEl.style.transform = `translate(calc(-50% + ${clampedX}px), calc(-50% + ${clampedY}px))`;

    // Deadzone 6px so tiny accidental rests don't jitter
    if (dist < 6) {
      vector.x = 0;
      vector.z = 0;
    } else {
      const normMag = Math.min(1, dist / maxRadius);
      const angle = Math.atan2(dy, dx);
      vector.x = Math.cos(angle) * normMag;
      vector.z = Math.sin(angle) * normMag;
    }
  }

  function resetKnob() {
    activeTouchId = null;
    activePointerId = null;
    vector.x = 0;
    vector.z = 0;
    vector.active = false;
    knobEl.style.transform = 'translate(-50%, -50%)';
    baseEl.classList.remove('joystick-active');
  }

  // Dedicated Touch Events for true simultaneous Multi-Touch on mobile (left thumb move + right thumb action)
  zoneEl.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeTouchId !== null) return;

      const touch = e.changedTouches[0];
      activeTouchId = touch.identifier;
      vector.active = true;

      const rect = baseEl.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;

      baseEl.classList.add('joystick-active');
      updateKnob(touch.clientX, touch.clientY);
    },
    { passive: false }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (activeTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === activeTouchId) {
          e.preventDefault();
          updateKnob(t.clientX, t.clientY);
          break;
        }
      }
    },
    { passive: false }
  );

  const handleTouchEnd = (e) => {
    if (activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === activeTouchId) {
        resetKnob();
        break;
      }
    }
  };

  window.addEventListener('touchend', handleTouchEnd);
  window.addEventListener('touchcancel', handleTouchEnd);

  // Fallback Mouse / Pen drag support if someone tests the virtual joystick on desktop/tablet stylus
  zoneEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return; // Handled by touchstart above
    e.preventDefault();
    e.stopPropagation();
    activePointerId = e.pointerId;
    vector.active = true;

    const rect = baseEl.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;

    baseEl.classList.add('joystick-active');
    updateKnob(e.clientX, e.clientY);
  });

  window.addEventListener('pointermove', (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    updateKnob(e.clientX, e.clientY);
  });

  const handlePointerUp = (e) => {
    if (activePointerId !== null && e.pointerId === activePointerId) {
      resetKnob();
    }
  };
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  return {
    vector,
    reset: resetKnob
  };
}
