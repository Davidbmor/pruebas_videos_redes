import * as T from "three";
import {Animator, beam, ease, facet, group, leaflet, mesh, olive, profile, torus} from "./geometry";

export function opening(p: T.Object3D, animate: Animator[]) {
  const hero = group(p, [.05,7.36,6.17]);
  const drop = group(hero,[-.28,-.20,.04]);
  profile(drop,[0,0,0],[
    [0,-.84],[.32,-.79],[.57,-.62],[.68,-.34],[.65,-.07],
    [.49,.26],[.31,.53],[.16,.83],[0,1.08],
  ],"#f8a824",12);
  const reflection = facet(drop,[-.31,-.17,.54],[.088,.235,.034],"#ffe593");
  reflection.rotation.z = -.25;
  const branch = group(hero,[.54,-.12,.28]);
  beam(branch,[-.35,-.65,-.02],[.50,.79,-.08],.024,"#c0cb6b",.009,7);
  leaflet(branch,[.22,.32,-.05],[.30,1.02,-.26],.145,"#a4be5c");
  leaflet(branch,[.35,.53,-.05],[.78,.90,-.17],.12,"#d1db78");
  leaflet(branch,[.04,.00,.01],[.72,.24,-.02],.17,"#9db453");
  beam(branch,[.07,.06,0],[.15,-.13,.14],.022,"#b8c866",.014,6);
  beam(branch,[-.06,-.12,0],[.41,-.49,.08],.021,"#b8c866",.014,6);
  const green = olive(branch,[.17,-.41,.148],.36,"#a4b94f");
  const violet = olive(branch,[.47,-.74,.22],.32,"#766384");
  green.rotation.z=-.42;
  violet.rotation.z=.40;
  const accent = facet(hero,[-.72,.74,.1],[.045,.16,.022],"#fff4c0");
  facet(hero,[-.72,.74,.11],[.126,.037,.021],"#fff4c0");
  animate.push(t=>{
    const leave=ease((t-1.6)/1.20);
    hero.visible=leave<1;
    hero.scale.setScalar((.69+.035*ease(t/.45))*(1-leave*.97));
    hero.position.set(.03-.46*leave,7.42-2.67*leave+.060*Math.sin(t*4.4),6.17-1.10*leave);
    hero.rotation.set(.02*Math.cos(t*2.7),.20-.38*t,.047*Math.sin(t*3));
    drop.rotation.z=-.12+.05*Math.sin(t*3.1);
    branch.rotation.z=-.11*Math.sin(t*2.4);
    accent.scale.y=.12+.08*Math.sin(t*5);
  });
}

export function openingBackdrop(camera: T.PerspectiveCamera, animate: Animator[]) {
  const backdrop = group(camera,[0,0,-8]);
  const paper = new T.MeshBasicMaterial({color:"#173a2d",transparent:true,depthWrite:false,fog:false});
  const halo = new T.MeshBasicMaterial({color:"#28533c",transparent:true,depthWrite:false,fog:false});
  const plane = mesh(backdrop,new T.PlaneGeometry(34,34),paper,[0,0,-.09]);
  const circle = mesh(backdrop,new T.CircleGeometry(1.75,48),halo,[0,-.85,0]);
  const rim = torus(backdrop,[0,-.85,.015],1.92,.006,"#a7be70");
  const ink = new T.MeshBasicMaterial({color:"#87a858",transparent:true,depthWrite:false,fog:false});
  rim.material=ink;
  plane.renderOrder=-3;
  circle.renderOrder=-2;
  rim.renderOrder=-1;
  animate.push(t=>{
    const strength=1-ease((t-1.50)/1.25);
    backdrop.visible=strength>0;
    paper.opacity=strength;
    halo.opacity=strength;
    ink.opacity=strength*.65;
  });
}
