/* The logo in solid gold, turning (plain WebGL, no library).
 *
 * assets/mark3d.bin is the AX monogram as a small 3D model: how it was made is
 * in design-system/amzixz-studios/MASTER.md. The studio lights are not a
 * picture but a few soft boxes worked out in the shader, so the reflections
 * slide over the metal as it turns.
 *
 * Without WebGL, or if anything here fails, the still picture underneath
 * stays. It draws only while it is on the screen.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var box = document.getElementById("gold");
  if (!box || !("IntersectionObserver" in window) || !window.fetch) return;

  var VERTEX = [
    "attribute vec3 p; attribute vec3 n; uniform vec2 a; uniform float s; varying vec3 N; varying vec3 P;",
    "vec3 turn(vec3 v){",
    "  v = vec3(v.x*cos(a.x)+v.z*sin(a.x), v.y, -v.x*sin(a.x)+v.z*cos(a.x));",
    "  return vec3(v.x, v.y*cos(a.y)-v.z*sin(a.y), v.y*sin(a.y)+v.z*cos(a.y)); }",
    "void main(){ P = turn(p/9000.0); N = turn(n/120.0);",
    "  gl_Position = vec4(P.x*s, P.y*s, -P.z*0.12, 1.0 - P.z*0.085); }"
  ].join("\n");

  /* lamp: one soft box in the direction d, w wide and h high. */
  var FRAGMENT = [
    "precision highp float; varying vec3 N; varying vec3 P;",
    "float lamp(vec3 r, vec3 d, vec3 u, float w, float h, float e){",
    "  vec3 z = normalize(d); vec3 x = normalize(cross(u, z)); vec3 y = cross(z, x);",
    "  float f = dot(r, z); vec2 q = abs(vec2(dot(r, x), dot(r, y))) / max(f, 0.001);",
    "  return step(0.0, f) * smoothstep(w + e, w - e, q.x) * smoothstep(h + e, h - e, q.y); }",
    "vec3 room(vec3 r, float e){",
    "  vec3 c = mix(vec3(0.012, 0.010, 0.016), vec3(0.20, 0.20, 0.25), smoothstep(-0.35, 1.0, r.y));",
    "  c += vec3(2.7, 2.6, 2.45) * lamp(r, vec3(-0.75, 0.85, 0.75), vec3(0.0, 1.0, 0.0), 0.42, 0.75, e);",
    "  c += vec3(1.5, 1.65, 2.0) * lamp(r, vec3(1.0, 0.15, 0.55), vec3(0.0, 1.0, 0.0), 0.20, 1.30, e);",
    "  c += vec3(1.15, 1.0, 0.85) * lamp(r, vec3(-0.18, -0.30, 1.0), vec3(0.0, 1.0, 0.0), 0.85, 0.16, e);",
    "  c += vec3(1.7, 1.5, 1.2) * lamp(r, vec3(0.25, 0.75, -0.9), vec3(0.0, 1.0, 0.0), 1.0, 0.35, e);",
    "  return c; }",
    "void main(){",
    "  vec3 n = normalize(N); vec3 v = normalize(vec3(0.0, 0.0, 11.0) - P);",
    "  if (dot(n, v) < 0.0) n = -n;",
    "  vec3 r = reflect(-v, n); float f = pow(1.0 - max(dot(n, v), 0.0), 5.0);",
    "  vec3 g = mix(vec3(0.95, 0.56, 0.17), vec3(1.0, 0.92, 0.75), f);",
    "  vec3 c = g * (room(r, 0.16) * 0.40 + room(normalize(r + n * 0.35), 0.85) * 0.34);",
    "  c += g * 0.03;",
    "  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);",
    "  gl_FragColor = vec4(pow(c, vec3(0.4545)), 1.0); }"
  ].join("\n");

  function shader(gl, type, source) {
    var s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  }

  function start(data) {
    var canvas = document.createElement("canvas");
    var gl = canvas.getContext("webgl", { antialias: true, alpha: true, powerPreference: "low-power" });
    if (!gl) return;

    var program = gl.createProgram();
    gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    /* The file: two counts, then corners of ten bytes (place, direction, one
       spare), then the triangles. */
    var head = new Uint16Array(data, 0, 2);
    var corners = head[0];
    var count = head[1] * 3;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(data, 4, corners * 10), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data, 4 + corners * 10, count), gl.STATIC_DRAW);
    var p = gl.getAttribLocation(program, "p");
    var n = gl.getAttribLocation(program, "n");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 3, gl.SHORT, false, 10, 0);
    gl.enableVertexAttribArray(n);
    gl.vertexAttribPointer(n, 3, gl.BYTE, false, 10, 6);
    gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(gl.getUniformLocation(program, "s"), 0.335);
    var angle = gl.getUniformLocation(program, "a");

    var want = [0, 0];
    var at = [0, 0];
    var onScreen = false;
    var frame = 0;
    var began = 0;
    var REST = -0.42;

    function size() {
      var side = Math.round(box.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (canvas.width === side) return;
      canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
    }

    function paint(time) {
      frame = 0;
      size();
      var still = root.dataset.motion === "off";
      if (!began) began = time;
      var t = (time - began) / 1000;
      /* It arrives with one full turn, then sways and follows the pointer. */
      var left = still ? 0 : Math.pow(1 - Math.min(t / 2.4, 1), 4);
      at[0] += (want[0] - at[0]) * 0.06;
      at[1] += (want[1] - at[1]) * 0.06;
      var sway = still ? 0 : Math.sin(t * 0.55) * 0.2;
      gl.uniform2f(angle, REST + sway - left * 6.28 + (still ? 0 : at[0]), 0.09 + (still ? 0 : at[1]));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      if (onScreen && !still) frame = requestAnimationFrame(paint);
    }

    function wake() {
      if (!frame && onScreen) frame = requestAnimationFrame(paint);
    }

    box.closest("section").addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      want = [(event.clientX / window.innerWidth - 0.5) * 1.3, (event.clientY / window.innerHeight - 0.5) * 0.5];
    });
    window.addEventListener("resize", wake);
    document.addEventListener("studio:motion", wake);
    canvas.addEventListener("webglcontextlost", function () { box.classList.remove("is-live"); canvas.remove(); });

    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      wake();
    }, { threshold: 0.2 }).observe(box);

    box.appendChild(canvas);
    box.classList.add("is-live");
    paint(performance.now());
    began = 0;
  }

  /* The model is fetched when the section comes near. */
  var near = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    near.disconnect();
    fetch(box.dataset.model)
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then(start)
      .catch(function () { /* the picture stays */ });
  }, { rootMargin: "60% 0px" });
  near.observe(box);
})();
