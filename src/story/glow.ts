import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export function softBloom(strength: number, radius: number, threshold: number) {
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), strength, radius, threshold);
  // The stock blur weights are nearly flat, which draws a faint square around every small light.
  for (const blur of bloom.separableBlurMaterials) {
    const weights = blur.uniforms.gaussianCoefficients.value as number[];
    const raw = weights.map((_, i) => Math.exp(-0.5 * Math.pow(i / (weights.length / 2.6), 2)));
    const sum = raw.reduce((all, w, i) => all + (i ? 2 * w : w), 0);
    blur.uniforms.gaussianCoefficients.value = raw.map((w) => w / sum);
  }
  return bloom;
}

/** One tiling texture: r, g = distance to the web's threads (coarse, fine); b, a = soft and fine noise. */
export function bakeNoise(renderer: THREE.WebGLRenderer) {
  const target = new THREE.WebGLRenderTarget(1024, 1024, {
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    type: THREE.HalfFloatType, depthBuffer: false,
  });
  target.texture.anisotropy = 8;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec2 h2(vec2 p, float w){ p = mod(p, w); float n = h(p); return vec2(n, h(p + n + 7.1)); }
      float vn(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(mod(i,w)), h(mod(i+vec2(1,0),w)), f.x), mix(h(mod(i+vec2(0,1),w)), h(mod(i+vec2(1,1),w)), f.x), f.y); }
      float fb(vec2 u, float w){ float a = 0., b = .5; for(int i=0;i<5;i++){ a += b * vn(u * w, w); w *= 2.; b *= .5; } return a; }
      float web(vec2 p, float w){ vec2 n = floor(p), f = fract(p); vec2 mg, mr; float md = 8.;
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 r = g + h2(n+g, w) - f; float d = dot(r,r); if(d < md){ md = d; mr = r; mg = g; } }
        md = 8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g = mg + vec2(i,j); vec2 r = g + h2(n+g, w) - f; if(dot(mr-r, mr-r) > .00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); }
        return md; }
      void main(){ gl_FragColor = vec4(web(vUv * 12., 12.), web(vUv * 33. + 9., 33.), fb(vUv, 6.), fb(vUv + .37, 24.)); }`,
  }));
  renderer.setRenderTarget(target);
  renderer.render(quad, new THREE.Camera());
  renderer.setRenderTarget(null);
  quad.geometry.dispose();
  quad.material.dispose();
  return target.texture;
}
