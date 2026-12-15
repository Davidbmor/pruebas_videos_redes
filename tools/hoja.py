"""Assemble the PNG review sheet from frames rendered by Remotion."""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
REVISION = ROOT / "revision/reel"
FRAMES = {
    0: "El gancho",
    24: "Acercamiento",
    49: "La gota en movimiento",
    66: "Revelado del olivar",
    92: "Descenso",
    120: "Vuelo sobre el olivo",
    171: "Redes desde arriba",
    239: "Recogida · vareo",
    325: "Giro hacia el camino",
    394: "Transporte",
    489: "Llegada · descarga en tolva",
    528: "Entrada a la almazara",
    563: "Limpieza · ventilador",
    645: "Limpieza · aire y agua",
    711: "Cruce hacia el molino",
    804: "Molienda",
    914: "Salida del molino",
    1008: "Batido · las gotas se unen",
    1137: "Extracción en frío",
    1166: "Viraje sobre la línea",
    1289: "Centrifugación",
    1376: "Vuelo hacia los depósitos",
    1465: "Envasado · llenado",
    1570: "Envasado · cierre",
    1710: "Cierre · rendimiento",
}
SELECTED = [0, 24, 66, 92, 239, 489, 645, 804, 1008, 1289, 1465, 1710]
BACKGROUND = "#f4eedc"
INK = "#263e31"
MUTED = "#536555"


def font(size, bold=False):
    candidates = ("C:/Windows/Fonts/arialbd.ttf", "DejaVuSans-Bold.ttf") if bold else (
        "C:/Windows/Fonts/arial.ttf", "DejaVuSans.ttf")
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def draw_sheet(all_frames):
    selected = list(FRAMES) if all_frames else SELECTED
    cols = 5 if all_frames else 6
    rows = (len(selected)+cols-1)//cols
    width, height, gap, left, top = 300, 533, 25, 45, 136
    step = height+76
    sheet = Image.new("RGB", (left*2+cols*width+(cols-1)*gap, top+rows*step+20), BACKGROUND)
    draw = ImageDraw.Draw(sheet)
    draw.text((left, 29), "Cómo se hace el aceite de oliva virgen extra", INK, font=font(43, True))
    draw.text((left, 86), "VERSIÓN REELS  /  HOJA DE CAPTURAS PARA APROBACIÓN", MUTED, font=font(20, True))
    for i, frame in enumerate(selected):
        x, y = left+(i%cols)*(width+gap), top+(i//cols)*step
        image_path = next(p for p in (REVISION/"fotogramas").glob("*.png")
                          if int(p.stem.rsplit("-", 1)[-1]) == frame)
        with Image.open(image_path) as image:
            sheet.paste(image.convert("RGB").resize((width,height), Image.Resampling.LANCZOS),(x,y))
        draw.text((x, y+height+14), FRAMES[frame], INK, font=font(21, True))
        draw.text((x, y+height+42), f"{frame/30:05.2f} s".replace(".", ","), MUTED, font=font(17))
    sheet.save(REVISION/("contactos-control.png" if all_frames else "hoja-de-capturas.png"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--todas", action="store_true")
    draw_sheet(parser.parse_args().todas)
