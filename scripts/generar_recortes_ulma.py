#!/usr/bin/env python3
"""Extracción reproducible de dibujos originales ULMA BRIO desde PDF autorizado.

El fichero manifest es la fuente de verdad; los recortes no se recrean ni se
inventan. Si no se puede descargar el PDF, el programa falla sin publicar
sustitutos. Python 3.10+; requiere pymupdf y Pillow.
"""
import io
import json
import os
import time
import urllib.request
from pathlib import Path
import fitz
from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "catalogo-ulma-recortes.json").read_text("utf8"))
sources={
    "BRIO_OFICIAL": [
        manifest["fuente"],
        "https://www.ulmaconstruction.com/en/ulma/media/products-catalogues/brio-catalogue/catalogo-andamio-multidireccional-brio/@@download/file_file/CAT_BRIO_ES.pdf",
    ],
    "BRIO_HISTORICO": [manifest["fuente_secundaria"]],
    "CIMBRA_BRIO": [manifest["fuente_cimbra"]],
}
def obtener_pdf(candidates):
    errors=[]
    for url in candidates:
        for intento in range(2):
            try:
                req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0","Accept":"application/pdf,*/*"})
                with urllib.request.urlopen(req,timeout=45) as response:
                    original=response.read()
                if not original.startswith(b"%PDF-"):
                    raise ValueError("Respuesta sin cabecera PDF")
                return original
            except Exception as exc:
                errors.append(url+": "+repr(exc))
                time.sleep(2)
    raise RuntimeError("No se pudo descargar el PDF ULMA: "+"; ".join(errors))
pdfs={nombre:fitz.open(stream=obtener_pdf(candidatos),filetype="pdf")
      for nombre,candidatos in sources.items()
      if any(f.get("fuente","BRIO_OFICIAL")==nombre for f in manifest["figuras"].values())}
dirout=ROOT / "img" / "materiales" / "ulma-catalogo"
dirout.mkdir(parents=True,exist_ok=True)
result=[]
for name,fig in manifest["figuras"].items():
    if fig.get("fuente") in ("APORTE_USUARIO", "GUIA_BRIO_USUARIO"):
        continue  # Imagen recibida del usuario; no reemplazar por un recorte automático.
    # Índice de PyMuPDF empieza en cero y el catálogo impreso en uno.
    pageno=int(fig["pagina"])-1
    page=pdfs[fig.get('fuente','BRIO_OFICIAL')][pageno]
    r=fig["rect"]
    box=fitz.Rect(r[0]*page.rect.width,r[1]*page.rect.height,
                  r[2]*page.rect.width,r[3]*page.rect.height)
    if box.is_empty or box.width<10 or box.height<10:
        raise ValueError(f"Coordenadas inválidas en {name}")
    pix=page.get_pixmap(matrix=fitz.Matrix(3,3),clip=box,alpha=False)
    picture=Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    # Recorte exacto del catálogo. Conserva trazos vectoriales al rasterizar.
    difference=ImageChops.difference(picture,Image.new("RGB",picture.size,"white"))
    bbox=difference.getbbox()
    if bbox:
        picture=picture.crop(bbox)
    picture=ImageOps.expand(picture,border=20,fill="white")
    dest=dirout/(name+".webp")
    picture.save(dest,"WEBP",quality=90,method=6)
    if dest.stat().st_size<400:
        raise ValueError(f"Recorte probablemente vacío: {name}")
    result.append((name,dest.stat().st_size))
print(f"Generados {len(result)} recortes originales de ULMA. Total: {sum(x[1] for x in result)} bytes.")
for name,bytesize in result: print(f"  {name}: {bytesize} bytes")
