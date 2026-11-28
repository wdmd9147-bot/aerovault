/**
 * Cloud layer shader for NASA's Blue Marble (2002) cloud map.
 *
 * The map is greyscale cloud brightness; clear sky is a dark grey haze rather
 * than black, so opacity comes from a brightness threshold (uCoverageLow →
 * uCoverageHigh) instead of the raw value. That keeps clear skies fully
 * transparent and stops the planet looking wrapped in a white shell.
 *
 * Lighting matches the Earth shader: world-space normals, the same Sun
 * direction and the same day/night transition. On the night side clouds are
 * a faint cool grey at reduced opacity, so they remain just visible without
 * hiding the city lights underneath.
 */

export const cloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const cloudFragmentShader = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDirection;
  uniform float uSunIntensity;
  uniform float uAmbient;
  uniform float uLightWrap;
  uniform float uCoverageLow;
  uniform float uCoverageHigh;
  uniform float uOpacity;
  uniform vec3 uNightColor;
  uniform float uNightOpacity;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    float density = texture2D(uCloudMap, vUv).r;
    float coverage = smoothstep(uCoverageLow, uCoverageHigh, density);

    vec3 normal = normalize(vWorldNormal);
    float sunDot = dot(normal, normalize(uSunDirection));

    // Same terminator as the Earth shader so clouds and surface agree.
    float dayAmount = smoothstep(-0.12, 0.18, sunDot);

    // Clouds scatter light, so they stay bright further towards the
    // terminator than the ground does ("wrapped" diffuse lighting).
    float diffuse = clamp((sunDot + uLightWrap) / (1.0 + uLightWrap), 0.0, 1.0);
    vec3 dayColor = vec3(1.0) * (diffuse * uSunIntensity + uAmbient);
    vec3 color = mix(uNightColor, dayColor, dayAmount);

    float alpha = coverage * uOpacity * mix(uNightOpacity, 1.0, dayAmount);
    if (alpha < 0.003) discard;

    gl_FragColor = vec4(color, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
