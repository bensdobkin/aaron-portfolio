/* Flowing warm "wave ridge" hero texture.
   WebGL fragment shader: a vertical warm gradient draped with vertical
   ridges that undulate and flow over time — like light moving across
   corrugated silk. Degrades gracefully: if WebGL is unavailable the CSS
   gradient fallback shows through; if the user prefers reduced motion we
   render a single still frame. */
(function () {
  "use strict";

  var canvas = document.querySelector(".hero-waves");
  if (!canvas) return;

  var gl =
    canvas.getContext("webgl", { antialias: true, alpha: false }) ||
    canvas.getContext("experimental-webgl", { antialias: true, alpha: false });
  if (!gl) return; // CSS gradient fallback remains visible

  var VERT =
    "attribute vec2 p;" +
    "void main(){gl_Position=vec4(p,0.0,1.0);}";

  var FRAG = [
    "precision highp float;",
    "uniform vec2 u_res;",
    "uniform float u_time;",

    // warm palette, top -> bottom — soft, desaturated, not neon
    "vec3 cTop = vec3(0.984,0.906,0.639);", // #FBE7A3 soft light gold
    "vec3 cMid = vec3(0.945,0.733,0.361);", // #F1BB5C warm wheat
    "vec3 cDeep= vec3(0.831,0.498,0.188);", // #D47F30 muted amber
    "vec3 cLow = vec3(0.388,0.196,0.075);", // #633213 cocoa
    "vec3 cBot = vec3(0.098,0.055,0.031);", // #190E08 warm near-black

    "vec3 grad(float y){",
    "  if(y<0.34) return mix(cTop,cMid, smoothstep(0.0,1.0,y/0.34));",
    "  if(y<0.60) return mix(cMid,cDeep,smoothstep(0.0,1.0,(y-0.34)/0.26));",
    "  if(y<0.82) return mix(cDeep,cLow,smoothstep(0.0,1.0,(y-0.60)/0.22));",
    "  return mix(cLow,cBot,smoothstep(0.0,1.0,(y-0.82)/0.18));",
    "}",

    "void main(){",
    "  vec2 uv = gl_FragCoord.xy/u_res;",
    "  uv.y = 1.0 - uv.y;",            // 0 at top, 1 at bottom
    "  float t = u_time;",

    // gentle horizontal domain warp, flowing slowly with time
    "  float warp = sin(uv.y*3.4 + t*0.32)*0.030",
    "             + sin(uv.y*7.0 - t*0.24)*0.014;",
    "  float x = uv.x + warp;",

    // soft vertical ridges — low frequency, low contrast, blurred sheen
    "  float freq = 11.0;",
    "  float phase = x*freq + sin(uv.y*2.2 + t*0.3)*1.1 + t*0.08;",
    "  float ridge = sin(phase*3.14159265);",
    "  float sheen = 0.5 + 0.5*ridge;",           // smooth 0..1, no sharpening
    // fade ridge contrast toward the dark base so it doesn't look harsh
    "  float vis = 1.0 - smoothstep(0.55,1.0,uv.y);",

    "  vec3 col = grad(uv.y);",
    "  col *= 1.0 + (sheen-0.5)*0.26*vis;",       // very gentle light/shade
    "  float spec = pow(sheen,6.0)*(1.0-uv.y)*0.14;",
    "  col += spec*vec3(1.0,0.97,0.86);",         // faint warm highlight near top

    // subtle vignette for depth
    "  vec2 d = uv - 0.5;",
    "  col *= 1.0 - dot(d,d)*0.22;",

    "  gl_FragColor = vec4(col,1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      return null;
    }
    return s;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  var pLoc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(pLoc);
  gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "u_res");
  var uTime = gl.getUniformLocation(prog, "u_time");

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  }

  function draw(seconds) {
    resize();
    gl.uniform1f(uTime, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Static texture — no motion. Draw one frame, and redraw on resize so it
  // stays crisp when the hero block changes size.
  var PHASE = 0.6;
  draw(PHASE);

  var raf = 0;
  window.addEventListener("resize", function () {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      draw(PHASE);
    });
  });
})();
