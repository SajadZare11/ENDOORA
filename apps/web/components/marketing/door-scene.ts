import { doorGeometry } from "./door-geometry";
import { fragmentShader, vertexShader } from "./door-shaders";

export function createDoorRenderer(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  skyline: HTMLImageElement,
) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: "low-power",
    preserveDrawingBuffer: false,
  });
  if (!context) return null;
  const gl = context;
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const horizon = gl.createTexture();
  function dispose() {
    gl.deleteTexture(horizon);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
  }
  if (!program || !buffer || !texture || !horizon) {
    dispose();
    return null;
  }
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      dispose();
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("WebGL door unavailable", gl.getProgramInfoLog(program));
    dispose();
    return null;
  }
  gl.useProgram(program);
  const { vertices, floorCount, count } = doorGeometry();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  for (const [slot, n, offset] of [
    [0, 3, 0],
    [1, 3, 3],
    [2, 1, 6],
    [3, 1, 7],
  ]) {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 32, offset * 4);
  }
  for (const [unit, name, map, source] of [
    [0, "study", texture, image],
    [1, "horizon", horizon, skyline],
  ] as const) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const location = (name: string) => gl.getUniformLocation(program, name);
  const eye = location("eye"),
    angle = location("angle"),
    aspect = location("aspect"),
    zoom = location("zoom");
  const mirror = location("mirror"),
    night = location("night"),
    accent = location("accent");
  const approach = location("approach"),
    passage = location("passage"),
    clockTime = location("clockTime");

  function render(
    progress: number,
    x: number,
    y: number,
    dark: boolean,
    color: number[],
    time: number,
    travel: number,
  ) {
    const ratio = canvas.width / canvas.height;
    const t = Math.max(0, Math.min(1, (progress - 0.25) / 0.75));
    const eased = t * t * t * (10 + t * (-15 + 6 * t));
    const crossing = travel * travel * (3 - 2 * travel);
    const arrival = Math.max(0, Math.min(1, (time - 2.65) / 1.45));
    const forward = arrival * arrival * (3 - 2 * arrival);
    const baseZoom = Math.min(0.653, 0.756 * ratio) * (0.93 + 0.07 * forward);
    const closeZoom = Math.max(2.1, ratio * 2.15);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(
      eye,
      0.18 + x * 0.35 - 0.11 * (1 - forward),
      1.15 - y * 0.16,
      6.35 - 0.4 * forward,
    );
    gl.uniform1f(passage, crossing);
    gl.uniform1f(approach, forward);
    gl.uniform1f(clockTime, time);
    gl.uniform1f(aspect, ratio);
    gl.uniform1f(zoom, baseZoom * Math.pow(closeZoom / baseZoom, crossing));
    gl.uniform1f(angle, 0.016 + eased * 2.045);
    gl.uniform1f(night, dark ? 1 : 0);
    gl.uniform3fv(accent, color);
    if (crossing < 0.7) {
      gl.uniform1i(mirror, 0);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, 0, floorCount);
      gl.depthMask(true);
      // Mirror only the part of the ground visible below the threshold.
      gl.uniform1i(mirror, 1);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, canvas.width, Math.ceil(canvas.height * 0.31));
      gl.drawArrays(gl.TRIANGLES, floorCount, count - floorCount);
      gl.disable(gl.SCISSOR_TEST);
    }
    gl.uniform1i(mirror, 0);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, floorCount, count - floorCount);
    gl.enable(gl.BLEND);
  }
  return { render, dispose };
}
