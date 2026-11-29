/**
 * Engine exhaust plume: additive, fades along its length and towards its
 * silhouette, with a hot white core and shock-diamond banding.
 */
export const plumeVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const plumeFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCore;
uniform float uIntensity;
uniform float uTime;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  float along = vUv.y;                       // 1 at the nozzle, 0 at the tail
  float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
  float edge = pow(facing, 1.6);
  float fade = pow(along, 2.2);
  float diamonds = 0.75 + 0.25 * sin(along * 38.0 - uTime * 30.0);
  vec3 color = mix(uColor, uCore, pow(along, 4.0) * facing);
  float alpha = edge * fade * diamonds * uIntensity;
  gl_FragColor = vec4(color * (1.0 + uIntensity * 2.0), alpha);
  #include <colorspace_fragment>
}
`;
