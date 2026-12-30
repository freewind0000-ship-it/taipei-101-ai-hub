/* ==========================================================================
   TAIPEI 101 AI HUB — 3D Viewport Mouse & Touch Orbit/Pan/Zoom Controls
   ========================================================================== */

export function bindViewportControls({ canvas, camTarget, getPanMode }) {
  let down = false;
  let lx = 0;
  let ly = 0;
  let panG = false;
  let pinchD = 0;
  let mx = 0;
  let my = 0;

  const panBy = (dx, dy) => {
    const ps = camTarget.dist * 0.0021;
    const cy = Math.cos(camTarget.yaw);
    const sy = Math.sin(camTarget.yaw);
    camTarget.tx = Math.max(-16, Math.min(16, camTarget.tx - (dx * cy + dy * sy) * ps));
    camTarget.tz = Math.max(-16, Math.min(16, camTarget.tz - (-dx * sy + dy * cy) * ps));
  };

  canvas.addEventListener('mousedown', (e) => {
    down = true;
    lx = e.clientX;
    ly = e.clientY;
    panG = getPanMode() || e.button === 2 || e.shiftKey;
  });

  window.addEventListener('mousemove', (e) => {
    if (!down) return;
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    lx = e.clientX;
    ly = e.clientY;
    if (panG) {
      panBy(dx, dy);
    } else {
      camTarget.yaw -= dx * 0.0075;
      camTarget.pitch = Math.max(0.22, Math.min(1.16, camTarget.pitch + dy * 0.006));
    }
  });

  window.addEventListener('mouseup', () => {
    down = false;
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camTarget.dist = Math.max(11, Math.min(52, camTarget.dist + e.deltaY * 0.024));
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      down = true;
      lx = e.touches[0].clientX;
      ly = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      down = false;
      const [a, b] = e.touches;
      pinchD = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      mx = (a.clientX + b.clientX) * 0.5;
      my = (a.clientY + b.clientY) * 0.5;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && down) {
      const dx = e.touches[0].clientX - lx;
      const dy = e.touches[0].clientY - ly;
      lx = e.touches[0].clientX;
      ly = e.touches[0].clientY;
      if (getPanMode()) {
        panBy(dx, dy);
      } else {
        camTarget.yaw -= dx * 0.008;
        camTarget.pitch = Math.max(0.22, Math.min(1.16, camTarget.pitch + dy * 0.0065));
      }
    } else if (e.touches.length === 2) {
      const [a, b] = e.touches;
      const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const nmx = (a.clientX + b.clientX) * 0.5;
      const nmy = (a.clientY + b.clientY) * 0.5;
      if (pinchD > 0) {
        camTarget.dist = Math.max(11, Math.min(52, camTarget.dist * (pinchD / Math.max(20, d))));
      }
      panBy(nmx - mx, nmy - my);
      pinchD = d;
      mx = nmx;
      my = nmy;
    }
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    down = false;
    pinchD = 0;
  });
}
