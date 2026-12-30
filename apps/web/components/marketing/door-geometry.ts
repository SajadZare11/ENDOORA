// Coordinates are in metres. The pivot of the leaf is aligned with the left jamb.
type Vec = [number, number, number];
const ROOM = 0,
  JAMB = 1,
  INLAY = 2,
  PANEL = 3,
  BRASS = 4,
  EDGE = 5,
  FLOOR = 6,
  MARK = 7;

export function doorGeometry() {
  const data: number[] = [];
  let moving = 0;
  function vertex(p: Vec, n: Vec, material: number) {
    data.push(...p, ...n, material, moving);
  }
  function quad(a: Vec, b: Vec, c: Vec, d: Vec, n: Vec, m: number) {
    for (const p of [a, b, c, a, c, d]) vertex(p, n, m);
  }
  function box(
    l: number,
    b: number,
    r: number,
    t: number,
    back: number,
    front: number,
    m: number,
  ) {
    const a: Vec = [l, b, front],
      h: Vec = [r, b, front],
      c: Vec = [r, t, front],
      d: Vec = [l, t, front];
    const e: Vec = [l, b, back],
      f: Vec = [r, b, back],
      g: Vec = [r, t, back],
      i: Vec = [l, t, back];
    quad(a, h, c, d, [0, 0, 1], m);
    quad(f, e, i, g, [0, 0, -1], m);
    quad(e, a, d, i, [-1, 0, 0], m);
    quad(h, f, g, c, [1, 0, 0], m);
    quad(d, c, g, i, [0, 1, 0], m);
    quad(h, a, e, f, [0, -1, 0], m);
  }
  // Profiles run from the outer to the inner edge. Adjacent strips share their mitres.
  function rim(
    w: number,
    h: number,
    bottom: number,
    profile: number[][],
    side = 1,
  ) {
    for (let i = 1; i < profile.length; i++) {
      const [a, z] = profile[i - 1],
        [b, q, m] = profile[i];
      const rect = (inset: number, depth: number): Vec[] => [
        [-w + inset, bottom + inset, side * depth],
        [w - inset, bottom + inset, side * depth],
        [w - inset, h - inset, side * depth],
        [-w + inset, h - inset, side * depth],
      ];
      const outer = rect(a, z),
        inner = rect(b, q);
      const delta = q - z;
      const normals: Vec[] = [
        [0, -delta, side * (b - a)],
        [delta, 0, side * (b - a)],
        [0, delta, side * (b - a)],
        [-delta, 0, side * (b - a)],
      ];
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        quad(outer[j], outer[k], inner[k], inner[j], normals[j], m);
      }
    }
  }
  // Lathed pull, collars and hinges with smooth normals.
  function cylinder(
    x: number,
    z: number,
    y0: number,
    y1: number,
    radius: number,
    material: number,
  ) {
    const segments = 24;
    const radial = (i: number): Vec => [
      Math.cos((2 * Math.PI * i) / segments),
      0,
      Math.sin((2 * Math.PI * i) / segments),
    ];
    const point = (v: Vec, y: number): Vec => [
      x + radius * v[0],
      y,
      z + radius * v[2],
    ];
    for (let i = 0; i < segments; i++) {
      const n = radial(i),
        s = radial(i + 1);
      const a = point(n, y0),
        b = point(s, y0),
        c = point(s, y1),
        d = point(n, y1);
      for (const p of [a, b, c, a, c, d])
        vertex(p, p === a || p === d ? n : s, material);
      for (const p of [[x, y1, z] as Vec, d, c]) vertex(p, [0, 1, 0], material);
      for (const p of [[x, y0, z] as Vec, b, a])
        vertex(p, [0, -1, 0], material);
    }
  }
  quad([-2, 0, -0.55], [2, 0, -0.55], [2, 0, 2], [-2, 0, 2], [0, 1, 0], FLOOR);
  const floorCount = data.length / 8;
  quad(
    [-0.579, 0, -0.098],
    [0.579, 0, -0.098],
    [0.579, 2.025, -0.098],
    [-0.579, 2.025, -0.098],
    [0, 0, 1],
    ROOM,
  );
  rim(0.616, 2.056, 0, [
    [0, -0.1],
    [0, -0.01, JAMB],
    [0.006, 0, EDGE],
    [0.023, 0, JAMB],
    [0.03, 0, INLAY],
    [0.05, 0, JAMB],
    [0.056, -0.009, EDGE],
    [0.056, -0.1, JAMB],
  ]);
  for (const y of [0.23, 1, 1.77])
    cylinder(-0.559, 0.033, y - 0.063, y + 0.063, 0.017, BRASS);
  moving = 1;
  box(-0.551, 0.012, 0.551, 1.996, -0.026, 0.026, EDGE);
  for (const side of [1, -1]) {
    rim(
      0.551,
      1.996,
      0.012,
      [
        [0, 0.026],
        [0.008, 0.034, EDGE],
        [0.017, 0.034, EDGE],
        [0.021, 0.034, BRASS],
        [0.027, 0.031, EDGE],
      ],
      side,
    );
    const z = 0.031 * side;
    quad(
      [-0.524, 0.039, z],
      [0.524, 0.039, z],
      [0.524, 1.969, z],
      [-0.524, 1.969, z],
      [0, 0, side],
      PANEL,
    );
    // Thin, raised insignia on both faces. Reverse the back so it reads correctly when open.
    const logo = (coords: number[][]) => {
      const p = coords.map(
        ([x, y]): Vec => [x * side * 0.0045, 1.1 + y * 0.0045, side * 0.034],
      );
      quad(p[0], p[1], p[2], p[3], [0, 0, side], MARK);
    };
    logo([
      [-22, -16],
      [-2, -25],
      [-2, 25],
      [-22, 17],
    ]);
    logo([
      [0, 12],
      [17, 20],
      [19, 25],
      [2, 19],
    ]);
    logo([
      [3, 3],
      [23, 8],
      [23, 19],
      [3, 11],
    ]);
    logo([
      [3, -8],
      [23, -5],
      [23, 5],
      [3, 0],
    ]);
    logo([
      [3, -17],
      [23, -21],
      [23, -10],
      [3, -11],
    ]);
  }
  // Only the exterior face carries hardware.
  for (const y of [0.81, 1.21])
    box(0.424, y - 0.018, 0.46, y + 0.018, 0.031, 0.094, BRASS);
  cylinder(0.442, 0.093, 0.71, 1.31, 0.016, BRASS);
  for (const y of [0.71, 1.296])
    cylinder(0.442, 0.093, y, y + 0.014, 0.017, EDGE);
  return {
    vertices: new Float32Array(data),
    floorCount,
    count: data.length / 8,
  };
}
