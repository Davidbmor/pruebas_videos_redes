// Check the camera sweep and near plane against the actual procedural scene.
const fs = require("node:fs");
const {resolve} = require("node:path");
const T = require("three");
const ts = require("typescript");

const originalLoader = require.extensions[".ts"];
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}});
  module._compile(js.outputText, filename);
};
const world = resolve(__dirname, "../src/world");
const {moveCamera} = require(resolve(world, "camera.ts"));
const {millBuilding, orchard, reception} = require(resolve(world, "field.ts"));
const {bottling, centrifuge, grinder, malaxer, wash} = require(resolve(world, "mill.ts"));
const {opening} = require(resolve(world, "opening.ts"));
if (originalLoader) require.extensions[".ts"] = originalLoader;
else delete require.extensions[".ts"];

// Canvas only supplies the printed entrance sign. Its plane is still checked.
global.document = {createElement: () => ({getContext: () => ({fillText() {}, fillRect() {}})})};

const scene = new T.Scene();
const animate = [];
for (const stage of [opening,orchard,reception,millBuilding,wash,grinder,malaxer,centrifuge,bottling]) {
  const section = new T.Group();
  section.name = stage.name;
  scene.add(section);
  stage(section,animate);
}
const camera = new T.PerspectiveCamera(42,1080/1920,.075,115);
const ray = new T.Raycaster();
const cameraBounds = new T.Box3();
const previous = new T.Vector3();
const direction = new T.Vector3();
const position = new T.Vector3();
const surface = new T.Box3();
const corners = [-1,0,1].flatMap(x=>[-1,0,1].map(y=>new T.Vector3(x,y,-1)));
const candidates = [];
const problems = [];
let pathLength = 0;

scene.traverse(object=>{
  if (!object.isMesh || object.material.depthWrite === false) return;
  object.geometry.computeBoundingBox();
  candidates.push(object);
});

for (let frame=0; frame<1770; frame++) {
  const t = frame/30;
  moveCamera(camera,t);
  camera.updateMatrixWorld(true);
  for (const step of animate) step(t);
  scene.updateMatrixWorld(true);
  if (frame===0) previous.copy(camera.position);
  pathLength += previous.distanceTo(camera.position);
  cameraBounds.setFromPoints([previous,camera.position]).expandByScalar(.20);
  const nearby = candidates.filter(object=>
    object.visible && surface.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld).intersectsBox(cameraBounds));

  function crosses(from,to) {
    direction.subVectors(to,from);
    ray.far=direction.length();
    ray.set(from,direction.normalize());
    const hit=ray.intersectObjects(nearby,false)[0];
    if (!hit) return null;
    let node=hit.object;
    while (node.parent!==scene) node=node.parent;
    return node.name;
  }
  if (nearby.length) {
    const sweep = crosses(previous,camera.position) || crosses(camera.position,previous);
    const nearPlane = corners.map((corner)=>{
      position.copy(corner).unproject(camera);
      return crosses(camera.position,position) || crosses(position,camera.position);
    }).filter(Boolean);
    if (sweep || nearPlane.length) problems.push({frame, second:t, geometry:sweep||nearPlane[0]});
  }
  if (camera.position.y<.2) problems.push({frame,second:t,geometry:"suelo"});
  previous.copy(camera.position);
}

if (problems.length) {
  process.stderr.write(JSON.stringify(problems,null,2)+"\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`1770 fotogramas comprobados. Recorrido de ${pathLength.toFixed(1)} unidades de escena sin intersecciones detectadas.\n`);
}
