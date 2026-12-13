import { useEffect, useRef } from 'react'
import { DEFAULT_BEAMS } from './beamConfig'
import './Beams.css'

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uBeams;
uniform float uLight;
uniform vec3 uColors[4];
uniform float uBrightness;
uniform float uEdges;
uniform float uRefraction;
uniform float uGrain;
uniform float uHeight;
uniform int uStyle;
out vec4 outColor;

// No sin(): it loses precision at large pixel coordinates and turns the grain into stripes
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Soft elliptical light that drifts and breathes
vec3 light(vec3 base, vec2 p, vec2 centre, vec2 radius, vec3 colour, float phase) {
  centre += vec2(sin(uTime * 0.23 + phase) * 0.09, cos(uTime * 0.19 + phase * 1.7) * 0.08);
  // Widen the lights on narrow screens so they still read
  radius.x *= clamp(1.3 * uResolution.y / uResolution.x, 1.0, 2.2);
  float d = length((p - centre) / radius);
  float a = exp(-d * d * 1.9) * (0.86 + 0.14 * sin(uTime * 0.41 + phase * 2.3));
  return mix(base, colour, clamp(a * uBrightness, 0.0, 1.0) * mix(1.0, 0.6, uLight));
}

// Wide vertical beams like fluted glass over drifting lights
vec3 columns(vec2 uv, vec3 bg) {
  float column = uv.x * uBeams;
  float index = floor(column);
  float across = fract(column);

  // Each beam samples a squeezed slice of the light field, like fluted glass
  vec2 p = vec2(
    (index + 0.5 + (across - 0.5) * (1.0 - uRefraction)) / uBeams,
    uv.y + 0.045 * sin(uTime * 0.55 + index * 1.9)
  );

  vec3 colour = bg;
  colour = light(colour, p, vec2(0.03, 0.02), vec2(0.20, 0.34), uColors[0], 0.0);
  colour = light(colour, p, vec2(0.83, 0.25), vec2(0.21, 0.44), uColors[1], 2.1);
  colour = light(colour, p, vec2(0.47, 1.05), vec2(0.21, 0.44), uColors[2], 4.2);
  colour = light(colour, p, vec2(1.02, 0.97), vec2(0.15, 0.30), uColors[3], 5.6);

  float lit = distance(colour, bg);
  float side = uLight > 0.5 ? -1.0 : 1.0;

  // Brightness ramp across each beam gives the hard vertical edges
  colour += side * lit * (across - 0.5) * 0.16 * uEdges;

  // A slow highlight travelling up each beam
  float travel = fract(uTime * (0.045 + 0.03 * hash(vec2(index, 1.0))) + hash(vec2(index, 7.0)));
  float band = (1.0 - uv.y - (travel * 1.8 - 0.4)) * 5.0;
  colour += side * lit * exp(-band * band) * 0.2;

  return colour;
}

// Fine tapered ribs inside a wave of light rising from the bottom
vec3 wave(vec2 uv, vec3 bg) {
  float column = uv.x * uBeams;
  float across = fract(column);
  float up = 1.0 - uv.y;
  // Each rib bends the light behind it slightly
  float x = uv.x + (across - 0.5) * uRefraction * 0.05;
  float t = uTime * 0.45;

  float crest = uHeight * (0.68
    + 0.22 * sin(x * 3.4 + t * 0.9)
    + 0.14 * sin(x * 7.1 - t * 1.3 + 1.7));
  float depth = up / max(crest, 0.05);
  float body = 1.0 - smoothstep(0.2, 1.15, depth);

  float hot = 0.5 + 0.35 * sin(x * 8.0 - t * 1.1) + 0.15 * sin(x * 17.0 + t * 0.7 + 2.0);
  float blend = 0.5 + 0.5 * sin(x * 4.3 + t * 0.6 + 4.0);

  vec3 tone = mix(uColors[1], uColors[2], blend * blend);
  tone = mix(uColors[0], tone, smoothstep(0.1, 0.75, hot));
  tone = mix(tone, uColors[3], smoothstep(0.65, 1.0, hot) * (1.0 - smoothstep(0.0, 0.6, depth)));

  vec3 colour = mix(bg, tone, clamp(body * uBrightness, 0.0, 1.0) * mix(1.0, 0.45, uLight));

  // Shade across the rib
  colour = mix(colour, bg, (1.0 - across) * 0.3 * uEdges * body);

  // Dark wedge between ribs: a point near the crest, widest at the bottom
  float soft = uBeams / uResolution.x;
  float halfWidth = 0.24 * (1.0 - smoothstep(0.0, 0.95, depth));
  float gap = 1.0 - smoothstep(halfWidth - soft, halfWidth + soft, min(across, 1.0 - across));
  colour = mix(colour, bg, clamp(gap * uEdges * 0.82 * smoothstep(0.0, 0.04, halfWidth), 0.0, 1.0));

  return colour;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  uv.y = 1.0 - uv.y;
  vec3 bg = mix(vec3(0.066, 0.071, 0.067), vec3(1.0), uLight);
  vec3 colour = uStyle == 1 ? wave(uv, bg) : columns(uv, bg);

  // Film grain, also hides gradient banding
  colour += (hash(gl_FragCoord.xy) - 0.5) * 0.035 * uGrain;

  outColor = vec4(clamp(colour, 0.0, 1.0), 1.0);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

export default function Beams({ lightMode = false, settings = DEFAULT_BEAMS, dpr }) {
  const canvasRef = useRef(null)
  const lightRef = useRef(lightMode)
  const settingsRef = useRef(settings)
  const redrawRef = useRef(null)

  // Read through refs so changing a setting redraws without rebuilding the WebGL program
  useEffect(() => {
    lightRef.current = lightMode
    settingsRef.current = settings
    redrawRef.current?.()
  }, [lightMode, settings])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl2', { antialias: false, depth: false, stencil: false })
    if (!gl) return undefined

    const program = gl.createProgram()
    const shaders = [compile(gl, gl.VERTEX_SHADER, VERTEX), compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)]
    shaders.forEach((s) => gl.attachShader(program, s))
    gl.linkProgram(program)
    shaders.forEach((s) => gl.deleteShader(s))
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Beams shader failed to link:', gl.getProgramInfoLog(program))
      gl.deleteProgram(program)
      return undefined
    }

    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uBeams = gl.getUniformLocation(program, 'uBeams')
    const uLight = gl.getUniformLocation(program, 'uLight')
    const uColors = gl.getUniformLocation(program, 'uColors')
    const uBrightness = gl.getUniformLocation(program, 'uBrightness')
    const uEdges = gl.getUniformLocation(program, 'uEdges')
    const uRefraction = gl.getUniformLocation(program, 'uRefraction')
    const uGrain = gl.getUniformLocation(program, 'uGrain')
    const uHeight = gl.getUniformLocation(program, 'uHeight')
    const uStyle = gl.getUniformLocation(program, 'uStyle')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')

    let cssWidth = 1
    let time = 0
    let last = 0
    let frameId = 0
    let visible = true

    function draw() {
      const { style } = settingsRef.current
      const s = settingsRef.current[style]
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(program)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uTime, time)
      // Columns divide the width evenly; ribs keep their exact pixel size
      const count = style === 'wave' ? cssWidth / s.width : Math.max(3, Math.round(cssWidth / s.width))
      gl.uniform1f(uBeams, count)
      gl.uniform1i(uStyle, style === 'wave' ? 1 : 0)
      gl.uniform1f(uHeight, s.height ?? 0)
      gl.uniform1f(uLight, lightRef.current ? 1 : 0)
      gl.uniform3fv(uColors, s.colors.flatMap(toRgb))
      gl.uniform1f(uBrightness, s.brightness)
      gl.uniform1f(uEdges, s.edges)
      gl.uniform1f(uRefraction, s.refraction)
      gl.uniform1f(uGrain, s.grain)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function frame(now) {
      frameId = 0
      if (last) time += Math.min((now - last) / 1000, 0.05) * settingsRef.current[settingsRef.current.style].speed
      last = now
      draw()
      wake()
    }

    // Animate only while on screen, in a visible tab, with motion allowed
    function wake() {
      if (!frameId && visible && !document.hidden && !still.matches) {
        frameId = requestAnimationFrame(frame)
      }
    }

    function pause() {
      cancelAnimationFrame(frameId)
      frameId = 0
      last = 0
    }

    function sync() {
      pause()
      draw()
      wake()
    }

    function resize() {
      const width = Math.max(1, canvas.clientWidth)
      const height = Math.max(1, canvas.clientHeight)
      const ratio = Math.min(dpr || window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      cssWidth = width
      draw()
    }

    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas)
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
      else pause()
    })
    viewObserver.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    still.addEventListener('change', sync)
    redrawRef.current = draw
    resize()
    wake()

    return () => {
      pause()
      redrawRef.current = null
      sizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
      still.removeEventListener('change', sync)
      gl.deleteProgram(program)
    }
  }, [dpr])

  return <canvas ref={canvasRef} className={`beams-canvas beams-canvas--${settings.style}`} aria-hidden="true" />
}
