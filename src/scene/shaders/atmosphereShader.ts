/**
 * Atmospheric glow, drawn with additive blending on two shells:
 *
 * - Rim (front faces, just above the clouds): a Fresnel term that is ~0
 *   when looking straight down and rises towards the limb, where the line of
 *   sight passes through the most air.
 * - Halo (back faces, larger shell): visible only outside Earth's silhouette
 *   (the planet's depth hides the rest). It peaks at Earth's limb and fades
 *   to zero at the shell's own edge, like air thinning with altitude.
 *
 * Both are scaled by how sunlit that part of the atmosphere is, so the
 * day-side limb glows and the night-side limb almost disappears.
 * Everything is computed in world space, so it doesn't depend on Earth's
 * rotation or tilt.
 */

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

/** Shared lighting helper: how much sunlight reaches this part of the air. */
const sunlight = /* glsl */ `
  float sunlight(vec3 normal) {
    float sunDot = dot(normal, normalize(uSunDirection));
    // Light scatters a little past the terminator, then fades into night.
    return mix(uNightFloor, 1.0, smoothstep(-0.15, 0.5, sunDot));
  }
`

export const atmosphereRimFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uNightFloor;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  ${sunlight}

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), uPower);

    vec3 color = uColor * fresnel * uIntensity * sunlight(normal);
    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export const atmosphereHaloFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;
  uniform float uPower;
  uniform float uNightFloor;
  uniform float uLimbDot;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  ${sunlight}

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    // On back faces dot(normal, viewDir) runs from 0 at the halo's edge to
    // about -uLimbDot where the line of sight grazes Earth's surface.
    float t = clamp(-dot(normal, viewDir) / uLimbDot, 0.0, 1.0);
    float glow = pow(t, uPower);

    vec3 color = uColor * glow * uIntensity * sunlight(normal);
    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
