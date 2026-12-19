// The moving charcoal dunes from the Vanum launcher (its Dunes background in Graphite).
(() => {
  const canvas = document.querySelector("#dunes");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    powerPreference: "low-power",
  });
  // Without WebGL, the plain gradient in style.css stays.
  if (!gl) return canvas.remove();
  const GLOW = [0x8a, 0x94, 0xa6].map((n) => n / 255);
  const BASE = [0x0b, 0x0c, 0x0f].map(
    (n, i) => n / 255 + (GLOW[i] - n / 255) * 0.06,
  );
  const CORNERS =
    "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
  const PICTURE = `
  precision highp float;
  uniform vec2 size; uniform float t; uniform vec3 glow; uniform vec3 base;
  float chance(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 p = gl_FragCoord.xy / size.y;
    float wide = size.x / size.y;
    /* A neighbouring colour, so it isn't all one shade. */
    vec3 grey = vec3(0.57735);
    vec3 side = max(glow * 0.848 - cross(grey, glow) * 0.53 + grey * dot(grey, glow) * 0.152, 0.0);
    vec3 col = base;
    col += glow * 0.3 * smoothstep(0.15, 1.0, p.y) * (0.65 + 0.35 * sin(p.x * 1.1 + t * 0.06));
    for (int i = 0; i < 6; i++) {
      float n = float(i);
      float x = p.x * (1.0 - n * 0.09) + t * (0.014 + n * 0.011) + n * 5.3;
      float top = 0.83 - n * 0.145
        + 0.085 * sin(x * 2.1 + n) + 0.04 * sin(x * 4.3 - n * 2.0 + t * 0.05) + 0.012 * sin(x * 9.1 + n * 4.0);
      float deep = top - p.y;
      float on = smoothstep(-0.0009, 0.0009, deep);
      deep = max(deep, 0.0);
      vec3 body = mix(base, mix(glow, side, n / 8.0), 0.27 - n * 0.036);
      body *= mix(1.0, 0.45, smoothstep(0.0, 0.34, deep));
      body += glow * (0.2 * exp(-deep * 34.0) + 0.2 * exp(-deep * 420.0)) * (0.4 + 0.6 * sin(x * 1.3 + n * 2.0) * sin(x * 1.3 + n * 2.0));
      col = mix(col, body, on);
    }
    /* Fine grain hides the steps between very dark shades. */
    col += (chance(gl_FragCoord.xy) - 0.5) / 160.0;
    gl_FragColor = vec4(col, 1.0);
  }`;
  let at;
  function build() {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, CORNERS],
      [gl.FRAGMENT_SHADER, PICTURE],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    at = (name) => gl.getUniformLocation(program, name);
    gl.uniform3fv(at("glow"), GLOW);
    gl.uniform3fv(at("base"), BASE);
    const size = at("size"),
      time = at("t");
    at = { size, time };
  }
  const start = performance.now() - 60000 * Math.random();
  function draw() {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.time, (performance.now() - start) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  build();
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    canvas.width = Math.min(1920, Math.round(w * devicePixelRatio));
    canvas.height = Math.round((canvas.width * h) / w);
    draw();
  }).observe(canvas);
  // It only moves while it can be seen, and not for people who ask for less motion.
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  let frame = 0,
    seen = true;
  const loop = () => {
    draw();
    frame = requestAnimationFrame(loop);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (
      seen &&
      !document.documentElement.classList.contains("paused") &&
      !calm.matches
    )
      loop();
    else draw();
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    update();
  }).observe(canvas);
  document.addEventListener("motionchange", update);
  calm.addEventListener("change", update);
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => {
    build();
    draw();
  });
})();
