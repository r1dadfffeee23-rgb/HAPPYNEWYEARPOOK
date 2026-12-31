(() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVertices = [
    [-1, phi, 0],
    [1, phi, 0],
    [-1, -phi, 0],
    [1, -phi, 0],
    [0, -1, phi],
    [0, 1, phi],
    [0, -1, -phi],
    [0, 1, -phi],
    [phi, 0, -1],
    [phi, 0, 1],
    [-phi, 0, -1],
    [-phi, 0, 1],
  ];
  const edges = [];
  const colors = ['#4ade80', '#ef4444', '#fbbf24', '#fff7ed'];

  for (let start = 0; start < rawVertices.length; start += 1) {
    for (let end = start + 1; end < rawVertices.length; end += 1) {
      const distance = Math.hypot(
        rawVertices[start][0] - rawVertices[end][0],
        rawVertices[start][1] - rawVertices[end][1],
        rawVertices[start][2] - rawVertices[end][2],
      );
      if (distance < 2.1) edges.push([start, end]);
    }
  }

  const vertices = rawVertices.map((point) => {
    const length = Math.hypot(...point);
    return point.map((value) => value / length);
  });

  function rotatePoint(point, angleX, angleY, angleZ) {
    let [x, y, z] = point;
    let cosine = Math.cos(angleX);
    let sine = Math.sin(angleX);
    [y, z] = [y * cosine - z * sine, y * sine + z * cosine];
    cosine = Math.cos(angleY);
    sine = Math.sin(angleY);
    [x, z] = [x * cosine + z * sine, -x * sine + z * cosine];
    cosine = Math.cos(angleZ);
    sine = Math.sin(angleZ);
    [x, y] = [x * cosine - y * sine, x * sine + y * cosine];
    return [x, y, z];
  }

  function projectPoint(point, width, height) {
    const scale = Math.min(width, height) * 0.42;
    const perspective = 4 / (4 - point[2]);

    return {
      x: width / 2 + point[0] * scale * perspective,
      y: height / 2 + point[1] * scale * perspective,
      z: point[2],
      scale: perspective,
    };
  }

  function drawShape(context, projected, shapeEdges, palette, alpha) {
    const orderedEdges = shapeEdges
      .map(([start, end], index) => ({
        start: projected[start],
        end: projected[end],
        index,
        depth: (projected[start].z + projected[end].z) / 2,
      }))
      .sort((first, second) => first.depth - second.depth);

    orderedEdges.forEach(({ start, end, index }) => {
      const gradient = context.createLinearGradient(start.x, start.y, end.x, end.y);
      gradient.addColorStop(0, palette[index % palette.length]);
      gradient.addColorStop(1, '#fff7ed');
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = gradient;
      context.globalAlpha = alpha * (0.25 + (start.z + end.z + 2) * 0.12);
      context.lineWidth = 0.65 + (start.scale + end.scale) * 0.35;
      context.shadowColor = palette[index % palette.length];
      context.shadowBlur = 12;
      context.stroke();
    });

    projected.forEach((point, index) => {
      context.beginPath();
      context.arc(point.x, point.y, 1 + point.scale * 1.2, 0, Math.PI * 2);
      context.fillStyle = palette[index % palette.length];
      context.globalAlpha = alpha * 0.85;
      context.shadowColor = palette[index % palette.length];
      context.shadowBlur = 18;
      context.fill();
    });

    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function initScene3D() {
    const canvas = document.getElementById('scene-3d');
    const scene = document.getElementById('scene');
    if (!canvas || !scene) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    function draw(time) {
      if (!width || !height) return;

      context.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;
      const glowRadius = Math.min(width, height) * 0.52;
      const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
      glow.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
      glow.addColorStop(0.45, 'rgba(74, 222, 128, 0.1)');
      glow.addColorStop(1, 'rgba(7, 21, 15, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      const angleX = 0.35 + Math.sin(time * 0.00023) * 0.18 + pointerY * 0.45;
      const angleY = time * 0.00035 + pointerX * 0.65;
      const angleZ = Math.sin(time * 0.00017) * 0.12;
      const rotated = vertices.map((point) => rotatePoint(point, angleX, angleY, angleZ));
      const projected = rotated.map((point) => projectPoint(point, width, height));
      drawShape(context, projected, edges, colors, 0.9);

      const inner = vertices.map((point) =>
        rotatePoint(point.map((value) => value * 0.42), -angleX * 1.3, -angleY * 1.15, angleZ),
      );
      const innerProjected = inner.map((point) => projectPoint(point, width, height));
      drawShape(context, innerProjected, edges, [...colors].reverse(), 0.38);

      for (let index = 0; index < 18; index += 1) {
        const angle = (index / 18) * Math.PI * 2 + time * 0.00012 * (index % 2 ? 1 : -1);
        const radius = 1.25 + (index % 3) * 0.12;
        const point = rotatePoint(
          [Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 2) * 0.35],
          angleX,
          angleY,
          angleZ,
        );
        const projectedPoint = projectPoint(point, width, height);
        context.beginPath();
        context.arc(projectedPoint.x, projectedPoint.y, 1.1 + projectedPoint.scale, 0, Math.PI * 2);
        context.fillStyle = colors[index % colors.length];
        context.globalAlpha = 0.35;
        context.shadowColor = colors[index % colors.length];
        context.shadowBlur = 10;
        context.fill();
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
    }

    function animate(time) {
      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;
      draw(time);
      window.requestAnimationFrame(animate);
    }

    function handlePointerMove(event) {
      const bounds = scene.getBoundingClientRect();
      targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
      targetY = (event.clientY - bounds.top) / bounds.height - 0.5;
    }

    function handlePointerLeave() {
      targetX = 0;
      targetY = 0;
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    }

    resize();
    window.addEventListener('resize', resize);

    if (!reduceMotion) {
      scene.addEventListener('pointermove', handlePointerMove);
      scene.addEventListener('pointerleave', handlePointerLeave);
      window.requestAnimationFrame(animate);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { projectPoint, rotatePoint };
  }

  if (typeof document !== 'undefined') {
    initScene3D();
  }
})();
