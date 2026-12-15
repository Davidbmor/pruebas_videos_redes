import * as T from "three";
import {
  Animator, XYZ, beam, box, color, cylinder, ease, facet, group, leaflet,
  mesh, mix, mod, olive, pipe, polygon, profile, random, shadow, TAU, torus, trough,
} from "./geometry";

const olives = ["#a6a84b", "#869a47", "#657942", "#564354", "#3b4740"];

function frame(p: T.Object3D, w: number, d: number, h: number, finish = color.teal) {
  shadow(p,[0,.052,0],w*.81,d*.81,.38);
  for(const x of [-w/2,w/2]) for(const z of [-d/2,d/2]) {
    box(p,[x,h/2+.055,z],[.145,h,.145],finish);
    box(p,[x,.098,z],[.29,.085,.29],color.dark);
  }
  for(const x of [-w/2,w/2]) box(p,[x,h*.38,0],[.09,.105,d],finish);
  for(const z of [-d/2,d/2]) box(p,[0,h*.38,z],[w,.105,.09],finish);
}

function controls(p: T.Object3D, at: XYZ, tint = color.teal) {
  const panel=group(p,at);
  box(panel,[0,0,0],[.43,.57,.17],tint);
  box(panel,[0,.105,.09],[.29,.19,.021],color.dark);
  box(panel,[0,.106,.102],[.19,.084,.013],"#c4dd91");
  cylinder(panel,[-.096,-.125,.109],.042,.042,.026,"#d4e373",8).rotation.x=Math.PI/2;
  cylinder(panel,[.087,-.125,.109],.049,.049,.028,"#d37d57",8).rotation.x=Math.PI/2;
}

function motor(p: T.Object3D, at: XYZ, length: number, radius: number, tint = color.teal) {
  const engine=group(p,at);
  cylinder(engine,[0,0,0],radius,radius,length,tint,10).rotation.z=Math.PI/2;
  for(let i=0;i<6;i++) {
    cylinder(engine,[-length*.42+i*length*.155,0,0],radius*1.065,radius*1.065,.024,color.green,12).rotation.z=Math.PI/2;
  }
  cylinder(engine,[length/2+.014,0,0],radius*.77,radius*.77,.044,color.dark,10).rotation.z=Math.PI/2;
  box(engine,[.06,radius,0],[length*.58,.114,radius*.93],tint);
}

function spindle(p: T.Object3D, x: number, y: number, z: number, radius: number, thickness: number, tint: string) {
  const solid=cylinder(p,[x,y,z],radius,radius,thickness,tint,16);
  solid.rotation.z=Math.PI/2;
  return solid;
}

export function wash(p: T.Object3D, animate: Animator[]) {
  const root=group(p,[-.25,0,-19.35]);
  frame(root,1.56,2.77,.97);
  const blue="#569eaa", water="#67b9bd", light="#a7e4dc";
  box(root,[0,1.05,0],[1.75,.28,3.04],color.steel);
  box(root,[0,1.203,0],[1.49,.018,2.78],water);
  for(const side of [-1,1]) {
    box(root,[side*.835,1.265,0],[.145,.27,3.08],color.teal);
    box(root,[side*.84,1.411,0],[.207,.065,3.1],color.pale);
  }
  for(const z of [-1.52,1.51]) box(root,[0,1.275,z],[1.68,.22,.11],color.teal);
  for(let i=0;i<13;i++) {
    const z=1.44+i*.116;
    box(root,[0,1.27+(z-1.42)*.63,z],[1.18,.065,.09],i%2===0?color.steel:color.teal);
  }
  for(const side of [-1,1]) {
    beam(root,[side*.64,1.28,1.46],[side*.64,2.12,2.88],.073,color.green,.073,5);
    beam(root,[side*.65,.06,2.61],[side*.65,1.95,2.61],.068,color.teal,.068,5);
  }
  const fan=group(root,[-.96,2.11,1.95]);
  fan.rotation.y=Math.PI/2;
  const back=cylinder(fan,[0,0,-.17],.49,.49,.3,color.teal,14);
  back.rotation.x=Math.PI/2;
  torus(fan,[0,0,.002],.46,.061,color.pale);
  const blades=group(fan,[0,0,.018]);
  cylinder(blades,[0,0,0],.115,.115,.07,color.green,10).rotation.x=Math.PI/2;
  for(let i=0;i<5;i++){
    const arm=group(blades);
    arm.rotation.z=TAU*i/5;
    polygon(arm, [[.07,0,0],[.17,.43,0],[.32,.37,0],[.07,0,0],[.32,.37,0],[.24,.15,0]],color.pale);
  }
  beam(root,[-1.03,.82,1.96],[-1.03,1.79,1.96],.109,color.green);
  for(const z of [-.9,-.22,.47]) {
    beam(root,[-.82,1.96,z],[.84,1.96,z],.05,color.steel);
    for (let i=0;i<5;i++) cylinder(root,[-.6+.3*i,1.9,z],.06,.032,.107,blue,8);
  }
  pipe(root,[[.84,.77,-1.15],[1.17,.83,-1.15],[1.17,1.86,-1.14],[.84,1.96,-.9],[.84,1.96,.48]],.058,blue);
  controls(root,[1,1.54,1.18]);
  const rng=random(992);
  const fruit=Array.from({length:38},(_,i)=>({object:olive(root,[0,0,0],.082+rng()*.048,olives[i%5]), lane:(rng()-.5)*1.13, phase:rng(), spin:rng()*TAU}));
  const waterDrops=Array.from({length:63},(_,i)=>facet(root,[0,0,0],[.027,.058,.027],i%3===0?light:"#89d4d7"));
  const ripples=Array.from({length:9},(_,i)=>torus(root,[0,0,0],.115,.012,i%2?light:"#81c8ca",true));
  const leaf=Array.from({length:11},(_,i)=>{
    const object=group(root);
    leaflet(object,[-.16,0,0],[.15,.027,0],.058,i%2?color.leaf:color.olive);
    return object;
  });
  animate.push((t)=>{
    blades.rotation.z=t*13;
    fruit.forEach(({object,lane,phase,spin})=>{
      const u=mod(t*.52+phase,1);
      const z=mix(2.77,-1.38,u);
      const y=z>1.47?1.39+(z-1.45)*.63:1.276;
      object.position.set(lane,y+.028*Math.sin(t*8+spin),z);
      object.rotation.set(spin+t*3,lane+t*2,t+spin);
    });
    waterDrops.forEach((object,i)=>{
      const u=mod(t*2.7+i*.173,1);
      object.position.set(-.6+(i%5)*.3+(u-.5)*.12,1.885-.65*u*u,-.9+Math.floor(i/5)%3*.686+(Math.floor(i/15)-2)*.037*u);
    });
    ripples.forEach((ripple,i)=>{
      const u=mod(t*1.9+i*.291,1);
      ripple.position.set((i%3-1)*.52,1.222,-.9+Math.floor(i/3)*.686);
      ripple.scale.setScalar(.32+u*1.15);
      ripple.visible=u<.84;
    });
    leaf.forEach((object,i)=>{
      const u=mod(t*.83+i*.123,1);
      object.position.set(-.51+2.17*u,1.83+.47*Math.sin(u*Math.PI)-.27*u,1.74+Math.sin(i*12)*.41+.38*u);
      object.rotation.set(t*3+i,t*5+i,t*1.5+i);
      object.scale.setScalar(.24+.76*Math.sin(Math.PI*u)**.5);
    });
  });
}

export function grinder(p: T.Object3D, animate: Animator[]) {
  const root=group(p,[.05,0,-26.44]);
  frame(root,1.61,1.52,1.08,color.teal);
  const housing="#507d6d", screen="#a3b6a0", orange="#d39754";
  box(root,[0,1.12,-.17],[1.79,.32,1.61],color.teal);
  trough(root,[0,1.73,-.24],1.61,.71,housing);
  spindle(root,-.82,1.73,-.24,.69,.095,screen);
  spindle(root,.82,1.73,-.24,.69,.095,screen);
  const reel=group(root,[0,1.73,-.24]);
  beam(reel,[-.83,0,0],[.83,0,0],.13,color.dark,.13,12);
  for(let k=0;k<4;k++){
    const x=-.61+k*.4;
    for(let i=0;i<5;i++){
      const lug=group(reel,[x,0,0]);
      lug.rotation.x=i*TAU/5+k*.25;
      box(lug,[0,.29,0],[.10,.42,.085],color.steel);
      box(lug,[0,.52,0],[.23,.107,.173],orange);
    }
  }
  motor(root,[1.15,1.73,-.24],.53,.32);
  // Drawn as an open section with a perforated grate at the back of the rotor.
  for(let i=0;i<12;i++){
    const a=1.72+i*.122;
    raker(a);
  }
  function raker(a: number) {
    const y=1.73+.666*Math.sin(a), z=-.24+.667*Math.cos(a);
    beam(root,[-.75,y,z],[.75,y,z],.019,screen,.019,5);
  }
  const funnel=group(root,[0,2.72,-.40]);
  for(const side of [-1,1]) {
    polygon(funnel,[[side*.28,-.35,-.28],[side*.68,.3,-.48],[side*.68,.3,.43],[side*.28,-.35,-.28],[side*.68,.3,.43],[side*.28,-.35,.24]],screen);
    beam(funnel,[side*.68,.3,-.48],[side*.68,.3,.43],.052,color.pale);
  }
  polygon(funnel,[[-.28,-.35,-.28],[-.68,.3,-.48],[.68,.3,-.48],[-.28,-.35,-.28],[.68,.3,-.48],[.28,-.35,-.28]],housing);
  beam(funnel,[-.68,.3,-.48],[.68,.3,-.48],.052,color.pale);
  box(root,[0,.91,.85],[1.08,.12,.87],screen).rotation.x=.32;
  for(const side of [-1,1]) box(root,[side*.51,.98,.85],[.067,.21,.9],housing).rotation.x=.32;
  controls(root,[-1.04,1.23,.43]);
  const rng=random(788);
  const incoming=Array.from({length:18},(_,i)=>({object:olive(root,[0,0,0],.088+rng()*.04,olives[i%5]),x:(rng()-.5)*.77,z:(rng()-.5)*.33, phase:rng()}));
  const paste=Array.from({length:27},(_,i)=>({object:facet(root,[0,0,0],[.083,.062,.105],i%2?color.paste:"#a58547",true),x:(rng()-.5)*.78,phase:rng()}));
  const pool=facet(root,[0,.73,1.15],[.45,.07,.27],color.paste,true);
  animate.push((t)=>{
    reel.rotation.x=-t*9.5;
    incoming.forEach(({object,x,z,phase})=>{
      const u=mod(t*1.25+phase,1);
      object.position.set(x*(1-u*.58),3.24-1.15*u*u,-.42+z+u*.36);
      object.rotation.set(t*6+phase, t*3, t*4);
    });
    paste.forEach(({object,x,phase})=>{
      const u=mod(t*1.28+phase,1);
      object.position.set(x,.945-.225*u,.49+u*.81);
      object.rotation.x=t*3+phase;
    });
    pool.scale.x=.426+Math.sin(t*6)*.022;
  });
}

export function malaxer(p: T.Object3D, animate: Animator[]) {
  const root=group(p,[.02,0,-33.5]);
  frame(root,2.15,1.22,1.05);
  box(root,[0,1.04,0],[2.5,.22,1.51],color.teal);
  trough(root,[0,1.66,0],2.42,.735,"#719182");
  spindle(root,-1.21,1.65,0,.718,.08,color.steel);
  spindle(root,1.21,1.65,0,.718,.08,color.steel);
  for(const z of [-.73,.73]) box(root,[0,1.672,z],[2.5,.07,.086],color.pale);
  box(root,[0,1.394,0],[2.29,.25,1.19],"#916b39");
  const shaft=group(root,[0,1.69,0]);
  beam(shaft,[-1.25,0,0],[1.25,0,0],.093,color.dark,.093,10);
  for(let i=0;i<6;i++){
    const turn=group(shaft,[-.96+i*.384,0,0]);
    turn.rotation.x=i*.66;
    for(const sign of [-1,1]){
      box(turn,[0,sign*.275,0],[.064,.52,.064],color.steel);
      const fin=box(turn,[0,sign*.524,0],[.291,.145,.22],"#d4dfbd");
      fin.rotation.y=sign*.29;
    }
  }
  motor(root,[1.47,1.69,0],.41,.29);
  const adjust=group(root,[-1.36,2.06,-.31]);
  beam(adjust,[0,-.27,0],[0,.44,0],.047,color.steel);
  torus(adjust,[0,.42,0],.145,.026,color.terra,true);
  beam(adjust,[-.145,.42,0],[.145,.42,0],.018,color.terra);
  controls(root,[-.82,1.12,.789]);
  const rng=random(448);
  const paste=Array.from({length:28},(_,i)=>({object:facet(root,[0,0,0],[.16+rng()*.16,.059+rng()*.04,.12+rng()*.1],i%2?"#b28b49":"#a47b3f",true),x:(rng()-.5)*1.99,z:(rng()-.5)*.89, phase:rng()*TAU}));
  const clusters=[-.65,.0,.63].map((x,i)=>{
    const drops=Array.from({length:4},()=>facet(root,[0,0,0],[.066,.042,.061],color.gold,true));
    const joined=facet(root,[0,0,0],[.107,.063,.071],color.amber,true);
    return {drops,joined,x,phase:i*.32};
  });
  animate.push((t)=>{
    shaft.rotation.x=-t*2.18;
    paste.forEach(({object,x,z,phase})=>{
      object.position.set(x+.047*Math.sin(t*2+phase),1.515+.029*Math.sin(t*4+phase),z+.035*Math.cos(t*3+phase));
      object.rotation.y=.12*Math.sin(t*3+phase)+phase;
    });
    clusters.forEach(({drops,joined,x,phase})=>{
      const u=mod(t*.48+phase,1);
      const join=ease(u/.62);
      const cx=x+.11*Math.sin(t*2+phase);
      joined.position.set(cx,1.626,.32+.1*Math.sin(t*1.7+phase));
      joined.visible=u>.59;
      joined.scale.set(.108*(.6+.4*join),.05,.087*(.6+.4*join));
      drops.forEach((drop,i)=>{
        drop.visible=u<=.62;
        drop.position.set(cx+Math.cos(i*TAU/4)*(.20*(1-join)+.03),1.623,joined.position.z+Math.sin(i*TAU/4)*(.18*(1-join)+.027));
      });
    });
  });
}

export function centrifuge(p: T.Object3D, animate: Animator[]) {
  const root=group(p,[0,0,-40.65]);
  frame(root,2.28,1.35,.8,color.teal);
  box(root,[0,.87,0],[2.65,.24,1.56],color.teal);
  const y=1.55;
  trough(root,[0,y,0],2.49,.72,"#749a8e");
  spindle(root,-1.22,y,0,.73,.11,color.pale);
  spindle(root,1.22,y,0,.735,.12,color.pale);
  spindle(root,-1.32,y,0,.479,.13,color.teal);
  spindle(root,1.32,y,0,.495,.12,color.teal);
  for(const z of [-.74,.74]) box(root,[0,y,z],[2.49,.071,.074],color.pale);
  motor(root,[1.59,y,0],.48,.327);
  controls(root,[-1.05,1.01,.82]);
  const spin=group(root,[0,y,0]);
  beam(spin,[-1.18,0,0],[1.18,0,0],.146,color.dark,.11,12);
  // Spiral flight on the rotating screw, built as a ribbon with inner and outer edges.
  const helix: XYZ[]=[];
  const steps=134;
  function edge(i: number, outer: boolean): XYZ {
    const t=i/steps;
    const angle=t*TAU*4.05;
    const r=outer?mix(.575,.395,t):.119;
    return [-1.15+t*2.3,Math.sin(angle)*r,Math.cos(angle)*r];
  }
  for(let i=0;i<steps;i++) helix.push(edge(i,false),edge(i,true),edge(i+1,true),edge(i,false),edge(i+1,true),edge(i+1,false));
  polygon(spin,helix,"#a4c9b8");
  const separation=[
    {x:-.78,tint:color.gold,r:.48},
    {x:-.19,tint:"#79c4c5",r:.56},
    {x:.44,tint:"#a47846",r:.61},
  ];
  for(const {x,tint,r} of separation) {
    const ring=torus(root,[x,y-.025,0],r,.066,tint,false,Math.PI*.79);
    ring.rotation.set(0,Math.PI/2,Math.PI*1.09);
  }
  const feeds=separation.map(({x,tint},i)=>{
    const tx=-.98+i*.96;
    const pipeColor=i===0?"#d4b25c":i===1?"#6fadb4":"#92744f";
    pipe(root,[[x,.96,.44],[x,.79,.69],[x,.69,.96],[tx,.69,1.18],[tx,.56,1.34]],.085,pipeColor);
    const bucket=group(root,[tx,0,1.35]);
    profile(bucket,[0,.09,0],[[0,0],[.24,0],[.31,.28],[.288,.28],[.22,.033],[0,.033]],color.steel,10);
    cylinder(bucket,[0,.242,0],.261,.237,.049,tint,12);
    torus(bucket,[0,.37,0],.301,.029,color.pale,true);
    return {tx,tint,pieces:Array.from({length:5},()=>facet(root,[0,0,0],[.044,.076,.044],tint,true))};
  });
  animate.push((t)=>{
    spin.rotation.x=-t*14.5;
    feeds.forEach(({tx,pieces},i)=>{
      pieces.forEach((piece,j)=>{
        const u=mod(t*(2.35+i*.21)+j*.203,1);
        piece.position.set(tx+Math.sin(j*34)*.014,.546-u*u*.282,1.342);
        piece.scale.y=.043+u*.027;
      });
    });
  });
}

export function bottling(p: T.Object3D, animate: Animator[]) {
  const root=group(p,[0,0,-48.35]);
  const tank="#91ab9e", bottleTint="#a9b15b";
  for(const [x,z,r,h] of [[-1.92,-.63,.67,2.84],[1.79,-1.22,.71,2.97]]){
    const keg=group(root,[x,0,z]);
    shadow(keg,[0,.055,0],1.04,1.04,.46);
    cylinder(keg,[0,.75+h*.47,0],r,r,h*.76,tank,18);
    cylinder(keg,[0,.75+h*.092,0],r,r*.50,h*.23,tank,18);
    cylinder(keg,[0,.75+h*.903,0],r*.67,r,h*.089,color.pale,18);
    cylinder(keg,[0,.75+h*.956,0],.34,.4,.107,color.steel,14);
    torus(keg,[0,1.34,0],r,.036,color.pale,true);
    torus(keg,[0,2.67,0],r,.039,color.pale,true);
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.21;
      beam(keg,[Math.sin(a)*r*.77,.091,Math.cos(a)*r*.77],[Math.sin(a)*r*.77,1.06,Math.cos(a)*r*.77],.077,color.teal);
    }
    cylinder(keg,[0,.545,0],.10,.10,.41,color.teal,10);
    pipe(keg,[[0,.51,0],[0,.34,.15],[0,.34,.89],[.17,.34,1.02]],.075,color.steel);
    torus(keg,[.07,.48,1],.115,.023,color.terra,true);
  }
  shadow(root,[0,.053,.68],1.18,1.24,.43);
  cylinder(root,[0,.12,.38],.91,.96,.14,color.teal,14);
  cylinder(root,[0,.208,.38],.84,.88,.06,color.steel,14);
  const bottle=group(root,[0,.239,.55]);
  const glass=new T.MeshLambertMaterial({color:bottleTint,transparent:true,opacity:.27,depthWrite:false,flatShading:true});
  const bottleProfile: [number,number][]= [[0,0],[.32,0],[.36,.1],[.36,1.37],[.31,1.57],[.125,1.79],[.125,2.115],[.083,2.115]];
  mesh(bottle,new T.LatheGeometry(bottleProfile.map(([r,y])=>new T.Vector2(r,y)),10),glass,[0,0,0]);
  profile(bottle,[0,0,0],[[0,.018],[.333,.018],[.337,.076],[0,.076]],"#839044",10);
  torus(bottle,[0,2.093,0],.117,.021,"#9caa4c",true);
  const level=cylinder(bottle,[0,.02,0],.34,.34,1,color.amber,10);
  const surface=cylinder(bottle,[0,.01,0],.342,.342,.023,color.gold,10);
  const shoulder=profile(bottle,[0,0,0],[[.341,1.34],[.337,1.39],[.29,1.53],[.18,1.669],[0,1.669]],"#ecc44d",10);
  profile(bottle,[0,0,0],[[.364,.58],[.364,1.137]],"#f4e3a9",10);
  const icon=group(bottle,[0,.866,.361]);
  facet(icon,[0,0,.008],[.109,.141,.029],color.olive,true).rotation.z=-.37;
  beam(icon,[.008,.105,.008],[.065,.203,.009],.013,color.deep,.006,5);
  leaflet(icon,[.043,.17,.01],[.148,.215,.015],.033,color.leaf);
  const cap=group(bottle,[0,2.106,0]);
  cylinder(cap,[0,.089,0],.146,.146,.173,color.deep,12);
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    const notch=box(cap,[Math.cos(a)*.144,.092,Math.sin(a)*.144],[.03,.114,.017],color.green);
    notch.rotation.y=-a;
  }
  pipe(root,[[-1.75,.4,-.17],[-1.42,.43,-.14],[-1.35,2.79,-.08],[-1.22,2.98,.33],[-.83,2.99,.53]],.085,color.steel);
  beam(root,[-1.28,3.293,.55],[.29,3.293,.55],.08,color.teal,.08,6);
  const holder=group(root,[0,3.293,.55]);
  box(holder,[0,0,0],[.28,.19,.28],color.green);
  cylinder(holder,[0,-.17,0],.081,.081,.29,color.steel,10);
  cylinder(holder,[0,-.338,0],.149,.149,.12,color.green,10);
  const head=group(root,[-.55,2.99,.55]);
  beam(head,[0,0,0],[.55,0,0],.096,color.steel);
  cylinder(head,[.55,-.11,0],.107,.071,.21,color.teal,10);
  const spray=Array.from({length:9},(_,i)=>facet(root,[0,0,0],[.038,.081,.038],i%2?color.gold:color.amber,true));
  animate.push((t)=>{
    const fill=ease((t-47.16)/4.3);
    const h=mix(.055,1.35,fill);
    level.position.y=.065+h/2;
    level.scale.y=h;
    surface.position.y=.065+h;
    shoulder.visible=fill>.99;
    const retract=ease((t-51.2)/.78);
    head.position.x=-.55-retract*.72;
    const capTravel=ease((t-51.87)/.72);
    const lift=ease((t-52.68)/.44);
    holder.visible=t>=51.8&&t<53.35;
    holder.position.set(0,3.293-.383*capTravel+.34*lift,.55);
    spray.forEach((drop,i)=>{
      const u=mod(t*2.4+i/9,1);
      drop.visible=t>=47.16&&t<51.27;
      drop.position.set(0,2.761-u*.413,.55);
    });
    cap.visible=t>=51.8;
    cap.position.y=2.103+.383*(1-capTravel);
    cap.rotation.y=t*4;
  });
}
