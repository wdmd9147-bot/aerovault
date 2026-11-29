import { noise3D } from "./noise";

/**
 * GPU particle shader: noise-driven drift, twinkle, size attenuation and a
 * scroll-velocity "warp" that stretches and brightens points.
 */
export const particlesVertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uWarp;
uniform float uDrift;
uniform float uMaxSize;

attribute float aScale;
attribute float aSeed;

varying float vAlpha;
varying float vMix;

${noise3D}

void main() {
  vec3 p = position;
  float t = uTime * 0.04;
  p += vec3(
    snoise(p * 0.12 + vec3(t, aSeed, 0.0)),
    snoise(p * 0.12 + vec3(aSeed, t, 17.0)),
    snoise(p * 0.12 + vec3(31.0, aSeed, t))
  ) * uDrift;

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float size = uSize * aScale * (1.0 + uWarp * 2.5);
  // Perspective size attenuation, clamped so near particles never balloon.
  gl_PointSize = min(size * uPixelRatio * (10.0 / -mvPosition.z), uMaxSize * uPixelRatio);

  float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 2.0) + aSeed * 6.2831);
  vAlpha = twinkle * (0.65 + uWarp * 0.8);
  vMix = aSeed;
}
`;

export const particlesFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;

varying float vAlpha;
varying float vMix;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.5, 0.0, d);
  float glow = pow(core, 3.0);
  if (core < 0.01) discard;

  vec3 color = mix(uColorA, uColorB, smoothstep(0.6, 1.0, vMix));
  gl_FragColor = vec4(color, glow * vAlpha * uOpacity);
  #include <colorspace_fragment>
}
`;
