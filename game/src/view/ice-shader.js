// Shaved ice stands up as white crunchy relief; where a stone or a brush has been, slick blue ice shows through.
export const ICE_UNIFORMS = /* glsl */ `
uniform sampler2D uDepth, uBrushed;
uniform vec4 uSheet;      // x0, -half, length, width
uniform vec3 uTwelve, uFour, uButton, uScoop;
uniform vec4 uMarks;      // near hog, far hog, tee, back line
varying vec2 vSpot;
// Metres above bare ice. A tipped scoop is drawn half as tall again as it plays, so it reads as a hill from above.
float standing(float d) { return d * 0.05 + max(0.0, d - 1.6) * 0.09; }
`;

export const ICE_VERTEX = /* glsl */ `
#include <begin_vertex>
vSpot = position.xz;
vec2 iceUv = (vSpot - uSheet.xy) / uSheet.zw;
transformed.y += standing(min(texture2D(uDepth, iceUv).r, 4.0));
`;

export const ICE_HELPERS = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float bumps(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float crunch(vec2 p) { return bumps(p * 17.0) * 0.55 + bumps(p * 41.0) * 0.3 + bumps(p * 90.0) * 0.15; }
float iceDepth(vec2 p) { return min(texture2D(uDepth, (p - uSheet.xy) / uSheet.zw).r, 4.0); }
float stripe(float at, float x, float w) { return 1.0 - smoothstep(w, w + 0.012, abs(x - at)); }

// A darker rim where one ring's syrup soaked in deepest, so every ring has an edge from above.
float rims(vec2 p, float bleed) {
  float d = length(p - vec2(uMarks.z, 0.0)) + bleed;
  return max(stripe(1.815, d, 0.018), max(stripe(1.245, d, 0.016), max(stripe(0.595, d, 0.016), stripe(0.19, d, 0.012))));
}

vec3 housePaint(vec2 p, float bleed, out float syrup) {
  float d = length(p - vec2(uMarks.z, 0.0)) + bleed;
  float inTwelve = (1.0 - smoothstep(1.82, 1.84, d)) * smoothstep(1.21, 1.23, d);
  float inFour = (1.0 - smoothstep(0.60, 0.62, d)) * smoothstep(0.165, 0.185, d);
  float inButton = 1.0 - smoothstep(0.165, 0.185, d);
  syrup = max(inTwelve, max(inFour, inButton));
  return uTwelve * inTwelve + uFour * inFour + uButton * inButton;
}
`;

export const ICE_COLOUR = /* glsl */ `
#include <color_fragment>
float deep = iceDepth(vSpot);
float shaved = smoothstep(0.07, 0.42, deep);
float grain = crunch(vSpot);
float syrup;
vec3 paint = housePaint(vSpot, (grain - 0.5) * 0.02 * shaved, syrup);
paint *= 1.0 - 0.42 * rims(vSpot, (grain - 0.5) * 0.02 * shaved);
vec3 white = mix(vec3(0.82, 0.92, 0.99), vec3(0.94, 0.98, 1.0), smoothstep(0.2, 0.75, grain));
vec3 heap = mix(white, mix(paint, vec3(1.0), 0.02 + 0.16 * smoothstep(0.45, 0.85, grain)), syrup * 0.97);
// Syrup sits on the crown and keeps to it, leaving white ice round the foot of the heap.
float drizzle = smoothstep(2.25, 2.42, deep + (bumps(vSpot * 7.0) - 0.5) * 0.7);
heap = mix(heap, mix(uScoop, vec3(1.0), 0.04 + 0.2 * smoothstep(0.5, 0.85, grain)), drizzle * 0.95);
float gloss = bumps(vec2(vSpot.x * 0.7, vSpot.y * 3.0));
vec3 slick = mix(vec3(0.13, 0.50, 0.80), vec3(0.27, 0.66, 0.90), gloss);
slick = mix(slick, paint * 0.78 + vec3(0.02, 0.08, 0.12), syrup * 0.66);
float lines = max(max(stripe(uMarks.y, vSpot.x, 0.035), stripe(uMarks.x, vSpot.x, 0.035)), max(stripe(uMarks.z, vSpot.x, 0.012), stripe(uMarks.w, vSpot.x, 0.014)));
lines = max(lines, stripe(0.0, vSpot.y, 0.010));
vec3 ruled = mix(vec3(0.86, 0.22, 0.24), vec3(0.75, 0.16, 0.22), 0.4);
heap = mix(heap, ruled, lines * 0.85);
slick = mix(slick, ruled, lines * 0.8);
float scrubbed = texture2D(uBrushed, (vSpot - uSheet.xy) / uSheet.zw).r;
slick = mix(slick, vec3(0.97, 1.0, 1.0), scrubbed * 0.85);
diffuseColor.rgb = mix(slick, heap, shaved);
`;

export const ICE_ROUGH = /* glsl */ `
float roughnessFactor = mix(0.16, 0.92, shaved);
`;

export const ICE_NORMAL = /* glsl */ `
float e = 0.02;
float slopeX = (standing(iceDepth(vSpot + vec2(e, 0.0))) - standing(iceDepth(vSpot - vec2(e, 0.0)))) / (2.0 * e);
float slopeZ = (standing(iceDepth(vSpot + vec2(0.0, e))) - standing(iceDepth(vSpot - vec2(0.0, e)))) / (2.0 * e);
float g = 0.012;
vec2 rough2 = vec2(crunch(vSpot + vec2(g, 0.0)) - crunch(vSpot - vec2(g, 0.0)), crunch(vSpot + vec2(0.0, g)) - crunch(vSpot - vec2(0.0, g)));
vec3 up = normalize(vec3(-slopeX * 1.35 - rough2.x * 0.42 * shaved, 1.0, -slopeZ * 1.35 - rough2.y * 0.42 * shaved));
normal = normalize((viewMatrix * vec4(up, 0.0)).xyz);
`;
