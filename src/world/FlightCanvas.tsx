import {useLayoutEffect, useRef} from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import * as T from "three";
import {moveCamera} from "./camera";
import {Animator} from "./geometry";
import {millBuilding, orchard, reception} from "./field";
import {bottling, centrifuge, grinder, malaxer, wash} from "./mill";
import {opening, openingBackdrop} from "./opening";

function build(canvas: HTMLCanvasElement, width: number, height: number) {
  const scene = new T.Scene();
  scene.background = new T.Color("#e5ebd2");
  scene.fog = new T.FogExp2("#e5ebd2", .026);
  const camera = new T.PerspectiveCamera(42, width/height, .075, 115);
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:false, preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NoToneMapping;
  const sky = new T.HemisphereLight("#fff5d5","#748977",2.0);
  const key = new T.DirectionalLight("#fff0d4",2.05);
  key.position.set(-6,13,6);
  const edge = new T.DirectionalLight("#d3f1ea", .72);
  edge.position.set(6,5,-12);
  scene.add(sky,key,edge,camera);
  const animate: Animator[]=[];
  opening(scene,animate);
  openingBackdrop(camera,animate);
  orchard(scene,animate);
  reception(scene,animate);
  millBuilding(scene);
  wash(scene,animate);
  grinder(scene,animate);
  malaxer(scene,animate);
  centrifuge(scene,animate);
  bottling(scene,animate);
  return {scene, camera, renderer, animate};
}

export function FlightCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<ReturnType<typeof build> | null>(null);
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  useLayoutEffect(()=>{
    const state = build(canvas.current!, width, height);
    world.current = state;
    return ()=>{
      world.current = null;
      state.renderer.dispose();
    };
  },[width,height]);

  useLayoutEffect(()=>{
    const state = world.current!;
    const t = frame/fps;
    moveCamera(state.camera,t);
    for (const step of state.animate) step(t);
    state.renderer.render(state.scene,state.camera);
  },[frame,fps,width,height]);

  return <canvas ref={canvas} width={width} height={height} style={{width:"100%",height:"100%",display:"block"}}/>;
}
