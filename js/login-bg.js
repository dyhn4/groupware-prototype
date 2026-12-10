(function () {
  var canvas = document.getElementById("login-bg-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var overlay = document.getElementById("login-screen");

  var COLORS = ["96,165,250", "56,189,248", "34,211,238"]; // blue-400 / sky-400 / cyan-400
  var MAX_DIST = 150;
  var DOT_COUNT_PER_PX = 1 / 14000; // scales with area
  var particles = [];
  var running = true;
  var rafId = null;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var width = 0, height = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.round(width * height * DOT_COUNT_PER_PX);
    target = Math.max(24, Math.min(70, target));
    if (particles.length > target) {
      particles.length = target;
    } else {
      while (particles.length < target) particles.push(makeParticle());
    }
  }

  function makeParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 1.4 + Math.random() * 1.4,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      o: 0.35 + Math.random() * 0.4
    };
  }

  function step() {
    if (!running) { rafId = null; return; }
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      p.x = Math.max(0, Math.min(width, p.x));
      p.y = Math.max(0, Math.min(height, p.y));
    }

    for (var a = 0; a < particles.length; a++) {
      for (var b = a + 1; b < particles.length; b++) {
        var p1 = particles[a], p2 = particles[b];
        var dx = p1.x - p2.x, dy = p1.y - p2.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          var lineOp = (1 - dist / MAX_DIST) * 0.18;
          ctx.strokeStyle = "rgba(96,165,250," + lineOp.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    for (var j = 0; j < particles.length; j++) {
      var dp = particles[j];
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + dp.c + "," + dp.o.toFixed(2) + ")";
      ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(step);
  }

  function start() {
    if (rafId == null) {
      running = true;
      rafId = requestAnimationFrame(step);
    }
  }

  function stop() {
    running = false;
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.addEventListener("resize", resize);
  resize();
  start();

  // 로그인 화면이 숨겨지면(로그인 성공 등) 애니메이션을 멈춰 리소스를 아낀다.
  if (overlay && window.MutationObserver) {
    var mo = new MutationObserver(function () {
      if (overlay.classList.contains("hidden")) stop();
      else start();
    });
    mo.observe(overlay, { attributes: true, attributeFilter: ["class"] });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (overlay && !overlay.classList.contains("hidden")) start();
  });
})();
