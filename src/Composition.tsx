import type {Caption} from "@remotion/captions";
import {
  AbsoluteFill, Html5Audio, Interactive, Sequence, interpolate, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400-italic.css";
import {FlightCanvas} from "./world/FlightCanvas";
import captions from "./subtitulos.json";

type Props = {
  voiceFile: string;
  musicFile: string;
  musicVolume: number;
};
const ink = "#203d30";
const light = "#fff6dc";
const lime = "#dce878";
const display = "'Bricolage Grotesque Variable', sans-serif";
const sans = "'DM Sans Variable', sans-serif";
const serif = "'Instrument Serif', Georgia, serif";
const easing = {extrapolateLeft:"clamp",extrapolateRight:"clamp"} as const;

function Cover() {
  const frame=useCurrentFrame();
  return (
    <AbsoluteFill style={{padding:"142px 90px 0",opacity:interpolate(frame,[43,64],[1,0],easing),pointerEvents:"none"}}>
      <Interactive.Div name="Pregunta de portada" style={{color:light,lineHeight:.83}}>
        <div style={{fontFamily:display,fontSize:141,fontWeight:890,letterSpacing:-8}}>¿Cuántas<br/>aceitunas</div>
        <div style={{color:"#fada79",fontFamily:serif,fontStyle:"italic",fontSize:132,letterSpacing:-3,marginTop:25}}>para un litro?</div>
      </Interactive.Div>
    </AbsoluteFill>
  );
}

function Chapter({title, detail, length}: {title:string; detail?:string; length:number}) {
  const frame=useCurrentFrame();
  const opacity=interpolate(frame,[0,11,length-13,length-1],[0,1,1,0],easing);
  return (
    <AbsoluteFill style={{padding:"111px 86px 0",opacity,pointerEvents:"none"}}>
      <div style={{height:6,width:82,borderRadius:8,background:"#9cac50",marginBottom:26}}/>
      <Interactive.Div name="Nombre del proceso" style={{fontFamily:display,fontSize:91,fontWeight:850,color:ink,lineHeight:.95,letterSpacing:-4.5}}>
        {title}
      </Interactive.Div>
      {detail ? <Interactive.Div name="Detalle del proceso" style={{fontFamily:sans,fontSize:38,fontWeight:680,color:"#365345",marginTop:20}}>
        {detail}
      </Interactive.Div> : null}
    </AbsoluteFill>
  );
}

function Outro() {
  const frame=useCurrentFrame();
  const opacity=interpolate(frame,[0,17],[0,1],easing);
  return (
    <AbsoluteFill style={{padding:"127px 86px 0",opacity,pointerEvents:"none"}}>
      <Interactive.Div name="Rendimiento por litro" style={{color:ink}}>
        <div style={{fontFamily:display,fontSize:154,fontWeight:850,letterSpacing:-10,lineHeight:.92}}>4–6 kg</div>
        <div style={{fontFamily:serif,fontStyle:"italic",fontSize:71,letterSpacing:-1.6,lineHeight:.94,marginTop:16}}>de aceitunas por litro</div>
      </Interactive.Div>
    </AbsoluteFill>
  );
}

const pages: Caption[][] = captions;

function Subtitles() {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const ms=frame*1000/fps;
  const page=pages.find(words=>words[0].startMs<=ms && words[words.length-1].endMs>ms);
  if (!page) return null;
  return (
    <div style={{position:"absolute",left:83,right:83,bottom:275,textAlign:"center",fontFamily:sans,pointerEvents:"none"}}>
      <div style={{display:"inline-block",borderRadius:18,background:"#1a3329f5",padding:"16px 27px 19px",color:light,
        fontWeight:760,fontSize:56,letterSpacing:-1.2,lineHeight:1.08,boxShadow:"0 7px 0 #152c2230",whiteSpace:"pre"}}>
        {page.map(word=>(
          <span key={word.startMs} style={{color:word.startMs<=ms && word.endMs>ms ? lime : light}}>{word.text}</span>
        ))}
      </div>
    </div>
  );
}

export function Almazara({voiceFile,musicFile,musicVolume}: Props) {
  const frame=useCurrentFrame();
  const reveal=interpolate(frame,[52,79],[0,1],easing);
  const closing=interpolate(frame,[1550,1610],[0,1],easing);
  return (
    <AbsoluteFill>
      <FlightCanvas/>
      <AbsoluteFill style={{
        pointerEvents:"none",
        background:"linear-gradient(180deg, #f8edcffa 0%, #f8edcfe8 7%, #f8edcfbd 16%, #f8edcf00 33%, #1c362400 77%, #1c362466 100%)",
        opacity:reveal,
      }}/>
      <AbsoluteFill style={{
        pointerEvents:"none",
        background:"linear-gradient(180deg, #f8edcfff 0%, #f8edcfed 11%, #f8edcfc0 24%, #f8edcf00 43%)",
        opacity:closing,
      }}/>
      <Sequence name="Gancho" durationInFrames={65}><Cover/></Sequence>
      <Sequence name="Recogida" from={155} durationInFrames={192}><Chapter title="Del olivo a la red" length={192}/></Sequence>
      <Sequence name="Transporte" from={354} durationInFrames={181}><Chapter title="A la almazara" length={181}/></Sequence>
      <Sequence name="Limpieza" from={541} durationInFrames={174}><Chapter title="Fuera hojas y tierra" length={174}/></Sequence>
      <Sequence name="Molienda" from={728} durationInFrames={190}><Chapter title="Con hueso y todo" detail="Se muele la aceituna entera" length={190}/></Sequence>
      <Sequence name="Batido" from={926} durationInFrames={232}><Chapter title="Gota a gota" detail="Batido de la pasta" length={232}/></Sequence>
      <Sequence name="Extracción en frío" from={1097} durationInFrames={61}>
        <Interactive.Div name="Temperatura de extracción" style={{position:"absolute",left:86,top:312,
          fontFamily:sans,fontWeight:700,fontSize:38,color:ink}}>Extracción en frío · menos de 27 °C</Interactive.Div>
      </Sequence>
      <Sequence name="Centrifugación" from={1195} durationInFrames={181}><Chapter title="El aceite se separa" detail="Centrifugación" length={181}/></Sequence>
      <Sequence name="Envasado" from={1386} durationInFrames={218}><Chapter title="A la botella" length={218}/></Sequence>
      <Sequence name="Cierre" from={1605} durationInFrames={165}><Outro/></Sequence>
      <Subtitles/>
      {musicFile && <Html5Audio name="Música de fondo" src={staticFile(musicFile)}
        volume={f=>Math.min(1,Math.max(0,musicVolume)) *
          interpolate(f,[0,12,1718,1769],[.75,1,1,0],easing)}/>}
      {voiceFile && <Html5Audio name="Locución en español" src={staticFile(voiceFile)}/>}
    </AbsoluteFill>
  );
}
