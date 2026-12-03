/** Body-fixed surface shading. Elevation provides the shared shoreline datum. */
export const surfaceWaterGlsl = `
  uniform float waterTime;
  uniform float waterDetail;

  // Fresnel blend adapted from Martin Renou's water shader. See THIRD_PARTY_NOTICES.md.
  vec3 shadeOcean(vec3 direction, float elevation, vec3 viewDirection, vec3 lightDirection) {
    vec3 wavePhase = direction.zxy * 1650000. + waterTime * vec3(.85, -.62, 1.05);
    float waveMask = 1. - smoothstep(.3, 1.3, length(fwidth(wavePhase)));
    vec3 waves = sin(wavePhase) * (.045 * waterDetail * waveMask);
    vec3 normal = normalize(direction + waves);
    float depth = max(0., -elevation);
    vec3 shallow = vec3(.065, .42, .36);
    vec3 deep = vec3(.006, .045, .124);
    vec3 transmittedColor = mix(shallow, deep, 1. - exp(-depth * .006));
    vec3 reflectedRay = reflect(-viewDirection, normal);
    float fresnel = mix(.035, 1., pow(1. - clamp(dot(normal, viewDirection), 0., 1.), 3.));
    vec3 reflectedColor = vec3(.17, .32, .45);
    float glint = pow(max(0., dot(reflectedRay, lightDirection)), mix(42., 120., waterDetail));
    reflectedColor += glint * vec3(1.9, 1.4, .82);
    vec3 color = mix(transmittedColor, reflectedColor, fresnel);
    float foam = (1. - smoothstep(.1, 2.8, depth)) * waterDetail;
    return mix(color, vec3(.62, .79, .75), foam * (.14 + .34 * waveMask * sin(wavePhase.x) * sin(wavePhase.x)));
  }
`
