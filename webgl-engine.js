/* ==========================================================================
   TAIPEI 101 AI HUB — WebGL Smooth PBR-Lite & Soft-Shadow 3D Diorama Engine
   Zero-boxy/non-voxel smooth geometry: RoundedBox, Capsule, Sphere, Torus, Cylinder
   ========================================================================== */

(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     4x4 Matrix Math Utilities (Column-Major for WebGL)
     ------------------------------------------------------------------------ */
  const Mat4 = {
    create() {
      const out = new Float32Array(16);
      out[0] = 1; out[5] = 1; out[10] = 1; out[15] = 1;
      return out;
    },
    identity(out) {
      out.fill(0);
      out[0] = 1; out[5] = 1; out[10] = 1; out[15] = 1;
      return out;
    },
    multiply(out, a, b) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      let b0, b1, b2, b3;
      for (let i = 0; i < 4; i++) {
        b0 = b[i * 4]; b1 = b[i * 4 + 1]; b2 = b[i * 4 + 2]; b3 = b[i * 4 + 3];
        out[i * 4]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      }
      return out;
    },
    perspective(out, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) / (near - far);
      out[11] = -1;
      out[14] = (2 * far * near) / (near - far);
      return out;
    },
    ortho(out, left, right, bottom, top, near, far) {
      const lr = 1 / (left - right);
      const bt = 1 / (bottom - top);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = -2 * lr;
      out[5] = -2 * bt;
      out[10] = 2 * nf;
      out[12] = (left + right) * lr;
      out[13] = (top + bottom) * bt;
      out[14] = (far + near) * nf;
      out[15] = 1;
      return out;
    },
    lookAt(out, eye, center, up) {
      let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    composeTRS(out, tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      const cx = Math.cos(rx), sX = Math.sin(rx);
      const cy = Math.cos(ry), sY = Math.sin(ry);
      const cz = Math.cos(rz), sZ = Math.sin(rz);

      // Rotation order Y * X * Z
      const r00 = cy * cz + sY * sX * sZ;
      const r01 = cx * sZ;
      const r02 = -sY * cz + cy * sX * sZ;

      const r10 = -cy * sZ + sY * sX * cz;
      const r11 = cx * cz;
      const r12 = sY * sZ + cy * sX * cz;

      const r20 = sY * cx;
      const r21 = -sX;
      const r22 = cy * cx;

      out[0] = r00 * sx; out[1] = r01 * sx; out[2] = r02 * sx; out[3] = 0;
      out[4] = r10 * sy; out[5] = r11 * sy; out[6] = r12 * sy; out[7] = 0;
      out[8] = r20 * sz; out[9] = r21 * sz; out[10] = r22 * sz; out[11] = 0;
      out[12] = tx;      out[13] = ty;      out[14] = tz;      out[15] = 1;
      return out;
    }
  };

  /* ------------------------------------------------------------------------
     High-Subdivision Smooth Geometry Generators (Interleaved Pos3 + Norm3)
     ------------------------------------------------------------------------ */
  const Geometry = {
    /* Watertight Smooth Beveled Rounded Box: core + normalize(p - core) * radius */
    roundedBox(w = 1, h = 1, d = 1, radius = 0.14, cornerSegs = 4) {
      const r = Math.min(radius, w * 0.48, h * 0.48, d * 0.48);
      const hx = Math.max(0.0001, w * 0.5 - r);
      const hy = Math.max(0.0001, h * 0.5 - r);
      const hz = Math.max(0.0001, d * 0.5 - r);

      const steps = cornerSegs * 2 + 2;
      const axisCoords = (halfCore) => {
        const arr = [];
        for (let i = 0; i <= cornerSegs; i++) {
          arr.push(-halfCore - r + (r * i) / cornerSegs);
        }
        for (let i = 0; i <= cornerSegs; i++) {
          arr.push(halfCore + (r * i) / cornerSegs);
        }
        return arr;
      };

      const xs = axisCoords(hx);
      const ys = axisCoords(hy);
      const zs = axisCoords(hz);
      const N = xs.length - 1; // steps - 1

      const verts = [];
      const indices = [];

      const projectRounded = (px, py, pz) => {
        const cx = Math.max(-hx, Math.min(hx, px));
        const cy = Math.max(-hy, Math.min(hy, py));
        const cz = Math.max(-hz, Math.min(hz, pz));
        let dx = px - cx, dy = py - cy, dz = pz - cz;
        const len = Math.hypot(dx, dy, dz);
        if (len < 1e-6) {
          // Determine dominant face normal fallback
          if (Math.abs(px) >= hx) dx = Math.sign(px);
          else if (Math.abs(py) >= hy) dy = Math.sign(py);
          else dz = Math.sign(pz);
        } else {
          dx /= len; dy /= len; dz /= len;
        }
        verts.push(cx + dx * r, cy + dy * r, cz + dz * r, dx, dy, dz);
      };

      const addFaceGrid = (evalPt, flip) => {
        const base = verts.length / 6;
        const cols = N + 1;
        for (let j = 0; j <= N; j++) {
          for (let i = 0; i <= N; i++) {
            const p = evalPt(i, j);
            projectRounded(p[0], p[1], p[2]);
          }
        }
        for (let j = 0; j < N; j++) {
          for (let i = 0; i < N; i++) {
            const a = base + j * cols + i;
            const b = a + 1;
            const c = a + cols;
            const dIdx = c + 1;
            if (!flip) {
              indices.push(a, b, dIdx, a, dIdx, c);
            } else {
              indices.push(a, dIdx, b, a, c, dIdx);
            }
          }
        }
      };

      // +Z, -Z, +X, -X, +Y, -Y faces
      addFaceGrid((i, j) => [xs[i], ys[j], hz + r], false);
      addFaceGrid((i, j) => [xs[i], ys[j], -hz - r], true);
      addFaceGrid((i, j) => [hx + r, ys[j], zs[i]], true);
      addFaceGrid((i, j) => [-hx - r, ys[j], zs[i]], false);
      addFaceGrid((i, j) => [xs[i], hy + r, zs[j]], true);
      addFaceGrid((i, j) => [xs[i], -hy - r, zs[j]], false);

      return {
        verts: new Float32Array(verts),
        indices: new Uint16Array(indices)
      };
    },

    /* Smooth Ellipsoid / Sphere */
    sphere(rx = 0.5, ry = 0.5, rz = 0.5, latSegs = 20, lonSegs = 28) {
      const verts = [];
      const indices = [];
      for (let y = 0; y <= latSegs; y++) {
        const v = y / latSegs;
        const phi = v * Math.PI;
        const sp = Math.sin(phi), cp = Math.cos(phi);
        for (let x = 0; x <= lonSegs; x++) {
          const u = x / lonSegs;
          const theta = u * Math.PI * 2;
          const st = Math.sin(theta), ct = Math.cos(theta);

          const ux = sp * ct;
          const uy = cp;
          const uz = sp * st;

          const px = ux * rx;
          const py = uy * ry;
          const pz = uz * rz;

          let nx = ux / (rx || 1), ny = uy / (ry || 1), nz = uz / (rz || 1);
          const nl = Math.hypot(nx, ny, nz) || 1;
          verts.push(px, py, pz, nx / nl, ny / nl, nz / nl);
        }
      }
      const cols = lonSegs + 1;
      for (let y = 0; y < latSegs; y++) {
        for (let x = 0; x < lonSegs; x++) {
          const a = y * cols + x;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
    },

    /* Smooth Pill Capsule (Centered at origin, total height = cylH + 2*r) */
    capsule(r = 0.35, cylH = 0.5, hemiSegs = 8, lonSegs = 22) {
      const verts = [];
      const indices = [];
      const halfH = cylH * 0.5;
      const rings = [];

      // Top pole to equator
      for (let i = 0; i <= hemiSegs; i++) {
        const phi = (i / hemiSegs) * (Math.PI * 0.5);
        rings.push({ yOff: halfH, sp: Math.sin(phi), cp: Math.cos(phi) });
      }
      // Bottom equator to bottom pole
      for (let i = 0; i <= hemiSegs; i++) {
        const phi = Math.PI * 0.5 + (i / hemiSegs) * (Math.PI * 0.5);
        rings.push({ yOff: -halfH, sp: Math.sin(phi), cp: Math.cos(phi) });
      }

      for (let j = 0; j < rings.length; j++) {
        const { yOff, sp, cp } = rings[j];
        for (let i = 0; i <= lonSegs; i++) {
          const th = (i / lonSegs) * Math.PI * 2;
          const nx = sp * Math.cos(th);
          const ny = cp;
          const nz = sp * Math.sin(th);
          verts.push(nx * r, yOff + ny * r, nz * r, nx, ny, nz);
        }
      }

      const cols = lonSegs + 1;
      for (let j = 0; j < rings.length - 1; j++) {
        for (let i = 0; i < lonSegs; i++) {
          const a = j * cols + i;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
    },

    /* Smooth Cylinder / Tapered Cone / Round Table / Tapered Architectural Segment */
    cylinder(rTop = 0.5, rBot = 0.5, h = 1.0, segs = 28) {
      const verts = [];
      const indices = [];
      const halfH = h * 0.5;
      const slopeY = (rBot - rTop) / (h || 1);

      // Smooth side wall
      for (let j = 0; j <= 1; j++) {
        const y = j === 0 ? halfH : -halfH;
        const rad = j === 0 ? rTop : rBot;
        for (let i = 0; i <= segs; i++) {
          const th = (i / segs) * Math.PI * 2;
          const ct = Math.cos(th), st = Math.sin(th);
          let nx = ct, ny = slopeY, nz = st;
          const nl = Math.hypot(nx, ny, nz) || 1;
          verts.push(ct * rad, y, st * rad, nx / nl, ny / nl, nz / nl);
        }
      }
      const cols = segs + 1;
      for (let i = 0; i < segs; i++) {
        const a = i, b = i + 1, c = cols + i, d = cols + i + 1;
        indices.push(a, b, c, b, d, c);
      }

      // Top cap
      if (rTop > 0.001) {
        const centerIdx = verts.length / 6;
        verts.push(0, halfH, 0, 0, 1, 0);
        for (let i = 0; i <= segs; i++) {
          const th = (i / segs) * Math.PI * 2;
          verts.push(Math.cos(th) * rTop, halfH, Math.sin(th) * rTop, 0, 1, 0);
        }
        for (let i = 0; i < segs; i++) {
          indices.push(centerIdx, centerIdx + 1 + i + 1, centerIdx + 1 + i);
        }
      }

      // Bottom cap
      if (rBot > 0.001) {
        const centerIdx = verts.length / 6;
        verts.push(0, -halfH, 0, 0, -1, 0);
        for (let i = 0; i <= segs; i++) {
          const th = (i / segs) * Math.PI * 2;
          verts.push(Math.cos(th) * rBot, -halfH, Math.sin(th) * rBot, 0, -1, 0);
        }
        for (let i = 0; i < segs; i++) {
          indices.push(centerIdx, centerIdx + 1 + i, centerIdx + 1 + i + 1);
        }
      }

      return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
    },

    /* Plump Glossy 3D Torus (Swim Rings, Crown Bands, Halos, Headphones) */
    torus(R = 0.45, r = 0.16, tubSegs = 32, radSegs = 16) {
      const verts = [];
      const indices = [];
      for (let j = 0; j <= radSegs; j++) {
        const v = (j / radSegs) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        for (let i = 0; i <= tubSegs; i++) {
          const u = (i / tubSegs) * Math.PI * 2;
          const cu = Math.cos(u), su = Math.sin(u);
          const px = (R + r * cv) * cu;
          const py = r * sv;
          const pz = (R + r * cv) * su;
          verts.push(px, py, pz, cv * cu, sv, cv * su);
        }
      }
      const cols = tubSegs + 1;
      for (let j = 0; j < radSegs; j++) {
        for (let i = 0; i < tubSegs; i++) {
          const a = j * cols + i;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
    },

    /* Tapered 4-Sided Architectural Frustum with Beveled Corners (Taipei 101 Bamboo Tiers!) */
    bambooTier(wBot = 5.0, wTop = 5.8, h = 3.0, bevel = 0.35) {
      const ring = (w, y) => {
        const hw = w * 0.5;
        const b = Math.min(bevel, hw * 0.35);
        // 8-point octagonal beveled perimeter around Y
        return [
          [hw - b, y, hw], [hw, y, hw - b],
          [hw, y, -hw + b], [hw - b, y, -hw],
          [-hw + b, y, -hw], [-hw, y, -hw + b],
          [-hw, y, hw - b], [-hw + b, y, hw]
        ];
      };

      const bot = ring(wBot, -h * 0.5);
      const top = ring(wTop, h * 0.5);
      const verts = [];
      const indices = [];

      // 8 Faceted Bevel Walls
      for (let i = 0; i < 8; i++) {
        const ni = (i + 1) % 8;
        const p0 = bot[i], p1 = bot[ni], p2 = top[ni], p3 = top[i];
        const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
        const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        const base = verts.length / 6;
        verts.push(
          p0[0], p0[1], p0[2], nx, ny, nz,
          p1[0], p1[1], p1[2], nx, ny, nz,
          p2[0], p2[1], p2[2], nx, ny, nz,
          p3[0], p3[1], p3[2], nx, ny, nz
        );
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }

      // Top Cap
      const topCenter = verts.length / 6;
      verts.push(0, h * 0.5, 0, 0, 1, 0);
      for (let i = 0; i < 8; i++) {
        verts.push(top[i][0], top[i][1], top[i][2], 0, 1, 0);
      }
      for (let i = 0; i < 8; i++) {
        indices.push(topCenter, topCenter + 1 + i, topCenter + 1 + ((i + 1) % 8));
      }

      return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
    }
  };

  /* ------------------------------------------------------------------------
     GLSL Shaders:
     1. Sky Dome Backdrop Shader
     2. Depth Shadow Pass Shader (RGBA Packed 16-bit/24-bit Depth)
     3. Main Per-Pixel Blinn-Phong + Hemisphere + Fresnel + PCF Soft Shadow + Procedural Materials
     ------------------------------------------------------------------------ */

  const SKY_VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }
  `;

  const SKY_FS = `
    precision mediump float;
    varying vec2 vUv;
    uniform vec3 uSkyTop;
    uniform vec3 uSkyMid;
    uniform vec3 uSkyBot;
    uniform float uNightFactor;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      float t = clamp(vUv.y, 0.0, 1.0);
      vec3 col = t < 0.48
        ? mix(uSkyBot, uSkyMid, t / 0.48)
        : mix(uSkyMid, uSkyTop, (t - 0.48) / 0.52);

      // Subtle atmospheric sun/moon glow
      vec2 sunPos = vec2(0.76, 0.72);
      float dSun = length((vUv - sunPos) * vec2(1.5, 1.0));
      col += vec3(1.0, 0.92, 0.76) * exp(-dSun * 6.5) * (1.0 - uNightFactor * 0.65) * 0.35;

      // Twinkling night stars
      if (uNightFactor > 0.05 && vUv.y > 0.38) {
        vec2 grid = floor(vUv * vec2(90.0, 48.0));
        float h = hash(grid);
        if (h > 0.965) {
          vec2 f = fract(vUv * vec2(90.0, 48.0)) - 0.5;
          float star = smoothstep(0.18, 0.02, length(f));
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.8 + h * 40.0);
          col += vec3(0.92, 0.96, 1.0) * star * twinkle * uNightFactor * smoothstep(0.38, 0.62, vUv.y);
        }
      }
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const SHADOW_VS = `
    attribute vec3 aPos;
    uniform mat4 uLightVP;
    uniform mat4 uModel;
    void main() {
      gl_Position = uLightVP * uModel * vec4(aPos, 1.0);
    }
  `;

  const SHADOW_FS = `
    precision highp float;
    vec4 packDepth(const in float depth) {
      const vec4 bitShift = vec4(256.0*256.0*256.0, 256.0*256.0, 256.0, 1.0);
      const vec4 bitMask  = vec4(0.0, 1.0/256.0, 1.0/256.0, 1.0/256.0);
      vec4 res = fract(depth * bitShift);
      res -= res.xxyz * bitMask;
      return res;
    }
    void main() {
      gl_FragColor = packDepth(gl_FragCoord.z);
    }
  `;

  const MAIN_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uVP;
    uniform mat4 uLightVP;
    uniform mat4 uModel;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec4 vShadowCoord;

    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      // Transform normal properly under non-uniform scale via upper 3x3
      mat3 m3 = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz);
      vec3 s2 = vec3(
        max(1e-5, dot(m3[0], m3[0])),
        max(1e-5, dot(m3[1], m3[1])),
        max(1e-5, dot(m3[2], m3[2]))
      );
      vWorldNorm = normalize(m3 * (aNorm / s2));
      vShadowCoord = uLightVP * wp;
      gl_Position = uVP * wp;
    }
  `;

  const MAIN_FS = `
    precision highp float;
    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec4 vShadowCoord;

    uniform vec3 uCamPos;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uSkyAmbient;
    uniform vec3 uGroundAmbient;
    uniform vec3 uFogColor;
    uniform float uTime;
    uniform float uNightFactor;

    uniform vec3 uBaseColor;
    uniform float uAlpha;
    uniform float uRoughness;
    uniform float uEmissive;
    uniform float uMatType; // 0: smooth toy/plastic/metal, 1: teak wood deck, 2: pool water, 3: 101 glass facade, 4: soft carpet

    float unpackDepth(const in vec4 rgbaDepth) {
      const vec4 bitShift = vec4(1.0/(256.0*256.0*256.0), 1.0/(256.0*256.0), 1.0/256.0, 1.0);
      return dot(rgbaDepth, bitShift);
    }

    uniform sampler2D uShadowMap;
    uniform float uShadowTexel;
    uniform float uShadowEnabled;

    float sampleShadow(vec4 sc, float ndotl) {
      if (uShadowEnabled < 0.5) return 1.0;
      vec3 proj = sc.xyz / sc.w;
      proj = proj * 0.5 + 0.5;
      if (proj.x < 0.02 || proj.x > 0.98 || proj.y < 0.02 || proj.y > 0.98 || proj.z > 0.995) {
        return 1.0;
      }
      float bias = max(0.0022 * (1.0 - ndotl), 0.0012);
      float texel = uShadowTexel;
      float lit = 0.0;
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          float d = unpackDepth(texture2D(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel));
          lit += (proj.z - bias <= d) ? 1.0 : 0.0;
        }
      }
      return mix(0.56, 1.0, lit / 9.0);
    }

    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 L = normalize(uSunDir);

      vec3 albedo = uBaseColor;
      float rough = uRoughness;
      float emissive = uEmissive;

      // Material 1: Warm Architectural Teak Wood Planks
      if (uMatType > 0.5 && uMatType < 1.5) {
        float plankZ = fract(vWorldPos.z * 1.45);
        float plankId = floor(vWorldPos.z * 1.45);
        float seam = smoothstep(0.0, 0.045, plankZ) * smoothstep(1.0, 0.955, plankZ);
        float grain = sin(vWorldPos.x * 3.8 + plankId * 2.7 + sin(vWorldPos.z * 16.0) * 0.5) * 0.045;
        albedo = albedo * (0.93 + 0.07 * seam) + vec3(grain * 0.55, grain * 0.38, grain * 0.2);
        rough = 0.58;
      }
      // Material 2: Sparkling Animated Infinity Pool Water
      else if (uMatType > 1.5 && uMatType < 2.5) {
        float w1 = sin(vWorldPos.x * 3.2 + uTime * 2.4) * cos(vWorldPos.z * 3.6 - uTime * 1.9);
        float w2 = sin((vWorldPos.x + vWorldPos.z) * 5.0 - uTime * 3.1);
        N = normalize(vec3(w1 * 0.11 + w2 * 0.06, 1.0, -w1 * 0.09 + w2 * 0.07));
        float caustic = smoothstep(0.35, 0.95, 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4));
        albedo = mix(albedo, vec3(0.68, 0.96, 1.0), caustic * 0.26);
        rough = 0.12;
      }
      // Material 3: Taipei 101 Structural Jade Glass Curtain Wall
      else if (uMatType > 2.5 && uMatType < 3.5) {
        float gx = abs(fract(vWorldPos.x * 1.6) - 0.5);
        float gy = abs(fract(vWorldPos.y * 1.35) - 0.5);
        float mullion = smoothstep(0.42, 0.48, max(gx, gy));
        albedo = mix(albedo, albedo * 1.28 + vec3(0.08, 0.14, 0.13), mullion * 0.55);
        if (uNightFactor > 0.3) {
          float winGlow = step(0.35, fract(sin(floor(vWorldPos.y * 1.35) * 19.3 + floor(vWorldPos.x * 1.6) * 7.1) * 437.5));
          emissive = max(emissive, winGlow * (1.0 - mullion) * 0.38 * uNightFactor);
        }
        rough = 0.18;
      }
      // Material 4: Woven Plush Lounge Carpet
      else if (uMatType > 3.5 && uMatType < 4.5) {
        float weave = sin(vWorldPos.x * 28.0) * sin(vWorldPos.z * 28.0) * 0.025;
        albedo += vec3(weave);
        rough = 0.88;
      }

      // Hemisphere Sky/Ground Ambient Bounce
      float hemi = N.y * 0.5 + 0.5;
      vec3 ambient = mix(uGroundAmbient, uSkyAmbient, hemi);

      // Direct Sun/Moon Diffuse + PCF Soft Shadow
      float ndotl = max(dot(N, L), 0.0);
      float shadow = (emissive > 0.55) ? 1.0 : sampleShadow(vShadowCoord, ndotl);
      vec3 diffuse = uSunColor * ndotl * shadow;

      // Smooth Blinn-Phong Specular Highlight (gives characters that glossy vinyl designer-toy finish!)
      vec3 H = normalize(L + V);
      float shininess = mix(110.0, 10.0, clamp(rough, 0.05, 1.0));
      float specStrength = mix(0.68, 0.04, clamp(rough, 0.05, 1.0));
      float spec = pow(max(dot(N, H), 0.0), shininess) * specStrength * shadow;

      // Soft Fresnel Rim Highlight (separates rounded characters cleanly from background!)
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
      vec3 rim = uSkyAmbient * fresnel * mix(0.38, 0.08, rough);

      vec3 color = albedo * (ambient + diffuse) + vec3(spec) + rim;
      color = mix(color, albedo * 1.18, clamp(emissive, 0.0, 1.0));

      // Subtle atmospheric distance perspective haze for distant city buildings
      float camDist = length(vWorldPos - uCamPos);
      float fog = smoothstep(42.0, 118.0, camDist);
      color = mix(color, uFogColor, fog * 0.62);

      gl_FragColor = vec4(color, uAlpha);
    }
  `;

  /* ------------------------------------------------------------------------
     WebGL Renderer Class
     ------------------------------------------------------------------------ */
  class DioramaRenderer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl', {
        antialias: true,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: 'high-performance'
      });
      this.gl = gl;
      if (!gl) throw new Error('WebGL unavailable');

      this.shadowSize = options.shadowSize || 1024;
      this.shadowSupported = false;
      this.contextLost = false;
      this.meshes = {};
      this.width = 800;
      this.height = 500;
      this.dpr = 1;

      this.matProj = Mat4.create();
      this.matView = Mat4.create();
      this.matVP = Mat4.create();
      this.matLightProj = Mat4.create();
      this.matLightView = Mat4.create();
      this.matLightVP = Mat4.create();
      this.tmpModel = Mat4.create();
      this._opaqueItems = [];
      this._transItems = [];

      this._onContextLost = (e) => {
        e.preventDefault();
        this.contextLost = true;
      };
      this._onContextRestored = () => {
        this.contextLost = false;
        this.meshes = {};
        try {
          this._initResources();
        } catch (err) {
          console.error('WebGL context restore failed:', err);
          this.contextLost = true;
        }
      };
      this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
      this.canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);

      this._initResources();
    }

    _initResources() {
      this._initShaders();
      this._initSkyQuad();
      this._initShadowFBO(this.shadowSize);
      this._initCoreMeshes();
    }

    _compile(type, src) {
      const gl = this.gl;
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) || 'Unknown shader compile error';
        gl.deleteShader(s);
        throw new Error(`Shader compile failed: ${log}`);
      }
      return s;
    }

    _link(vsSrc, fsSrc) {
      const gl = this.gl;
      const vs = this._compile(gl.VERTEX_SHADER, vsSrc);
      const fs = this._compile(gl.FRAGMENT_SHADER, fsSrc);
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(p) || 'Unknown program link error';
        gl.deleteProgram(p);
        throw new Error(`Shader link failed: ${log}`);
      }
      return p;
    }

    _initShaders() {
      const gl = this.gl;
      this.progSky = this._link(SKY_VS, SKY_FS);
      this.skyLoc = {
        aPos: gl.getAttribLocation(this.progSky, 'aPos'),
        uSkyTop: gl.getUniformLocation(this.progSky, 'uSkyTop'),
        uSkyMid: gl.getUniformLocation(this.progSky, 'uSkyMid'),
        uSkyBot: gl.getUniformLocation(this.progSky, 'uSkyBot'),
        uNightFactor: gl.getUniformLocation(this.progSky, 'uNightFactor'),
        uTime: gl.getUniformLocation(this.progSky, 'uTime')
      };

      this.progShadow = this._link(SHADOW_VS, SHADOW_FS);
      this.shadowLoc = {
        aPos: gl.getAttribLocation(this.progShadow, 'aPos'),
        uLightVP: gl.getUniformLocation(this.progShadow, 'uLightVP'),
        uModel: gl.getUniformLocation(this.progShadow, 'uModel')
      };

      this.progMain = this._link(MAIN_VS, MAIN_FS);
      const u = (name) => gl.getUniformLocation(this.progMain, name);
      this.mainLoc = {
        aPos: gl.getAttribLocation(this.progMain, 'aPos'),
        aNorm: gl.getAttribLocation(this.progMain, 'aNorm'),
        uVP: u('uVP'),
        uLightVP: u('uLightVP'),
        uModel: u('uModel'),
        uCamPos: u('uCamPos'),
        uSunDir: u('uSunDir'),
        uSunColor: u('uSunColor'),
        uSkyAmbient: u('uSkyAmbient'),
        uGroundAmbient: u('uGroundAmbient'),
        uFogColor: u('uFogColor'),
        uTime: u('uTime'),
        uNightFactor: u('uNightFactor'),
        uBaseColor: u('uBaseColor'),
        uAlpha: u('uAlpha'),
        uRoughness: u('uRoughness'),
        uEmissive: u('uEmissive'),
        uMatType: u('uMatType'),
        uShadowMap: u('uShadowMap'),
        uShadowTexel: u('uShadowTexel'),
        uShadowEnabled: u('uShadowEnabled')
      };
    }

    _initSkyQuad() {
      const gl = this.gl;
      this.skyVBO = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVBO);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
    }

    _initShadowFBO(size) {
      const gl = this.gl;
      this.shadowSize = size;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);

      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        console.warn(`Shadow FBO incomplete (0x${status.toString(16)}); disabling shadows.`);
        gl.deleteFramebuffer(fbo);
        gl.deleteRenderbuffer(rb);
        gl.deleteTexture(tex);
        this.shadowTex = null;
        this.shadowRB = null;
        this.shadowFBO = null;
        this.shadowSupported = false;
        return;
      }

      this.shadowTex = tex;
      this.shadowRB = rb;
      this.shadowFBO = fbo;
      this.shadowSupported = true;
    }

    registerMesh(name, geom) {
      const gl = this.gl;
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, geom.verts, gl.STATIC_DRAW);

      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

      this.meshes[name] = { vbo, ibo, count: geom.indices.length };
    }

    _initCoreMeshes() {
      // Reusable Smooth Primitives Library
      this.registerMesh('rbox', Geometry.roundedBox(1, 1, 1, 0.16, 4));
      this.registerMesh('rboxSoft', Geometry.roundedBox(1, 1, 1, 0.32, 5));
      this.registerMesh('panel', Geometry.roundedBox(1, 1, 1, 0.05, 2));
      this.registerMesh('sphere', Geometry.sphere(0.5, 0.5, 0.5, 22, 30));
      this.registerMesh('capsule', Geometry.capsule(0.32, 0.46, 8, 22));
      this.registerMesh('cyl', Geometry.cylinder(0.5, 0.5, 1.0, 30));
      this.registerMesh('cone', Geometry.cylinder(0.04, 0.5, 1.0, 26));
      this.registerMesh('taperLeg', Geometry.cylinder(0.5, 0.28, 1.0, 18));
      this.registerMesh('torus', Geometry.torus(0.42, 0.15, 32, 16));
      this.registerMesh('thinRing', Geometry.torus(0.48, 0.06, 32, 12));
      this.registerMesh('bambooTier', Geometry.bambooTier(0.86, 1.0, 1.0, 0.09));
      this.registerMesh('bambooBase', Geometry.bambooTier(1.0, 0.76, 1.0, 0.08));
    }

    resize(w, h, dpr) {
      this.width = w;
      this.height = h;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }

    projectToScreen(wx, wy, wz) {
      const m = this.matVP;
      const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
      const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
      const cz = m[2] * wx + m[6] * wy + m[10] * wz + m[14];
      const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
      if (cw <= 0.1) return null;
      const ndcX = cx / cw;
      const ndcY = cy / cw;
      return {
        sx: (ndcX * 0.5 + 0.5) * this.width,
        sy: (0.5 - ndcY * 0.5) * this.height,
        depth: cw
      };
    }

    render(items, camera, env, timeSec) {
      if (this.contextLost) return;
      const gl = this.gl;
      const aspect = this.width / Math.max(1, this.height);

      Mat4.perspective(this.matProj, 40 * (Math.PI / 180), aspect, 0.8, 220.0);
      Mat4.lookAt(this.matView, camera.eye, camera.target, [0, 1, 0]);
      Mat4.multiply(this.matVP, this.matProj, this.matView);

      // Sun/Moon Orthographic Shadow Frustum covering the Rooftop Deck
      const sd = env.sunDir;
      const lightEye = [sd[0] * 36, sd[1] * 36, sd[2] * 36];
      Mat4.ortho(this.matLightProj, -18.5, 18.5, -18.5, 18.5, 4.0, 78.0);
      Mat4.lookAt(this.matLightView, lightEye, [0, 0, 0], [0, 1, 0]);
      Mat4.multiply(this.matLightVP, this.matLightProj, this.matLightView);

      const opaqueItems = this._opaqueItems;
      const transItems = this._transItems;
      opaqueItems.length = 0;
      transItems.length = 0;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.matrix || !it.static) {
          if (!it.matrix) it.matrix = Mat4.create();
          Mat4.composeTRS(
            it.matrix,
            it.x || 0, it.y || 0, it.z || 0,
            it.rx || 0, it.ry || 0, it.rz || 0,
            it.sx !== undefined ? it.sx : 1,
            it.sy !== undefined ? it.sy : 1,
            it.sz !== undefined ? it.sz : 1
          );
        }
        if ((it.alpha !== undefined ? it.alpha : 1) < 0.99) {
          const dx = (it.x || 0) - camera.eye[0];
          const dy = (it.y || 0) - camera.eye[1];
          const dz = (it.z || 0) - camera.eye[2];
          it._dist2 = dx * dx + dy * dy + dz * dz;
          transItems.push(it);
        } else {
          opaqueItems.push(it);
        }
      }

      // Sort opaque items by mesh name to minimize VBO/IBO rebinds across both passes
      opaqueItems.sort((a, b) => (a.mesh < b.mesh ? -1 : a.mesh > b.mesh ? 1 : 0));

      // ------------------------------------------------------------------
      // PASS 1: Directional Soft Shadow Map Pass
      // ------------------------------------------------------------------
      if (this.shadowSupported && this.shadowFBO) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
        gl.viewport(0, 0, this.shadowSize, this.shadowSize);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);

        gl.useProgram(this.progShadow);
        gl.uniformMatrix4fv(this.shadowLoc.uLightVP, false, this.matLightVP);
        if (this.shadowLoc.aPos >= 0) gl.enableVertexAttribArray(this.shadowLoc.aPos);

        let lastMesh = null;
        for (let i = 0; i < opaqueItems.length; i++) {
          const it = opaqueItems[i];
          if (it.castShadow === false) continue;
          const m = this.meshes[it.mesh];
          if (!m) continue;
          if (m !== lastMesh) {
            gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
            gl.vertexAttribPointer(this.shadowLoc.aPos, 3, gl.FLOAT, false, 24, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
            lastMesh = m;
          }
          gl.uniformMatrix4fv(this.shadowLoc.uModel, false, it.matrix);
          gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        }
        if (this.shadowLoc.aPos >= 0) gl.disableVertexAttribArray(this.shadowLoc.aPos);
      }

      // ------------------------------------------------------------------
      // PASS 2: Main Screen Beauty Pass (Sky + Lit Smooth Meshes + Glass)
      // ------------------------------------------------------------------
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 2A. Atmospheric Sky Dome
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(this.progSky);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVBO);
      if (this.skyLoc.aPos >= 0) {
        gl.enableVertexAttribArray(this.skyLoc.aPos);
        gl.vertexAttribPointer(this.skyLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      }
      gl.uniform3fv(this.skyLoc.uSkyTop, env.skyTop);
      gl.uniform3fv(this.skyLoc.uSkyMid, env.skyMid);
      gl.uniform3fv(this.skyLoc.uSkyBot, env.skyBot);
      gl.uniform1f(this.skyLoc.uNightFactor, env.nightFactor);
      gl.uniform1f(this.skyLoc.uTime, timeSec);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (this.skyLoc.aPos >= 0) gl.disableVertexAttribArray(this.skyLoc.aPos);

      // 2B. Opaque Smooth Meshes
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.disable(gl.BLEND);

      gl.useProgram(this.progMain);
      gl.uniformMatrix4fv(this.mainLoc.uVP, false, this.matVP);
      gl.uniformMatrix4fv(this.mainLoc.uLightVP, false, this.matLightVP);
      gl.uniform3fv(this.mainLoc.uCamPos, camera.eye);
      gl.uniform3fv(this.mainLoc.uSunDir, env.sunDir);
      gl.uniform3fv(this.mainLoc.uSunColor, env.sunColor);
      gl.uniform3fv(this.mainLoc.uSkyAmbient, env.skyAmbient);
      gl.uniform3fv(this.mainLoc.uGroundAmbient, env.groundAmbient);
      gl.uniform3fv(this.mainLoc.uFogColor, env.skyBot);
      gl.uniform1f(this.mainLoc.uTime, timeSec);
      gl.uniform1f(this.mainLoc.uNightFactor, env.nightFactor);
      gl.uniform1f(this.mainLoc.uShadowTexel, 1.0 / this.shadowSize);
      gl.uniform1f(this.mainLoc.uShadowEnabled, this.shadowSupported ? 1.0 : 0.0);

      if (this.shadowSupported && this.shadowTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
        gl.uniform1i(this.mainLoc.uShadowMap, 0);
      }

      if (this.mainLoc.aPos >= 0) gl.enableVertexAttribArray(this.mainLoc.aPos);
      if (this.mainLoc.aNorm >= 0) gl.enableVertexAttribArray(this.mainLoc.aNorm);

      const drawBatch = (list) => {
        let prev = null;
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          const m = this.meshes[it.mesh];
          if (!m) continue;
          if (m !== prev) {
            gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
            gl.vertexAttribPointer(this.mainLoc.aPos, 3, gl.FLOAT, false, 24, 0);
            gl.vertexAttribPointer(this.mainLoc.aNorm, 3, gl.FLOAT, false, 24, 12);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
            prev = m;
          }
          gl.uniformMatrix4fv(this.mainLoc.uModel, false, it.matrix);
          gl.uniform3fv(this.mainLoc.uBaseColor, it.rgb);
          gl.uniform1f(this.mainLoc.uAlpha, it.alpha !== undefined ? it.alpha : 1.0);
          gl.uniform1f(this.mainLoc.uRoughness, it.rough !== undefined ? it.rough : 0.35);
          gl.uniform1f(this.mainLoc.uEmissive, it.emissive || 0.0);
          gl.uniform1f(this.mainLoc.uMatType, it.matType || 0.0);
          gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        }
      };

      drawBatch(opaqueItems);

      // 2C. Translucent Glass & Water Surfaces (Sorted Back-to-Front)
      if (transItems.length > 0) {
        transItems.sort((a, b) => b._dist2 - a._dist2);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        drawBatch(transItems);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }

      if (this.mainLoc.aPos >= 0) gl.disableVertexAttribArray(this.mainLoc.aPos);
      if (this.mainLoc.aNorm >= 0) gl.disableVertexAttribArray(this.mainLoc.aNorm);
    }

    dispose() {
      const gl = this.gl;
      this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
      this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored, false);
      Object.values(this.meshes).forEach((m) => {
        gl.deleteBuffer(m.vbo);
        gl.deleteBuffer(m.ibo);
      });
      this.meshes = {};
      if (this.skyVBO) gl.deleteBuffer(this.skyVBO);
      if (this.shadowTex) gl.deleteTexture(this.shadowTex);
      if (this.shadowRB) gl.deleteRenderbuffer(this.shadowRB);
      if (this.shadowFBO) gl.deleteFramebuffer(this.shadowFBO);
      if (this.progSky) gl.deleteProgram(this.progSky);
      if (this.progShadow) gl.deleteProgram(this.progShadow);
      if (this.progMain) gl.deleteProgram(this.progMain);
    }
  }

  function hexToVec3(hex) {
    if (typeof hex !== 'string') return [0.5, 0.5, 0.5];
    let clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0.5, 0.5, 0.5];
    const n = parseInt(clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const api = {
    DioramaRenderer,
    Geometry,
    Mat4,
    hexToVec3
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.DioramaEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
