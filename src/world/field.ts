import * as T from "three";
import {
  Animator, XYZ, beam, box, clamp, color, cylinder, ease, facet, group,
  leaflet, mix, mod, olive, pipe, polygon, random, shadow, sign, TAU, torus,
} from "./geometry";

const fruitColors = ["#9daa48", "#697b38", "#b3b64c", "#574455", "#313b37"];

function mountainRange(p: T.Object3D) {
  const peaks: [number, number, number, number, number][] = [
    [-39, -28, 12, 12, 10], [-41, -48, 16, 15, 11], [-26, -63, 18, 17, 12],
    [-7, -75, 15, 19, 12], [11, -71, 16, 14, 13], [30, -55, 17, 12, 11],
    [35, -30, 13, 10, 11], [37, -4, 14, 9, 10], [-43, 2, 14, 8, 10],
  ];
  for (const [x, z, w, h, d] of peaks) {
    const tip: XYZ = [x - w * .17, h, z];
    const corners: XYZ[] = [[x-w,0,z-d], [x+w*.85,0,z-d], [x+w,0,z+d], [x-w*.8,0,z+d]];
    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      polygon(p, [tip, a, b], ["#9da99c", "#9aa99b", "#86978d", "#8a9890"][i]);
      if (h >= 12) {
        const edge = (v: XYZ, f: number): XYZ => [mix(tip[0], v[0], f), mix(tip[1], v[1], f), mix(tip[2], v[2], f)];
        const snow = [tip, edge(a, .34), edge(b, .26)] as XYZ[];
        const snowFace = polygon(p, snow, i === 3 ? "#ebebd7" : "#f7f0db");
        snowFace.position.y = .024;
      }
    }
  }
}

function tree(p: T.Object3D, at: XYZ, scale: number, seed: number, detailed = false) {
  const root = group(p, at);
  root.scale.setScalar(scale);
  const rng = random(seed);
  const wood = ["#76523a", "#8e6443", "#5d4533"];
  const canopy = ["#607b41", "#7d934d", "#8da357", "#9aac5b", "#536f42"];
  const branches: XYZ[][] = [
    [[0,.09,0],[-.22,.84,.06],[.06,1.52,0],[-.13,2.1,-.05]],
    [[.02,1.37,0],[-.47,1.98,.31],[-1.24,2.63,.32],[-1.55,3.01,.16]],
    [[-.04,1.49,.02],[.49,2.01,-.16],[1.12,2.43,.2],[1.55,2.86,.42]],
    [[-.08,1.89,-.06],[.14,2.38,-.6],[.26,3.02,-.88],[-.14,3.33,-1.03]],
    [[-.21,1.92,.17],[-.57,2.29,.56],[-.7,2.7,.93]],
  ];
  for (const [j, path] of branches.entries()) {
    for (let i = 1; i < path.length; i++) {
      const radius = (j === 0 ? .32 : .18) * (1 - (i - 1) / path.length);
      beam(root, path[i - 1], path[i], radius, wood[(j + i) % wood.length], radius * .83, 6);
      facet(root, path[i], [radius * .9, radius, radius * .9], wood[(j + i) % wood.length]);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    beam(root, [0,.31,0], [Math.cos(a)*.56,.025,Math.sin(a)*.47], .13, wood[i % 3], .035, 6);
  }
  const leaves = group(root);
  const clumps: XYZ[] = [[-1.42,3.07,.23],[-.92,3.54,-.48],[.08,3.77,-.67],[1.16,3.21,.06],[1.65,2.96,.28],
    [-.61,3.07,.78],[.37,3.1,.64],[.83,3.49,-.53],[-1.54,3.35,-.52],[.04,3.39,.26]];
  clumps.forEach(([x, y, z], i) => {
    const cluster = facet(leaves, [x, y, z], [.71 + rng()*.37,.52+rng()*.23,.66+rng()*.4], canopy[i % 5], detailed);
    cluster.rotation.y = rng()*TAU;
    if (!detailed) return;
    for (let j = 0; j < 5; j++) {
      const angle = rng()*TAU;
      const base: XYZ = [x+Math.cos(angle)*.49,y-.29+rng()*.47,z+Math.sin(angle)*.49];
      const end: XYZ = [base[0]+Math.cos(angle)*.58,base[1]-.14+rng()*.31,base[2]+Math.sin(angle)*.58];
      leaflet(leaves, base, end, .105 + rng()*.045, canopy[(i+j+2)%5]);
      if (j % 2 === 0) olive(leaves, [(base[0]+end[0])*.5,base[1]-.125,(base[2]+end[2])*.5], .096, fruitColors[(i+j)%5]);
    }
  });
  shadow(root, [0,.013,0], 2.4, 1.77, .39);
  return leaves;
}

function harvestNet(p: T.Object3D) {
  const x = -.94, z = 4;
  const corners: XYZ[] = [[x-2.27,.065,z-1.64], [x+2.42,.07,z-1.49], [x+2.75,.066,z+1.79], [x-2.31,.062,z+1.64]];
  polygon(p, [corners[0],corners[1],corners[2],corners[0],corners[2],corners[3]], "#556a43");
  const step = (a: XYZ,b: XYZ,t: number): XYZ => [mix(a[0],b[0],t),mix(a[1],b[1],t)+.01,mix(a[2],b[2],t)];
  for (let i=0; i<=17; i++) {
    beam(p,step(corners[0],corners[3],i/17),step(corners[1],corners[2],i/17), i%17===0?.025:.006,"#95a864",undefined,4);
  }
  for (let i=0; i<=23; i++) {
    beam(p,step(corners[0],corners[1],i/23),step(corners[3],corners[2],i/23), i%23===0?.025:.006,"#8aa05c",undefined,4);
  }
}

function farmer(p: T.Object3D, animate: Animator[]) {
  const root = group(p, [1.25, 0, 4.65]);
  root.rotation.y = -.42;
  const coat = "#cc7949", skin = "#d99b69", trouser = "#3b5350", boot = "#31443b", hat = "#e7bb72";
  shadow(root, [0,.023,0], .65,.48,.36);
  for (const side of [-1,1]) {
    const toe = box(root, [side*.18,.115,.105], [.24,.19,.39], boot);
    toe.rotation.y = side*.12;
    beam(root,[side*.175,.18,0],[side*.14,.81,0],.112,trouser,.125,7);
  }
  cylinder(root,[0,1.06,0],.275,.227,.54,coat,7).scale.z = .66;
  box(root,[0,.82,.025],[.405,.076,.28], "#6e5038");
  box(root,[-.09,1.15,.182],[.115,.13,.025],"#b76547");
  cylinder(root,[0,1.39,0],.083,.09,.133,skin,8);
  facet(root,[0,1.56,0],[.158,.183,.151],skin,true);
  facet(root,[-.075,1.552,.126],[.055,.046,.048],skin);
  box(root,[-.04,1.588,.145],[.036,.025,.014],"#55392c");
  cylinder(root,[0,1.683,0],.29,.305,.045,hat,12);
  cylinder(root,[0,1.778,0],.15,.189,.16,hat,9);
  cylinder(root,[0,1.715,0],.182,.187,.035, "#925d3f", 9);
  const arms = group(root,[0,1.21,.025]);
  beam(arms,[-.22,.06,0],[-.35,-.05,.14],.09,coat,.083,7);
  beam(arms,[-.35,-.05,.14],[-.48,.055,.22],.075,coat,.067,7);
  beam(arms,[.22,.055,0],[.20,-.13,.205],.095,coat,.078,7);
  beam(arms,[.2,-.13,.205],[-.12,-.075,.265],.074,coat,.06,7);
  facet(arms,[-.505,.058,.22],[.077,.066,.059],skin,true);
  facet(arms,[-.155,-.065,.27],[.078,.062,.066],skin,true);
  beam(arms,[-.10,-.1,.29],[-1.17,1.57,.14],.037,"#b2bdb0",.022,8);
  cylinder(arms,[-.18,-.045,.279],.095,.084,.254,"#284f44",9).rotation.z = .6;
  for (let i=-2; i<=2; i++) {
    beam(arms,[-1.17,1.55,.14],[-1.48+i*.09,1.89,.23],.017, "#df9a49", .011,6);
  }
  animate.push((t) => {
    const strength = ease((t-4.45)/1.15)*(1-ease((t-10.95)/1.1));
    arms.rotation.z = Math.sin(t*23)*.038*strength;
    arms.rotation.x = Math.cos(t*18)*.028*strength;
  });
}

export function orchard(p: T.Object3D, animate: Animator[]) {
  box(p, [0,-.17,-25], [180,.34,170], color.soil);
  mountainRange(p);
  const sun = new T.Mesh(new T.IcosahedronGeometry(4.2, 2), new T.MeshBasicMaterial({color:"#f8d78e", fog:false}));
  sun.position.set(-15,15,-52);
  p.add(sun);
  const rng = random(327);
  for (const x of [-14,-9.6,-5.7,7.8,12.4,17]) {
    for (const z of [-17,-10,-3.3,4.2,10.1]) {
      if (z > 7 && x > -10 && x < 10) continue;
      tree(p,[x+(rng()-.5)*.8,0,z+(rng()-.5)*.55],.65+rng()*.29,Math.floor(rng()*10000));
    }
  }
  for (let i=0; i<85; i++) {
    const x=(rng()-.5)*44;
    const z=8-rng()*26;
    if ((x > -4 && x < 6.5) || (z < -14 && x < 7 && x > -7)) continue;
    const r=.18+rng()*.78;
    facet(p,[x,.025,z],[r,.082,r*.6],i%2===0?"#ba9b69":"#cfab79");
    if (i%3===0) {
      for (let j=0;j<3;j++) beam(p,[x,.02,z],[x+j*.1-.11,.16+rng()*.22,z+j*.06],.025,"#899954",.003,4);
    }
  }
  box(p,[3,.008,-6],[5.3,.014,24],"#c6a778");
  for(let i=0;i<32;i++) {
    const x=(rng()-.5)*4+3;
    const z=5-rng()*22;
    if(z>1&&z<6&&x<2) continue;
    facet(p,[x,.019,z],[.1+rng()*.32,.017,.05+rng()*.15],"#be9e72");
  }
  harvestNet(p);
  const leaves = tree(p,[-1.24,0,3.82],1,131,true);
  farmer(p,animate);
  const harvest = Array.from({length: 57}, (_,i) => {
    const x=-2.56+rng()*3.04, z=2.86+rng()*2.49;
    const radius=.05+rng()*.077;
    const fruit=olive(p,[x,.075+radius,z],radius,fruitColors[i%fruitColors.length]);
    return {fruit,x,z,radius, start:5.25+rng()*4.15, height:2.37+rng()*.85, phase:rng()*TAU};
  });
  animate.push((t) => {
    const shake=ease((t-4.5)/1.2)*(1-ease((t-10.8)/1.1));
    leaves.rotation.z=shake*Math.sin(t*21)*.012;
    leaves.rotation.y=shake*Math.cos(t*17)*.018;
    for (let i=0; i<harvest.length; i++) {
      const {fruit,x,z,radius,start,height,phase}=harvest[i];
      const progress=clamp((t-start)/(.65+height*.09));
      fruit.visible=t>=start || i%6===0;
      if(i%6===0){
        fruit.position.set(x,.075+radius,z);
      } else {
        fruit.position.set(x+Math.sin(phase)*(1-progress)*.36, .075+radius+height*(1-progress**2)+.105*Math.sin(Math.PI*clamp((t-start-.87)/.23)), z+.28*(1-progress));
      }
      fruit.rotation.set(progress*3+phase,phase,progress*4);
    }
  });
}

export function reception(p: T.Object3D, animate: Animator[]) {
  const cart = group(p);
  const chassis = "#33483e", truck = "#4d7563", tire = "#26352d", rim = "#dbc69f";
  shadow(cart,[0,.034,.02],1.29,2.21,.38);
  box(cart,[0,.54,0],[1.53,.28,3.37],chassis);
  box(cart,[0,1.10,-1.13],[1.55,1.21,1.03],truck);
  box(cart,[0,1.57,-1.18],[1.37,.39,.66],truck);
  const glass="#b9d1c5";
  box(cart,[0,1.52,-1.655],[1.32,.37,.025],glass);
  for (const side of [-1,1]) {
    box(cart,[side*.782,1.49,-1.18],[.027,.325,.66],glass);
    box(cart,[side*.96,1.43,-1.36],[.16,.23,.09],chassis);
    beam(cart,[side*.77,1.41,-1.34],[side*.95,1.41,-1.34],.025,chassis);
    box(cart,[side*.49,.81,-1.665],[.25,.18,.05],"#f0db96");
    box(cart,[side*.49,.64,1.73],[.25,.14,.05],"#b35641");
  }
  box(cart,[0,.62,-1.69],[1.44,.15,.13],chassis);
  box(cart,[0,.95,-1.667],[.54,.12,.055],chassis);
  const wheels: T.Group[]=[];
  for(const side of [-1,1]) for(const z of [-1.12,1.03]) {
    const wheel=group(cart,[side*.81,.38,z]);
    cylinder(wheel,[0,0,0],.383,.383,.245,tire,14).rotation.z=Math.PI/2;
    cylinder(wheel,[side*.13,0,0],.211,.211,.021,rim,10).rotation.z=Math.PI/2;
    for(let i=0;i<6;i++) {
      const angle=i*TAU/6;
      facet(wheel,[side*.148,Math.sin(angle)*.127,Math.cos(angle)*.127],[.021,.025,.025],truck);
    }
    wheels.push(wheel);
  }
  const bed=group(cart,[0,.77,1.57]);
  box(bed,[0,.1,-.99],[1.57,.17,2.03],"#a97448");
  for(const side of [-1,1]) {
    box(bed,[side*.79,.39,-.98],[.105,.52,2.08],"#b47f51");
    for(let i=0;i<5;i++) box(bed,[side*.853,.39,-.14-i*.42],[.048,.56,.056],"#d4a36a");
    box(bed,[side*.8,.677,-.98],[.14,.073,2.11],"#deb078");
  }
  box(bed,[0,.42,-2.02],[1.59,.48,.10],"#bf9060");
  const tailgate=group(bed,[0,.69,.07]);
  box(tailgate,[0,-.25,0],[1.59,.51,.092],"#b47f51");
  for(let i=0;i<4;i++) box(tailgate,[-.58+i*.39,-.25,.056],[.061,.48,.046],"#d4a36a");
  const rng=random(827);
  const load=Array.from({length:40},(_,i)=>{
    const x=(rng()-.5)*1.36, z=-.12-rng()*1.78;
    const y=.32+.17*rng();
    return {fruit:olive(bed,[x,y,z],.105+rng()*.075,fruitColors[i%5]),x,y,z,offset:rng()};
  });

  const hopper=group(p,[2.65,0,-8.13]);
  const corners=[[-1.06,.53,-.42],[1.06,.53,-.42],[1.06,.53,.74],[-1.06,.53,.74]] as XYZ[];
  const low=[[-.48,.1,-.25],[.48,.1,-.25],[.48,.1,.36],[-.48,.1,.36]] as XYZ[];
  shadow(hopper,[0,.027,.1],1.48,1.03,.43);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    polygon(hopper,[corners[i],low[i],low[j],corners[i],low[j],corners[j]],i%2?"#719081":"#8ca395");
    beam(hopper,corners[i],corners[j],.055,"#365c50",.055,5);
  }
  box(hopper,[0,.083,.05],[1.03,.14,.69],"#3e5b46");
  const unload=Array.from({length:25},(_,i)=>olive(p,[0,0,0],.09+i%5*.013,fruitColors[i%5]));
  const pile=Array.from({length:22},(_,i)=>{
    const fruit=olive(hopper,[(rng()-.5)*1.11,.16+rng()*.1,rng()*.67-.19],.08+i%4*.019,fruitColors[i%5]);
    return fruit;
  });
  // Receiving pit and enclosed conveyor running to the entrance.
  pipe(p,[[2.65,.18,-7.65],[1.36,.16,-7.68],[.43,.12,-8.65]],.13,"#879c82");
  animate.push((t)=>{
    const drive=ease((t-10.65)/4.2);
    const dump=ease((t-15)/1)* (1-ease((t-17.35)/.8));
    cart.position.set(2.65+.35*(1-drive),0,mix(-.83,-10.61,drive));
    wheels.forEach((wheel)=>{wheel.rotation.x=cart.position.z/.38;});
    bed.rotation.x=dump*.59;
    tailgate.rotation.x=-dump*1.59;
    load.forEach(({fruit,x,y,z,offset})=>{
      fruit.visible=t<15.9+offset*.9;
      fruit.position.set(x,y,z*(1-.83*ease((t-15.35-offset*.32)/.88)));
    });
    unload.forEach((fruit,i)=>{
      const u=mod(t-15.64+i*.071,.83)/.83;
      fruit.visible=t>15.64&&t<17.45-i*.023;
      fruit.position.set(2.65+Math.sin(i*15)*(.23+.19*u),.91-.69*u*u,-8.98+u*(.87+(i%6)*.11));
      fruit.rotation.set(u*4+i,u*2,u*5);
    });
    pile.forEach((fruit,i)=>{fruit.visible=t>15.9+i*.038;});
  });
}

export function millBuilding(p: T.Object3D) {
  const warm="#e4d7b4", pillar="#b5bf9e", foundation="#8fa99b", roof="#3b685a";
  box(p,[0,-.019,-33.95],[12.35,.105,38.85],"#b1c2a8");
  box(p,[0,.004,-15.58],[11.3,.066,2.8],"#a7b49b");
  for(let i=0;i<13;i++) {
    const z=-17.4-i*2.85;
    box(p,[0,.035,z],[11.35,.008,.021],"#9caf9b");
    for (const x of [-4.7,4.7]) box(p,[x,.037,z],[.035,.007,1.35],"#e3cf83");
  }
  for(const side of [-1,1]) {
    box(p,[side*5.96,.72,-34],[.24,1.43,38],foundation);
    box(p,[side*5.98,4.7,-34],[.28,.75,38],warm);
    box(p,[side*5.99,1.48,-34],[.35,.11,38],pillar);
    box(p,[side*5.99,3.4,-34],[.23,.12,38],pillar);
    for(let i=0;i<9;i++) {
      const z=-15.3-i*4.68;
      box(p,[side*5.92,2.59,z],[.39,5.15,.32],pillar);
      if(i<8) box(p,[side*6.015,2.38,z-2.34],[.086,1.83,4.24],i%2===0?"#dce4c5":"#d4e4cc");
    }
  }
  for(const z of [-15.3,-24.66,-34.02,-43.38,-52.73]) {
    beam(p,[-5.96,5.0,z],[0,6.48,z],.145,roof,.145,5);
    beam(p,[0,6.48,z],[5.96,5.0,z],.145,roof,.145,5);
    box(p,[0,5.18,z],[11.83,.16,.17],roof);
    for(const x of [-3.6,3.6]) beam(p,[x,5.23,z],[x*.74,5.8,z],.05,pillar,.05,5);
  }
  // The roof is built over the entry and along the eaves; the working line is an open cutaway.
  for(const side of [-1,1]) {
    const overhang=box(p,[side*3.13,5.86,-16],[6.36,.19,2.44],roof);
    overhang.rotation.z=-side*.241;
    box(p,[side*5.65,5.09,-34.13],[.94,.18,38.15],roof);
  }
  box(p,[0,4.61,-15.14],[11.99,1.13,.25],warm);
  box(p,[0,4.025,-15.11],[12.03,.12,.30],roof);
  for(const side of [-1,1]) {
    box(p,[side*5.19,2.09,-15.14],[1.43,4.18,.27],warm);
    box(p,[side*4.43,2.04,-15.02],[.13,4.07,.31],roof);
  }
  sign(p,[0,4.6,-14.996],"ALMAZARA",3.44,.58);
  box(p,[0,2.55,-53.33],[12.1,5.1,.27],warm);
  box(p,[0,.67,-53.16],[12.1,1.34,.08],foundation);
  for (const x of [-3.85,-1.31,1.31,3.85]) {
    box(p,[x,3.45,-53.15],[1.85,1.46,.12],roof);
    box(p,[x,3.45,-53.08],[1.65,1.26,.035],"#dce7c9");
    box(p,[x,3.45,-53.03],[.035,1.26,.044],pillar);
  }
  for(const z of [-20,-29.4,-38.7,-48.1]) {
    box(p,[0,5.04,z],[3.22,.16,.34],"#729081");
    box(p,[0,4.952,z],[2.98,.035,.23],"#f8e6ab");
  }
  torus(p,[-2.25,.047,-15.03],.23,.021,"#859b85",true);
}
