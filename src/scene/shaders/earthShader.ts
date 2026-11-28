/**
 * Earth surface shader: blends NASA Blue Marble (day) and Black Marble
 * (night lights) across the day/night terminator using the Sun direction.
 *
 * Normals are computed in world space so the lighting stays fixed to the
 * Sun while the planet mesh rotates underneath it.
 */

export const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform vec3 uSunDirection;
  uniform float uSunIntensity;
  uniform float uNightIntensity;
  uniform float uAmbient;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    float sunDot = dot(normal, normalize(uSunDirection));

    // Day side: diffuse sunlight with a little ambient fill.
    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 lit = dayColor * (max(sunDot, 0.0) * uSunIntensity + uAmbient);

    // Night side: city lights. The power curve keeps the dim blue land of
    // Black Marble dark so only the lights themselves glow.
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    vec3 lights = pow(nightColor, vec3(1.6)) * uNightIntensity;

    // Soft terminator: lights fade in through twilight.
    float dayAmount = smoothstep(-0.12, 0.18, sunDot);
    vec3 color = mix(lights + dayColor * uAmbient, lit, dayAmount);

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
