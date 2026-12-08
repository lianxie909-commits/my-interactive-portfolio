/* ==========================================================================
   Custom WebGL Anime Cel-Shading & Additive VFX Engine
   Zero external dependencies — works seamlessly online & offline.
   ========================================================================== */

(function (global) {
  "use strict";

  // ---------- Lightweight 4x4 Matrix Math ----------
  const Mat4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(out) {
      out.fill(0);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    copy(out, a) {
      out.set(a);
      return out;
    },
    multiply(out, a, b) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
      out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
      out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
      out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
      out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      return out;
    },
    perspective(out, fovyRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovyRad / 2);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(out, eye, center, up) {
      let x0, x1, x2, y0, y1, y2, z0, z1, z2, len;
      z0 = eye[0] - center[0];
      z1 = eye[1] - center[1];
      z2 = eye[2] - center[2];
      len = Math.hypot(z0, z1, z2) || 1;
      z0 /= len; z1 /= len; z2 /= len;
      x0 = up[1] * z2 - up[2] * z1;
      x1 = up[2] * z0 - up[0] * z2;
      x2 = up[0] * z1 - up[1] * z0;
      len = Math.hypot(x0, x1, x2);
      if (!len) { x0 = x1 = x2 = 0; } else { x0 /= len; x1 /= len; x2 /= len; }
      y0 = z1 * x2 - z2 * x1;
      y1 = z2 * x0 - z0 * x2;
      y2 = z0 * x1 - z1 * x0;
      out[0] = x0; out[1] = y0; out[2] = z0; out[3] = 0;
      out[4] = x1; out[5] = y1; out[6] = z1; out[7] = 0;
      out[8] = x2; out[9] = y2; out[10] = z2; out[11] = 0;
      out[12] = -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]);
      out[13] = -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]);
      out[14] = -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]);
      out[15] = 1;
      return out;
    },
    translate(out, a, v) {
      const x = v[0], y = v[1], z = v[2];
      if (a !== out) out.set(a);
      out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
      out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
      out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
      out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
      return out;
    },
    scale(out, a, v) {
      const x = v[0], y = v[1], z = v[2];
      out[0] = a[0] * x; out[1] = a[1] * x; out[2] = a[2] * x; out[3] = a[3] * x;
      out[4] = a[4] * y; out[5] = a[5] * y; out[6] = a[6] * y; out[7] = a[7] * y;
      out[8] = a[8] * z; out[9] = a[9] * z; out[10] = a[10] * z; out[11] = a[11] * z;
      out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
      return out;
    },
    rotateY(out, a, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (a !== out) out.set(a);
      out[0] = a00 * c - a20 * s;
      out[1] = a01 * c - a21 * s;
      out[2] = a02 * c - a22 * s;
      out[3] = a03 * c - a23 * s;
      out[8] = a00 * s + a20 * c;
      out[9] = a01 * s + a21 * c;
      out[10] = a02 * s + a22 * c;
      out[11] = a03 * s + a23 * c;
      return out;
    },
    rotateX(out, a, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (a !== out) out.set(a);
      out[4] = a10 * c + a20 * s;
      out[5] = a11 * c + a21 * s;
      out[6] = a12 * c + a22 * s;
      out[7] = a13 * c + a23 * s;
      out[8] = a20 * c - a10 * s;
      out[9] = a21 * c - a11 * s;
      out[10] = a22 * c - a12 * s;
      out[11] = a23 * c - a13 * s;
      return out;
    },
    rotateZ(out, a, rad) {
      const s = Math.sin(rad), c = Math.cos(rad);
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      if (a !== out) out.set(a);
      out[0] = a00 * c + a10 * s;
      out[1] = a01 * c + a11 * s;
      out[2] = a02 * c + a12 * s;
      out[3] = a03 * c + a13 * s;
      out[4] = a10 * c - a00 * s;
      out[5] = a11 * c - a01 * s;
      out[6] = a12 * c - a02 * s;
      out[7] = a13 * c - a03 * s;
      return out;
    }
  };

  // ---------- Procedural Geometry Builders ----------
  function buildSphere(latBands = 14, lonBands = 20) {
    const positions = [], normals = [], indices = [];
    for (let lat = 0; lat <= latBands; lat++) {
      const theta = (lat * Math.PI) / latBands;
      const sinT = Math.sin(theta), cosT = Math.cos(theta);
      for (let lon = 0; lon <= lonBands; lon++) {
        const phi = (lon * 2 * Math.PI) / lonBands;
        const x = Math.cos(phi) * sinT;
        const y = cosT;
        const z = Math.sin(phi) * sinT;
        normals.push(x, y, z);
        positions.push(x * 0.5, y * 0.5, z * 0.5);
      }
    }
    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const a = lat * (lonBands + 1) + lon;
        const b = a + lonBands + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return { positions, normals, indices };
  }

  function buildCylinder(segments = 16, topR = 0.5, botR = 0.5) {
    const positions = [], normals = [], indices = [];
    const slope = botR - topR;
    for (let yIdx = 0; yIdx <= 1; yIdx++) {
      const y = yIdx === 0 ? 0.5 : -0.5;
      const r = yIdx === 0 ? topR : botR;
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const cx = Math.cos(a), cz = Math.sin(a);
        const len = Math.hypot(cx, slope, cz) || 1;
        positions.push(cx * r, y, cz * r);
        normals.push(cx / len, slope / len, cz / len);
      }
    }
    const stride = segments + 1;
    for (let i = 0; i < segments; i++) {
      indices.push(i, i + stride, i + 1, i + stride, i + stride + 1, i + 1);
    }
    // Top & bottom caps
    const topCenter = positions.length / 3;
    positions.push(0, 0.5, 0); normals.push(0, 1, 0);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      positions.push(Math.cos(a) * topR, 0.5, Math.sin(a) * topR);
      normals.push(0, 1, 0);
    }
    for (let i = 0; i < segments; i++) indices.push(topCenter, topCenter + 1 + i, topCenter + 2 + i);

    const botCenter = positions.length / 3;
    positions.push(0, -0.5, 0); normals.push(0, -1, 0);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      positions.push(Math.cos(a) * botR, -0.5, Math.sin(a) * botR);
      normals.push(0, -1, 0);
    }
    for (let i = 0; i < segments; i++) indices.push(botCenter, botCenter + 2 + i, botCenter + 1 + i);

    return { positions, normals, indices };
  }

  function buildBox() {
    const p = [
      // +Z
      -0.5,-0.5,0.5, 0.5,-0.5,0.5, 0.5,0.5,0.5, -0.5,0.5,0.5,
      // -Z
      0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5,0.5,-0.5, 0.5,0.5,-0.5,
      // +Y
      -0.5,0.5,0.5, 0.5,0.5,0.5, 0.5,0.5,-0.5, -0.5,0.5,-0.5,
      // -Y
      -0.5,-0.5,-0.5, 0.5,-0.5,-0.5, 0.5,-0.5,0.5, -0.5,-0.5,0.5,
      // +X
      0.5,-0.5,0.5, 0.5,-0.5,-0.5, 0.5,0.5,-0.5, 0.5,0.5,0.5,
      // -X
      -0.5,-0.5,-0.5, -0.5,-0.5,0.5, -0.5,0.5,0.5, -0.5,0.5,-0.5
    ];
    const n = [
      0,0,1, 0,0,1, 0,0,1, 0,0,1,
      0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
      0,1,0, 0,1,0, 0,1,0, 0,1,0,
      0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
      1,0,0, 1,0,0, 1,0,0, 1,0,0,
      -1,0,0, -1,0,0, -1,0,0, -1,0,0
    ];
    const indices = [];
    for (let f = 0; f < 6; f++) {
      const o = f * 4;
      indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return { positions: p, normals: n, indices };
  }

  function buildTorus(majorSeg = 26, minorSeg = 10, majorR = 0.5, minorR = 0.08) {
    const positions = [], normals = [], indices = [];
    for (let i = 0; i <= majorSeg; i++) {
      const u = (i / majorSeg) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j <= minorSeg; j++) {
        const v = (j / minorSeg) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const x = (majorR + minorR * cv) * cu;
        const y = minorR * sv;
        const z = (majorR + minorR * cv) * su;
        positions.push(x, y, z);
        normals.push(cv * cu, sv, cv * su);
      }
    }
    const stride = minorSeg + 1;
    for (let i = 0; i < majorSeg; i++) {
      for (let j = 0; j < minorSeg; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return { positions, normals, indices };
  }

  // ---------- WebGL Shaders ----------
  const CEL_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uWorld;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = uWorld * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNorm = normalize(mat3(uWorld) * aNorm);
      gl_Position = uProj * uView * wp;
    }
  `;

  const CEL_FS = `
    precision mediump float;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    uniform vec3 uCamPos;
    uniform vec3 uLightDir;
    uniform vec3 uColor;
    uniform vec3 uRimColor;
    uniform vec3 uFogColor;
    uniform float uFogDensity;
    uniform float uEmissive;
    uniform float uAlpha;
    void main() {
      vec3 N = normalize(vNorm);
      vec3 L = normalize(uLightDir);
      vec3 V = normalize(uCamPos - vWorldPos);
      float ndotl = dot(N, L);
      // 3-band anime cel shading
      float cel = ndotl > 0.45 ? 1.0 : (ndotl > -0.1 ? 0.72 : 0.46);
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), 28.0);
      float specBand = step(0.55, spec) * 0.25;
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
      vec3 lit = uColor * cel + vec3(specBand) + uRimColor * rim * 0.55 + uColor * uEmissive;
      float dist = length(uCamPos - vWorldPos);
      float fog = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
      vec3 finalCol = mix(lit, uFogColor, clamp(fog, 0.0, 0.92));
      gl_FragColor = vec4(finalCol, uAlpha);
    }
  `;

  const PARTICLE_VS = `
    attribute vec3 aPos;
    attribute vec3 aColor;
    attribute float aSize;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform float uPixelRatio;
    varying vec3 vColor;
    void main() {
      vec4 viewPos = uView * vec4(aPos, 1.0);
      gl_Position = uProj * viewPos;
      float dist = max(1.0, -viewPos.z);
      gl_PointSize = clamp((aSize * uPixelRatio * 240.0) / dist, 2.0, 72.0);
      vColor = aColor;
    }
  `;

  const PARTICLE_FS = `
    precision mediump float;
    varying vec3 vColor;
    void main() {
      vec2 c = gl_PointCoord - vec2(0.5);
      float d = length(c);
      if (d > 0.5) discard;
      float alpha = pow(1.0 - d * 2.0, 1.7);
      gl_FragColor = vec4(vColor, alpha);
    }
  `;

  function compileShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    return p;
  }

  // ---------- StageEngine Class ----------
  class StageEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: false });
      this.ok = !!this.gl;
      if (!this.ok) return;

      const gl = this.gl;
      this.celProg = createProgram(gl, CEL_VS, CEL_FS);
      this.partProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);

      this.celLocs = {
        aPos: gl.getAttribLocation(this.celProg, "aPos"),
        aNorm: gl.getAttribLocation(this.celProg, "aNorm"),
        uProj: gl.getUniformLocation(this.celProg, "uProj"),
        uView: gl.getUniformLocation(this.celProg, "uView"),
        uWorld: gl.getUniformLocation(this.celProg, "uWorld"),
        uCamPos: gl.getUniformLocation(this.celProg, "uCamPos"),
        uLightDir: gl.getUniformLocation(this.celProg, "uLightDir"),
        uColor: gl.getUniformLocation(this.celProg, "uColor"),
        uRimColor: gl.getUniformLocation(this.celProg, "uRimColor"),
        uFogColor: gl.getUniformLocation(this.celProg, "uFogColor"),
        uFogDensity: gl.getUniformLocation(this.celProg, "uFogDensity"),
        uEmissive: gl.getUniformLocation(this.celProg, "uEmissive"),
        uAlpha: gl.getUniformLocation(this.celProg, "uAlpha")
      };

      this.partLocs = {
        aPos: gl.getAttribLocation(this.partProg, "aPos"),
        aColor: gl.getAttribLocation(this.partProg, "aColor"),
        aSize: gl.getAttribLocation(this.partProg, "aSize"),
        uProj: gl.getUniformLocation(this.partProg, "uProj"),
        uView: gl.getUniformLocation(this.partProg, "uView"),
        uPixelRatio: gl.getUniformLocation(this.partProg, "uPixelRatio")
      };

      this.meshes = {
        sphere: this._uploadMesh(buildSphere(14, 20)),
        cylinder: this._uploadMesh(buildCylinder(16, 0.5, 0.5)),
        cone: this._uploadMesh(buildCylinder(14, 0.0, 0.5)),
        box: this._uploadMesh(buildBox()),
        torus: this._uploadMesh(buildTorus(26, 10, 0.5, 0.08))
      };

      this.pPosBuf = gl.createBuffer();
      this.pColBuf = gl.createBuffer();
      this.pSizeBuf = gl.createBuffer();

      this.projMat = Mat4.create();
      this.viewMat = Mat4.create();
      this.tmpMat = Mat4.create();

      this.bgColor = [0.98, 0.92, 0.96];
      this.fogColor = [0.98, 0.92, 0.96];
      this.fogDensity = 0.018;
      this.lightDir = [0.45, 0.85, 0.55];
      this.camPos = [0, 3.2, 10.5];

      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    _uploadMesh(data) {
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.positions), gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.normals), gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.indices), gl.STATIC_DRAW);

      return { posBuf, normBuf, idxBuf, count: data.indices.length };
    }

    resize() {
      if (!this.ok) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.dpr = dpr;
      this.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      this.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      this.gl.viewport(0, 0, this.width, this.height);
      Mat4.perspective(this.projMat, (46 * Math.PI) / 180, this.width / this.height, 0.1, 140);
    }

    beginFrame(eye, target) {
      if (!this.ok) return;
      const gl = this.gl;
      this.camPos = eye;
      Mat4.lookAt(this.viewMat, eye, target, [0, 1, 0]);
      gl.clearColor(this.bgColor[0], this.bgColor[1], this.bgColor[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.useProgram(this.celProg);
      gl.uniformMatrix4fv(this.celLocs.uProj, false, this.projMat);
      gl.uniformMatrix4fv(this.celLocs.uView, false, this.viewMat);
      gl.uniform3fv(this.celLocs.uCamPos, this.camPos);
      gl.uniform3fv(this.celLocs.uLightDir, this.lightDir);
      gl.uniform3fv(this.celLocs.uFogColor, this.fogColor);
      gl.uniform1f(this.celLocs.uFogDensity, this.fogDensity);
      this._activeMesh = null;
    }

    drawMesh(meshName, worldMat, color, rimColor = [1, 1, 1], emissive = 0.0, alpha = 1.0) {
      if (!this.ok) return;
      const gl = this.gl;
      const mesh = this.meshes[meshName];
      if (!mesh) return;

      if (alpha < 0.99) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
      } else {
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
      }

      if (this._activeMesh !== meshName) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
        gl.enableVertexAttribArray(this.celLocs.aPos);
        gl.vertexAttribPointer(this.celLocs.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
        gl.enableVertexAttribArray(this.celLocs.aNorm);
        gl.vertexAttribPointer(this.celLocs.aNorm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
        this._activeMesh = meshName;
      }

      gl.uniformMatrix4fv(this.celLocs.uWorld, false, worldMat);
      gl.uniform3fv(this.celLocs.uColor, color);
      gl.uniform3fv(this.celLocs.uRimColor, rimColor);
      gl.uniform1f(this.celLocs.uEmissive, emissive);
      gl.uniform1f(this.celLocs.uAlpha, alpha);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    drawParticles(positions, colors, sizes, count) {
      if (!this.ok || count <= 0) return;
      const gl = this.gl;
      gl.useProgram(this.partProg);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.depthMask(false);

      gl.uniformMatrix4fv(this.partLocs.uProj, false, this.projMat);
      gl.uniformMatrix4fv(this.partLocs.uView, false, this.viewMat);
      gl.uniform1f(this.partLocs.uPixelRatio, this.dpr || 1);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.pPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, positions.subarray(0, count * 3), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this.partLocs.aPos);
      gl.vertexAttribPointer(this.partLocs.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.pColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, colors.subarray(0, count * 3), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this.partLocs.aColor);
      gl.vertexAttribPointer(this.partLocs.aColor, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.pSizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sizes.subarray(0, count), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this.partLocs.aSize);
      gl.vertexAttribPointer(this.partLocs.aSize, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }

  global.Mat4 = Mat4;
  global.StageEngine = StageEngine;
})(window);
