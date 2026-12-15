param([string]$Texto, [string]$Wav, [string]$Marcas, [int]$Velocidad)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Speech.AudioFormat;
using System.Speech.Synthesis;

public static class Narrador
{
    public static void Grabar(string texto, string wav, string marcas, int velocidad)
    {
        var source = File.ReadAllText(texto);
        var events = new List<string>();
        using (var voice = new SpeechSynthesizer())
        {
            voice.SelectVoiceByHints(VoiceGender.NotSet, VoiceAge.NotSet, 0,
                                     CultureInfo.GetCultureInfo("es-ES"));
            if (voice.Voice.Culture.Name != "es-ES")
                throw new InvalidOperationException("Instala una voz de Espanol (Espana) para Windows.");
            voice.Rate = velocidad;
            voice.SetOutputToWaveFile(wav);
            voice.SpeakProgress += (sender, word) => events.Add(
                ((int)Math.Round(word.AudioPosition.TotalSeconds * 44100)) + "," +
                word.CharacterPosition + "," + word.CharacterCount);
            voice.Speak(source);
            voice.SetOutputToNull();
        }
        File.WriteAllLines(marcas, events.ToArray());
    }
}
'@
[Narrador]::Grabar($Texto, $Wav, $Marcas, $Velocidad)
