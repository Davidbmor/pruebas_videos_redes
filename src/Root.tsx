import {Composition} from "remotion";
import {Almazara} from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AceiteReel"
      component={Almazara}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={1770}
      defaultProps={{voiceFile:"audio/voz-reel.wav",musicFile:"audio/fondo-reel.wav",musicVolume:.12}}
    />
  );
};
