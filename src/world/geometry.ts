import * as T from "three";

export type XYZ = [number, number, number];
export type Animator = (time: number) => void;
export const color = {
  ink: "#19372b", deep: "#23483b", olive: "#7c923c", leaf: "#a8b859",
  lime: "#d0db73", soil: "#d8b381", peach: "#eac59c", ivory: "#f6e5bb",
  green: "#4b7465", teal: "#396c64", steel: "#a5c3b4", pale: "#cde1d1",
  dark: "#203f3c", blue: "#6acbd2", amber: "#f4b638", gold: "#ffd568",
  paste: "#9b713a", terra: "#c26b48",
};

const materials = new Map<string, T.MeshLambertMaterial>();
export function mat(tint: string) {
  const cached = materials.get(tint);
  if (cached) return cached;
  const material = new T.MeshLambertMaterial({color: tint, flatShading: true});
  materials.set(tint, material);
  return material;
}

const cube = new T.BoxGeometry();
const ico = new T.IcosahedronGeometry(1, 0);
const smoothIco = new T.IcosahedronGeometry(1, 1);
export const TAU = 2 * Math.PI;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const mod = (x: number, length: number) => ((x % length) + length) % length;
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function group(parent: T.Object3D, at: XYZ = [0, 0, 0]) {
  const object = new T.Group();
  object.position.set(...at);
  parent.add(object);
  return object;
}

export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, tint: string | T.Material, at: XYZ, size: XYZ = [1, 1, 1]) {
  const object = new T.Mesh(geometry, typeof tint === "string" ? mat(tint) : tint);
  object.position.set(...at);
  object.scale.set(...size);
  parent.add(object);
  return object;
}

export const box = (p: T.Object3D, at: XYZ, size: XYZ, c: string) => mesh(p, cube, c, at, size);
export const facet = (p: T.Object3D, at: XYZ, size: XYZ, c: string, detailed = false) =>
  mesh(p, detailed ? smoothIco : ico, c, at, size);

export function cylinder(p: T.Object3D, at: XYZ, rt: number, rb: number, height: number, tint: string, sides = 12, open = false) {
  return mesh(p, new T.CylinderGeometry(rt, rb, height, sides, 1, open), tint, at);
}

export function beam(p: T.Object3D, a: XYZ, b: XYZ, r: number, tint: string, tip = r, sides = 8) {
  const from = new T.Vector3(...a);
  const to = new T.Vector3(...b);
  const axis = to.clone().sub(from);
  const center = from.addScaledVector(axis, .5);
  const object = cylinder(p, center.toArray(), tip, r, axis.length(), tint, sides);
  object.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  return object;
}

export function pipe(p: T.Object3D, points: XYZ[], radius: number, tint: string) {
  const curve = new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point)));
  mesh(p, new T.TubeGeometry(curve, Math.max(8, points.length * 5), radius, 8, false), tint, [0, 0, 0]);
  return curve;
}

export function torus(p: T.Object3D, at: XYZ, radius: number, thickness: number, tint: string, flat = false, arc = TAU) {
  const ring = mesh(p, new T.TorusGeometry(radius, thickness, 5, 24, arc), tint, at);
  if (flat) ring.rotation.x = Math.PI / 2;
  return ring;
}

// Half-open housings keep the working parts visible from the flight path.
export function trough(p: T.Object3D, at: XYZ, length: number, radius: number, tint: string) {
  const skin = mat(tint).clone();
  skin.side = T.DoubleSide;
  const shell = mesh(p, new T.CylinderGeometry(radius, radius, length, 14, 1, true, Math.PI, Math.PI), skin, at);
  shell.rotation.z = Math.PI / 2;
  return shell;
}

export function profile(p: T.Object3D, at: XYZ, points: [number, number][], tint: string, sides = 14) {
  return mesh(p, new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), sides), tint, at);
}

export function polygon(p: T.Object3D, vertices: XYZ[], tint: string) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices.flat(), 3));
  geometry.computeVertexNormals();
  const material = mat(tint).clone();
  material.side = T.DoubleSide;
  return mesh(p, geometry, material, [0, 0, 0]);
}

export function shadow(p: T.Object3D, at: XYZ, width: number, depth: number, opacity = .23) {
  const geometry = new T.CircleGeometry(1, 22);
  const colors = new Float32Array(geometry.getAttribute("position").count * 4);
  const shade = new T.Color("#293a2b");
  for (let i = 0; i < colors.length; i += 4) {
    colors.set([shade.r, shade.g, shade.b, i === 0 ? opacity : 0], i);
  }
  geometry.setAttribute("color", new T.BufferAttribute(colors, 4));
  const disc = mesh(p, geometry, new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
  }), at, [width, depth, 1]);
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

export function olive(p: T.Object3D, at: XYZ, size: number, tint: string) {
  const fruit = facet(p, at, [size * .72, size, size * .73], tint, true);
  fruit.rotation.z = .3;
  return fruit;
}

export function leaflet(p: T.Object3D, base: XYZ, end: XYZ, width: number, tint: string, tilt = .28) {
  const a = new T.Vector3(...base);
  const b = new T.Vector3(...end);
  const mid = a.clone().lerp(b, .51);
  const side = b.clone().sub(a).cross(new T.Vector3(0, 1, .1)).normalize().multiplyScalar(width);
  const left = mid.clone().add(side);
  const right = mid.clone().sub(side);
  const spine = mid.clone().add(new T.Vector3(0, width * tilt, 0));
  polygon(p, [a.toArray(), left.toArray(), spine.toArray(), left.toArray(), b.toArray(), spine.toArray()], tint);
  return polygon(p, [a.toArray(), spine.toArray(), right.toArray(), spine.toArray(), b.toArray(), right.toArray()], color.green);
}

export function sign(p: T.Object3D, at: XYZ, text: string, width: number, height: number, fg = "#f6e5bb", bg = "#23483b") {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = Math.round(768 * height / width);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fg;
  ctx.font = `bold ${Math.floor(canvas.height * .52)}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height * .52, canvas.width * .9);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return mesh(p, new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({map: texture}), at);
}
