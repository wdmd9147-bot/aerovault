import { noise3D } from "./noise";

/**
 * Procedural planet: fBm continents, drifting clouds, day/night terminator,
 * night-side city lights, ocean specular glint and atmospheric rim.
 */
export const planetVertex = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vObjPos;
varying vec3 vViewDir;

void main() {
  vObjPos = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = cameraPosition - worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const planetFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uLightDir;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uLand;
uniform vec3 uCity;
uniform vec3 uAtmosphere;

varying vec3 vWorldNormal;
varying vec3 vObjPos;
varying vec3 vViewDir;

${noise3D}

void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 v = normalize(vViewDir);
  vec3 l = normalize(uLightDir);
  vec3 sp = normalize(vObjPos);

  float h = fbm(sp * 1.8);
  float land = smoothstep(0.03, 0.09, h);
  vec3 ocean = mix(uDeep, uShallow, smoothstep(-0.45, 0.05, h));
  vec3 base = mix(ocean, uLand * (0.55 + h * 1.4), land);

  float clouds = smoothstep(0.05, 0.55, fbm(sp * 2.6 + vec3(uTime * 0.012, 0.0, uTime * 0.006)));
  base = mix(base, vec3(0.92, 0.95, 1.0), clouds * 0.6);

  float ndl = dot(n, l);
  float day = smoothstep(-0.12, 0.4, ndl);
  vec3 color = base * (0.015 + day * 1.15);

  float city = smoothstep(0.5, 0.85, snoise(sp * 34.0)) * land * (1.0 - clouds);
  color += uCity * city * (1.0 - smoothstep(-0.25, 0.05, ndl)) * 2.4;

  vec3 hv = normalize(l + v);
  color += pow(max(dot(n, hv), 0.0), 80.0) * (1.0 - land) * (1.0 - clouds) * day * 0.9;

  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  color += uAtmosphere * fresnel * smoothstep(-0.3, 0.6, ndl) * 1.2;

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

/**
 * Additive atmosphere shell, rendered back-face only and slightly larger than
 * the planet: glow peaks at the limb and fades smoothly into space.
 */
export const atmosphereVertex = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = cameraPosition - worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uLightDir;
uniform float uIntensity;

varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 v = normalize(vViewDir);
  float rim = smoothstep(0.0, 0.42, -dot(n, v));
  float lit = smoothstep(-0.5, 0.6, dot(n, normalize(uLightDir)));
  gl_FragColor = vec4(uColor, rim * rim * lit * uIntensity);
  #include <colorspace_fragment>
}
`;
