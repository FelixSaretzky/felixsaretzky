// Ambient network in the page margins of the home page, after networksciencebook.com.
// Nodes drift slowly, nearby nodes are linked and the cursor pushes nodes away.
// Drawn only left and right of the main column, off on narrow screens,
// a still frame with prefers-reduced-motion, paused in background tabs.
(() => {
  const canvas = document.getElementById("network-bg");
  const column = document.querySelector('[role="main"]');
  if (!canvas || !column) return;
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const MIN_GUTTER = 120; // px, below this no network is drawn (phones, small windows)
  const AREA_PER_NODE = 11000; // px² per node
  const LINK_DIST = 130; // px, nodes closer than this are linked
  const FADE = 80; // px, fade out towards the column
  const SPEED = 0.18; // px per frame
  const REPULSE = 90; // px, radius around the cursor

  let width = 0;
  let height = 0;
  let gutters = [];
  let colors = {};
  let frame = null;
  const pointer = { x: -1e4, y: -1e4 };

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    colors = {
      node: style.getPropertyValue("--global-text-color-light").trim(),
      hub: style.getPropertyValue("--global-theme-color").trim(),
      nodeAlpha: dark ? 0.5 : 0.4,
      linkAlpha: dark ? 0.3 : 0.25,
    };
  }

  // Heavy-tailed node sizes: a few hubs, many small nodes
  function radius() {
    return Math.min(6, 1.4 * Math.pow(1 - Math.random(), -1 / 2.2));
  }

  function seed(x0, x1, inner) {
    const count = Math.round(((x1 - x0) * height) / AREA_PER_NODE);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const r = radius();
      nodes.push({
        x: x0 + Math.random() * (x1 - x0),
        y: Math.random() * height,
        vx: Math.cos(angle) * SPEED,
        vy: Math.sin(angle) * SPEED,
        r,
        hub: r > 4,
      });
    }
    return { x0, x1, inner, nodes };
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rect = column.getBoundingClientRect();
    gutters = [];
    if (rect.left >= MIN_GUTTER) gutters.push(seed(0, rect.left, rect.left));
    if (width - rect.right >= MIN_GUTTER) gutters.push(seed(rect.right, width, rect.right));
  }

  // 1 far from the column, 0 at its edge
  function fade(gutter, x) {
    return Math.min(1, Math.abs(gutter.inner - x) / FADE);
  }

  function step() {
    for (const g of gutters) {
      for (const n of g.nodes) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REPULSE * REPULSE && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const push = (1 - d / REPULSE) * 1.5;
          n.x += (dx / d) * push;
          n.y += (dy / d) * push;
        }
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < g.x0 + n.r) [n.x, n.vx] = [g.x0 + n.r, Math.abs(n.vx)];
        if (n.x > g.x1 - n.r) [n.x, n.vx] = [g.x1 - n.r, -Math.abs(n.vx)];
        if (n.y < n.r) [n.y, n.vy] = [n.r, Math.abs(n.vy)];
        if (n.y > height - n.r) [n.y, n.vy] = [height - n.r, -Math.abs(n.vy)];
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = colors.node;
    for (const g of gutters) {
      const nodes = g.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const fa = fade(g, a.x);
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK_DIST * LINK_DIST) continue;
          ctx.globalAlpha = colors.linkAlpha * (1 - Math.sqrt(d2) / LINK_DIST) * Math.min(fa, fade(g, b.x));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.globalAlpha = colors.nodeAlpha * fade(g, n.x);
        ctx.fillStyle = n.hub ? colors.hub : colors.node;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    step();
    draw();
    frame = requestAnimationFrame(loop);
  }

  function start() {
    stop();
    if (reducedMotion.matches || document.hidden || gutters.length === 0) {
      draw();
      return;
    }
    frame = requestAnimationFrame(loop);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      start();
    }, 150);
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => {
    pointer.x = pointer.y = -1e4;
  });
  document.addEventListener("visibilitychange", start);
  reducedMotion.addEventListener("change", start);
  new MutationObserver(() => {
    readColors();
    if (frame === null) draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  readColors();
  resize();
  start();
})();
