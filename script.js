function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function getCountdown(now = new Date(), targetDate = new Date(2028, 0, 1, 0, 0, 0, 0)) {
  const distance = Math.max(0, targetDate.getTime() - now.getTime());
  const totalSeconds = Math.floor(distance / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
    finished: distance === 0,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getCountdown, pad };
}

if (typeof document !== 'undefined') {
  (() => {
    const targetDate = new Date(2028, 0, 1, 0, 0, 0, 0);
    const countdown = document.getElementById('countdown');
    const scene = document.getElementById('scene');
    const statusLabel = document.getElementById('status-label');
    const fields = {
      days: document.getElementById('days'),
      hours: document.getElementById('hours'),
      minutes: document.getElementById('minutes'),
      seconds: document.getElementById('seconds'),
    };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let celebrated = false;

    function renderCountdown() {
      const remaining = getCountdown(new Date(), targetDate);
      const dayLength = remaining.days > 99 ? 3 : 2;

      Object.entries(fields).forEach(([unit, field]) => {
        field.textContent = pad(remaining[unit], unit === 'days' ? dayLength : 2);
      });

      countdown.setAttribute(
        'aria-label',
        `${remaining.days} днів, ${remaining.hours} годин, ${remaining.minutes} хвилин, ${remaining.seconds} секунд до 1 січня 2028`,
      );

      if (remaining.finished && !celebrated) {
        celebrated = true;
        document.body.classList.add('is-celebrating');
        statusLabel.textContent = 'HAPPY NEW YEAR 2028';
      }
    }

    function initTilt() {
      if (reduceMotion) return;

      scene.addEventListener('pointermove', (event) => {
        const bounds = scene.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        countdown.style.setProperty('--tilt-x', `${7 - y * 14}deg`);
        countdown.style.setProperty('--tilt-y', `${-7 + x * 14}deg`);
      });

      scene.addEventListener('pointerleave', () => {
        countdown.style.setProperty('--tilt-x', '7deg');
        countdown.style.setProperty('--tilt-y', '-7deg');
      });
    }

    function initStarfield() {
      const canvas = document.getElementById('starfield');
      const context = canvas.getContext('2d');
      const colors = ['#67e8f9', '#a78bfa', '#f0abfc', '#ffffff'];
      let width = 0;
      let height = 0;
      let stars = [];

      function createStar(depth = Math.random()) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          depth,
          size: Math.random() * 1.4 + 0.35,
          color: colors[Math.floor(Math.random() * colors.length)],
        };
      }

      function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const count = Math.min(190, Math.max(70, Math.floor((width * height) / 9000)));
        stars = Array.from({ length: count }, () => createStar());
      }

      function drawStar(star, previousDepth = star.depth) {
        const centerX = width / 2;
        const centerY = height / 2;
        const scale = 1 + (1 - star.depth) * 3.5;
        const previousScale = 1 + (1 - previousDepth) * 3.5;
        const x = centerX + (star.x - centerX) * scale;
        const y = centerY + (star.y - centerY) * scale;
        const previousX = centerX + (star.x - centerX) * previousScale;
        const previousY = centerY + (star.y - centerY) * previousScale;
        const radius = Math.max(0.25, star.size * scale * 0.55);

        context.beginPath();
        context.moveTo(previousX, previousY);
        context.lineTo(x, y);
        context.strokeStyle = star.color;
        context.globalAlpha = 0.18 + (1 - star.depth) * 0.72;
        context.lineWidth = radius;
        context.stroke();

        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = star.color;
        context.fill();
        context.globalAlpha = 1;
      }

      function animate() {
        context.clearRect(0, 0, width, height);
        stars.forEach((star) => {
          const previousDepth = star.depth;
          star.depth -= 0.0025;

          if (star.depth <= 0) {
            Object.assign(star, createStar(1));
            return;
          }

          drawStar(star, previousDepth);
        });
        window.requestAnimationFrame(animate);
      }

      resize();
      window.addEventListener('resize', resize);

      if (reduceMotion) {
        stars.forEach((star) => drawStar(star));
      } else {
        window.requestAnimationFrame(animate);
      }
    }

    renderCountdown();
    window.setInterval(renderCountdown, 1000);
    initTilt();
    initStarfield();
  })();
}
