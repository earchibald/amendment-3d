// The bloom of the view: a soft light around each bright thing, as a lens or an eye gives. It uses three.js only.
// The view draws the scene into a picture with a wide range of light. This module takes the bright parts of that picture,
// makes them soft in smaller and smaller pictures, adds the sum to the scene, and draws the result with the tone mapping of the renderer.
import * as THREE from '/vendor/three.module.min.js';

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

// The bright parts, at half size. "knee" makes the limit soft, so a thing that is near the limit does not flash on and off.
const BRIGHT = `
  uniform sampler2D map; uniform vec2 texel; uniform float exposure, limit, knee, cap; varying vec2 vUv;
  void main() {
    vec3 c = 0.25 * (texture2D(map, vUv + texel * vec2(-0.5, -0.5)).rgb + texture2D(map, vUv + texel * vec2(0.5, -0.5)).rgb
      + texture2D(map, vUv + texel * vec2(-0.5, 0.5)).rgb + texture2D(map, vUv + texel * vec2(0.5, 0.5)).rgb);
    float top = max(c.r, max(c.g, c.b)) * exposure;
    c *= min(1.0, cap / max(top, 1e-4));
    float b = min(top, cap);
    float soft = clamp(b - limit + knee, 0.0, 2.0 * knee);
    float part = max(b - limit, soft * soft / (4.0 * knee + 1e-4)) / max(b, 1e-4);
    gl_FragColor = vec4(c * part, 1.0);
  }`;
// A smaller picture: each point is the mean of four points around it.
const DOWN = `
  uniform sampler2D map; uniform vec2 texel; varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(0.25 * (texture2D(map, vUv + texel * vec2(-1.0, -1.0)).rgb + texture2D(map, vUv + texel * vec2(1.0, -1.0)).rgb
      + texture2D(map, vUv + texel * vec2(-1.0, 1.0)).rgb + texture2D(map, vUv + texel * vec2(1.0, 1.0)).rgb), 1.0);
  }`;
// A larger picture: the picture of this size, and the smaller picture made soft.
const UP = `
  uniform sampler2D map, small; uniform vec2 texel; uniform float spread; varying vec2 vUv;
  void main() {
    vec2 d = texel * spread;
    vec3 s = (texture2D(small, vUv + vec2(-d.x, -d.y)).rgb + texture2D(small, vUv + vec2(d.x, -d.y)).rgb + texture2D(small, vUv + vec2(-d.x, d.y)).rgb + texture2D(small, vUv + vec2(d.x, d.y)).rgb
      + 2.0 * (texture2D(small, vUv + vec2(d.x, 0.0)).rgb + texture2D(small, vUv + vec2(-d.x, 0.0)).rgb + texture2D(small, vUv + vec2(0.0, d.y)).rgb + texture2D(small, vUv + vec2(0.0, -d.y)).rgb)
      + 4.0 * texture2D(small, vUv).rgb) / 16.0;
    gl_FragColor = vec4(texture2D(map, vUv).rgb + s, 1.0);
  }`;
// The result: the scene and the bloom, then the tone mapping and the colour space of the renderer.
const LAST = `
  #include <common>
  #include <dithering_pars_fragment>
  uniform sampler2D map, bloom; uniform float strength; varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(texture2D(map, vUv).rgb + strength * texture2D(bloom, vUv).rgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <dithering_fragment>
  }`;

// Makes the bloom for a renderer. "set" holds: strength, limit (the light above which a thing blooms, after the exposure), knee, cap (the most light of one point), spread and levels.
// It returns null when the graphics card cannot draw into a picture with a wide range of light. Then the view draws with no bloom.
export function makeBloom(renderer, set) {
  const gl = renderer.getContext();
  if (!renderer.capabilities.isWebGL2 || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
  const target = (samples, depth) => new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: depth, samples });
  const main = target(4, true), levels = Math.max(2, set.levels || 5);
  const down = [], up = [];
  for (let i = 0; i < levels; i++) { down.push(target(0, false)); if (i < levels - 1) up.push(target(0, false)); }
  const pass = (fragmentShader, uniforms, more) => new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...more });
  const bright = pass(BRIGHT, { map: { value: main.texture }, texel: { value: new THREE.Vector2() }, exposure: { value: 1 }, limit: { value: set.limit }, knee: { value: set.knee }, cap: { value: set.cap || 3 } });
  const smaller = pass(DOWN, { map: { value: null }, texel: { value: new THREE.Vector2() } });
  const larger = pass(UP, { map: { value: null }, small: { value: null }, texel: { value: new THREE.Vector2() }, spread: { value: set.spread } });
  const last = pass(LAST, { map: { value: main.texture }, bloom: { value: up[0].texture }, strength: { value: set.strength } }, { toneMapped: true, dithering: true });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bright), stage = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  stage.add(quad);
  const draw = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(stage, eye); };
  let width = 0, height = 0;
  return {
    // The size of the picture in points of the screen. The view calls it after each change of the size.
    setSize(w, h) {
      width = Math.max(2, Math.floor(w)); height = Math.max(2, Math.floor(h));
      main.setSize(width, height);
      for (let i = 0; i < levels; i++) {
        const lw = Math.max(1, width >> (i + 1)), lh = Math.max(1, height >> (i + 1));
        down[i].setSize(lw, lh);
        if (up[i]) up[i].setSize(lw, lh);
      }
    },
    // Draws one frame of the scene with the bloom.
    render(scene, camera) {
      if (!width) return renderer.render(scene, camera);
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      bright.uniforms.texel.value.set(1 / width, 1 / height);
      bright.uniforms.exposure.value = renderer.toneMappingExposure;
      draw(bright, down[0]);
      for (let i = 1; i < levels; i++) {
        smaller.uniforms.map.value = down[i - 1].texture;
        smaller.uniforms.texel.value.set(0.5 / down[i - 1].width, 0.5 / down[i - 1].height);
        draw(smaller, down[i]);
      }
      for (let i = levels - 2; i >= 0; i--) {
        const from = i === levels - 2 ? down[i + 1] : up[i + 1];
        larger.uniforms.map.value = down[i].texture;
        larger.uniforms.small.value = from.texture;
        larger.uniforms.texel.value.set(1 / from.width, 1 / from.height);
        draw(larger, up[i]);
      }
      draw(last, null);
    },
  };
}
