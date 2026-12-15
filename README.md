# Cómo se hace el aceite de oliva virgen extra

La composición `AceiteReel` dura 59 segundos a 30 fps en formato vertical 1080 × 1920.

## Abrir el proyecto

Desde esta carpeta ejecuta los comandos con Node.js 22.

```sh
npm ci
npm run dev
```

Remotion Studio permite saltar a un fotograma y editar la portada y los rótulos. Las posiciones de cámara, la geometría y el movimiento de las máquinas se editan en `src/world`. La composición parte de una sola cámara y un mundo 3D continuo. Todos los modelos 3D, rótulos y elementos gráficos se construyen en código.

## Capturas

```sh
npm run capturas
python -m pip install Pillow
python tools/hoja.py
```

La hoja se guarda en `revision/reel/hoja-de-capturas.png`. El comando `python tools/hoja.py --todas` añade las capturas intermedias de control. `npm run comprobar:camara` verifica el recorrido fotograma a fotograma contra la geometría. Remotion descarga su navegador de render en la primera ejecución.

## Grabar tu voz y ajustar la música

1. Graba con el [guion de locución](GUION.md) a la vista. Exporta todo como un WAV o MP3 desde el segundo cero, con las pausas entre frases. La portada arranca casi de inmediato y la respuesta a la pregunta llega en los últimos segundos.
2. Coloca tu audio en `public/audio`. Abre `AceiteReel` en Remotion Studio y cambia `voiceFile`, por ejemplo a `audio/mi-voz.wav`. También puedes guardar ese valor como predeterminado en `src/Root.tsx`.
3. Usa `musicFile` para elegir la pista de fondo y `musicVolume` para fijar su nivel de 0 a 1. El valor predeterminado es `0.12` y puedes bajarlo o silenciarlo con `0`.
4. Ajusta `startMs` y `endMs` en `src/subtitulos.json` al ritmo de tu voz. Cada página contiene varias palabras con sus entradas y salidas en milisegundos. Puedes mantener el texto del guion y mover las marcas según tus pausas y énfasis.

El proyecto incluye la locución de referencia `public/audio/voz-reel.wav` y el fondo instrumental `public/audio/fondo-reel.wav` como pistas independientes. Para regenerar la voz de referencia y sus marcas ejecuta `python tools/voz.py` en Windows con la voz española Microsoft Helena instalada. `python tools/musica.py` regenera la música, compuesta y sintetizada en código.

## Exportar después de aprobar las capturas

```sh
npm run render
```

El archivo resultante es `out/aceite-de-oliva-reel.mp4`, con vídeo H.264 y audio AAC. El vídeo se ha creado con [Remotion](https://www.remotion.dev/) y [Three.js](https://threejs.org/). Remotion publica sus [condiciones de licencia](https://www.remotion.dev/license).

## Referencias del guion

- Recepción, limpieza, molienda, batido y centrifugación en una almazara granadina. [Pliego de condiciones de la DOP Poniente de Granada](https://www.mapa.gob.es/dam/mapa/contenido/alimentacion/temas/calidad-agroalimentaria/2017-calidad-diferenciada/nuevo_denominaciones/pliegos-de-condiciones/pliego-condiciones-agroalimentarios/poniente_granada_2007_02_16.pdf#page=21).
- Condiciones de la mención «extracción en frío» y clasificación del aceite. [Reglamento Delegado (UE) 2022/2104](https://eur-lex.europa.eu/eli/reg/2022/2104/spa).
