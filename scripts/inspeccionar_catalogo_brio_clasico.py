#!/usr/bin/env python3
"""Previsualizaciones de páginas del catálogo histórico ULMA BRIO, para revisión de recortes."""
import io
import urllib.request
from pathlib import Path
import fitz
from PIL import Image

url="https://www.ulmaconstruction.eus/eu/bezero-arloa/artikuluen-zerrendak/brio-zinbria-artikuluen%20zerrenda/lista-de-articulos-cimbra-brio/@@download/file_file/LISTA_ARTICULOS_CIMBRA_BRIO_ES.pdf"
request=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0","Accept":"application/pdf,*/*"})
with urllib.request.urlopen(request,timeout=60) as stream:
    original=stream.read()
if not original.startswith(b"%PDF-"):
    raise RuntimeError("El catálogo histórico no es un PDF válido")
doc=fitz.open(stream=original,filetype="pdf")
root=Path(__file__).resolve().parents[1]
dest=root/"img"/"materiales"/"ulma-revision"
dest.mkdir(parents=True,exist_ok=True)
print("Páginas documento histórico:",len(doc))
for numero in [2,12,13,14]:
    if numero>len(doc):continue
    page=doc[numero-1]
    pix=page.get_pixmap(matrix=fitz.Matrix(1.25,1.25),alpha=False)
    im=Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    if im.width>1050:
        im.thumbnail((1050,1500),Image.Resampling.LANCZOS)
    path=dest/f"cimbra_pagina_{numero:02d}.webp"
    im.save(path,format="WEBP",quality=86,method=5)
    print(numero,im.size,path.stat().st_size,repr(page.get_text()[:120]))
