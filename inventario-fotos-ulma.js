/* DIMARZA · Referencias visuales ULMA por código (catálogo DATA).  
   Recortes oficiales validados por código; sin imágenes esquemáticas sustitutivas.
   Para fotos verificadas, colocar img/materiales/ulma/<CODIGO>.webp o .jpg en GitHub.
   No interviene en registro de KARDEX ni Apps Script. */
(function () {
  'use strict';
  const productos = [["ANQ-01","ANAQUEL AZUL DE ANDAMIOS",100],["CAJ-01","CAJA METALICA ROJO",100],["CAJ-02","CAJA METALICA AZUL",100],["ZAN-01","ZANCADAS ESCALERAS",25],["2125309","ABRAZADERA 48 C/ENCHUFE",1.4],["2125148","ABRAZADERA FIJA 48/48",1.2],["2125147","ABRAZADERA GIRATORIA 48/48",1.3],["2128077","ABRAZADERA IPN",1.6],["2127679","AMPLIAPLATAFORMA 0,32",2.3],["2127680","AMPLIAPLATAFORMA 0,7",6.6],["2127681","AMPLIAPLATAFORMA 1,02",9.7],["2125608","AMPLIAPLATAFORMA M 0,7",5.3],["2127985","BRAZO 0,35",1.8],["2127522","BRAZO 0,7",2.9],["2127523","BRAZO 1,02",4],["2127524","BRAZO 1,5",5.5],["2127525","BRAZO 2",7.2],["2127526","BRAZO 2,5",8.8],["2127527","BRAZO 3",10.4],["2127813","BRAZO EXTENSIBLE 2",8],["2127540","DIAGONAL 0,7X2",8.2],["2127541","DIAGONAL 1,02X2",8.5],["2127617","DIAGONAL 1,5X2",9.2],["2127618","DIAGONAL 2,5X2",11.3],["2127542","DIAGONAL 2X2",10.2],["2127543","DIAGONAL 3X2",12.5],["2127340","DISCO MOVIL",1.3],["2127825","ENCHUFE DOBLE VIGA PORTANTE",1.1],["2135352","ESCALERA ALUM P/PLAT C/TRAMP",4.13],["2124902","HUSILLO C/PLACA 0,5",4.9],["2124907","HUSILLO C/PLACA 1",8.7],["N900583","HUSILLO CON RUEDA - PERU",11.8],["2127766","HUSILLO ORIENTABLE",7.8],["2127818","LAMINA CUBREHUECOS 0.7",2.52],["2127819","LAMINA CUBREHUECOS 1.02",3.83],["2127822","LAMINA CUBREHUECOS 2.5",10],["2127821","LAMINA CUBREHUECOS 2m",8],["N900525","PERNO DE ENCHUFE DOBLE VIGA PORTANTE",0.01],["2127958","PIE 0,5 S/ENCHUFE",2.2],["2127500","PIE 1 C/ENCHUFE",4.6],["2127605","PIE 1 S/ENCHUFE",4.4],["2127501","PIE 1,5 C/ENCHUFE",7.4],["2127859","PIE 1,5 S/ENCHUFE",6.6],["2127502","PIE 2 C/ENCHUFE",9],["2127860","PIE 2 S/ENCHUFE",8.5],["2127503","PIE 3 C/ENCHUFE",13.6],["2127981","PIE 3 S/ENCHUFE",12.5],["2127718","PLATAFORMA 0,7",6.6],["2127717","PLATAFORMA 1,02",9],["2127716","PLATAFORMA 1,5",12.4],["2127715","PLATAFORMA 2",17],["2127714","PLATAFORMA 2,5",20.2],["2127713","PLATAFORMA 3",22.2],["2127656","PIE BARANDILLA",5.2],["2127868","PLATAFORMA C/TRAMPILLA 2",23.3],["2127867","PLATAFORMA C/TRAMPILLA 2,5",26.5],["2127712","PLATAFORMA C/TRAMPILLA 3",30.6],["2127154","PLATAFORMA SUPLETORIA 0,7",4.1],["2127158","PLATAFORMA SUPLETORIA 1,02",5.5],["2127756","PLATAFORMA SUPLETORIA 1,5",8],["2127755","PLATAFORMA SUPLETORIA 2",10.2],["2127754","PLATAFORMA SUPLETORIA 2,5",12.8],["2127753","PLATAFORMA SUPLETORIA 3",15],["2125643","PLATAFORMA DE PASO",13],["2128053","PORTILLON 0,7",3.2],["2127309","PORTILLON 1m C/RODAPIE",7.7],["N901141","RODAPIE 0.35",1.3],["2124998","RODAPIE 0,7",2.6],["2124999","RODAPIE 1,02",3.2],["2124994","RODAPIE 1,5",4.2],["2124995","RODAPIE 2",5.2],["2124996","RODAPIE 2,5",6],["2124997","RODAPIE 3",6.8],["2129690","RUEDA 250 GIRAT. C/ HUSILLO 38",21.9],["2127739","SALVAVOLADIZOS 0,7 BRIO",9],["2127745","SALVAVOLADIZOS 1,02 BRIO",10],["2128631","SOPORTE ENTREPLATAFORMAS 1  (0.32)",2.1],["2128635","SOPORTE ENTREPLATAFORMAS 2 (0.64)",3.2],["2128637","SOPORTE ENTREPLATAFORMAS 3 (0.96)",4.3],["2127861","SOPORTE INTERMEDIO 0,7",3.5],["2127862","SOPORTE INTERMEDIO 1,02",4.7],["2127863","SOPORTE INTERMEDIO 1,5",6.4],["2127864","SOPORTE INTERMEDIO 2",8.2],["2127865","SOPORTE INTERMEDIO 2,5",10.1],["2127733","SOPORTE PLATAFORMA 1,5",12.2],["2127728","SOPORTE PLATAFORMA 2",17],["2127724","SOPORTE PLATAFORMA 2,5",20.1],["2127719","SOPORTE PLATAFORMA 3",23.9],["104231","TACOS DE MADERA 20X20",2],["104232","TACOS DE MADERA 30X30",3],["2125288","TUBO 48/0.50 M",1.8],["N900382","TUBO 48/1.00 M",3.6],["N900383","TUBO 48/1.20 M",4.32],["N900530","TUBO 48/1.50 M",5.4],["N900531","TUBO 48/2.00 M",7.2],["2127510","TUBO C/DISCO",1.4],["241230","TORNILLO M12x30 DIN-9338.8",0.04],["9371529","TUERCA MARIPOSA M-12 DIN315",0.06],["241008","TUERCA AUTOSEG M10 DIN-985-8.8",0.01],["2127215","GANCHO IZADO DORPA-BRIO",2.8],["2125612","AMPLIAPLATAFORMA M 1,02",6.5],["2127693","PASA CAMIONES 6",68]];
  const catalogoOficial = "https://www.ulmaconstruction.com/en/ulma/media/products-catalogues/brio-catalogue/catalogo-andamio-multidireccional-brio/%40%40download/file_file/CAT_BRIO_ES_05B288ESM.pdf";
  const directorio = 'img/materiales/ulma/';
  const normalizar = texto => String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
    .replace(/[.,]/g, ',').replace(/\s+/g, ' ').trim();
  const porNombre = new Map(productos.map(([codigo,nombre,peso]) => [normalizar(nombre),{codigo,nombre,peso}]));
  let modal = null;
  let imagenActual = '';
  function categoria(nombre) {
    const n=normalizar(nombre);
    if(n.includes('PLATAFORMA C/TRAMPILLA'))return 'plataforma-trampilla';
    if(n.includes('AMPLIAPLATAFORMA'))return 'ampliaplataforma';
    if(n.includes('PLATAFORMA'))return 'plataforma';
    if(n.includes('PIE ') && n.includes('S/ENCHUFE'))return 'pie-sin-enchufe';
    if(n.startsWith('PIE '))return 'pie';
    if(n.includes('HUSILLO') && (n.includes('RUEDA') || n.includes('GIRAT')))return 'rueda';
    if(n.startsWith('HUSILLO'))return 'husillo';
    if(n.includes('RUEDA'))return 'rueda';
    if(n.includes('BRAZO'))return 'brazo';
    if(n.includes('DIAGONAL'))return 'diagonal';
    if(n.includes('RODAPIE'))return 'rodapie';
    if(n.includes('TUBO C/DISCO'))return 'tubo-disco';
    if(n.startsWith('TUBO'))return 'tubo';
    if(n.includes('ABRAZADERA')||n.includes('GRAPA'))return 'abrazadera';
    if(n.includes('PORTILLON'))return 'portillon';
    if(n.includes('ESCALERA')||n.includes('ZANCADA'))return 'escalera';
    if(n.includes('LAMINA'))return 'lamina';
    if(n.includes('SOPORTE'))return 'soporte';
    if(n.includes('TUERCA'))return 'tuerca';
    if(n.includes('TORNILLO')||n.includes('PERNO'))return 'tornillo';
    if(n.includes('TACO'))return 'taco';
    return 'otro';
  }
  function pagina(categoria) {
    if(['plataforma','plataforma-trampilla','ampliaplataforma','rodapie','portillon'].includes(categoria))return 18;
    if(['escalera','lamina'].includes(categoria))return 19;
    return 17;
  }
  function crearModal(){
    if(modal)return;
    const css=document.createElement('style');
    css.id='dimarza-fotos-materiales-css';
    css.textContent=`
    #tbodyItems .acciones-material-ulma {display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:nowrap}
    #tbodyItems .btn-ojo-material-ulma {width:39px;min-width:39px;height:39px;padding:0;border:1px solid #9ac9da;border-radius:9px;background:#e8f6fa;color:#066b88;display:grid;place-items:center;cursor:pointer}
    #tbodyItems .btn-ojo-material-ulma:hover,#tbodyItems .btn-ojo-material-ulma:focus-visible{background:#d6eff6;outline:2px solid #1f8bae;outline-offset:2px}
    #tbodyItems .btn-ojo-material-ulma svg{width:21px;height:21px}
    #tbodyItems .acciones-material-ulma .btn-x{flex:0 0 auto;min-width:39px;height:39px;padding:0}
    #modal-visual-material-ulma {position:fixed;inset:0;background:rgba(12,28,44,.70);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px}
    #modal-visual-material-ulma.abierto{display:flex}
    #modal-visual-material-ulma .cuadro-visual-ulma{position:relative;width:min(93vw,580px);max-height:94vh;overflow-y:auto;background:#fff;padding:25px 23px;border-radius:20px;box-shadow:0 30px 70px rgba(0,0,0,.3)}
    #modal-visual-material-ulma .cerrar-visual-ulma{position:absolute;right:15px;top:13px;border:0;background:#edf2f6;border-radius:99px;width:36px;height:36px;padding:0;font-size:26px;line-height:1;color:#263c4c}
    #modal-visual-material-ulma .titulo-visual-ulma{font-size:19px;color:#18394b;font-weight:800;margin:4px 45px 4px 0;line-height:1.35}
    #modal-visual-material-ulma .codigo-visual-ulma{font-size:13px;color:#4d6472;margin-bottom:14px}
    #modal-visual-material-ulma .marco-visual-ulma{height:300px;background:#f3f8fb;border-radius:14px;border:1px solid #dce6ec;display:flex;align-items:center;justify-content:center;overflow:hidden}
    #modal-visual-material-ulma .marco-visual-ulma img{width:100%;height:100%;object-fit:contain}
    #modal-visual-material-ulma .nota-visual-ulma{margin:12px 0 10px;color:#536b79;font-size:13px;line-height:1.5}
    #modal-visual-material-ulma .link-visual-ulma{display:block;text-align:center;text-decoration:none;background:#0d7793;color:#fff;font-weight:700;border-radius:10px;padding:12px;font-size:14px}
    #modal-visual-material-ulma .link-visual-ulma:hover{background:#08647d}
    @media(max-width:600px){#modal-visual-material-ulma .marco-visual-ulma{height:230px}#modal-visual-material-ulma .cuadro-visual-ulma{padding:18px}}
    `;
    document.head.appendChild(css);
    modal=document.createElement('div');
    modal.id='modal-visual-material-ulma';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','nombre-visual-ulma');
    modal.innerHTML=`
      <div class="cuadro-visual-ulma">
        <button type="button" class="cerrar-visual-ulma" aria-label="Cerrar vista del material">×</button>
        <div id="nombre-visual-ulma" class="titulo-visual-ulma"></div>
        <div class="codigo-visual-ulma"></div>
        <div class="marco-visual-ulma"><img id="imagen-visual-ulma" alt="Referencia visual del material"></div>
        <p class="nota-visual-ulma"></p>
        <a class="link-visual-ulma" target="_blank" rel="noopener noreferrer">Ver ilustración original en catálogo ULMA</a>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('.cerrar-visual-ulma').addEventListener('click',cerrar);
    modal.addEventListener('click',e=>{if(e.target===modal)cerrar();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('abierto'))cerrar();});
  }
  function cerrar(){if(modal)modal.classList.remove('abierto');}
  let catalogoLayherPromise = null;
  let solicitudLayher = 0;
  async function abrirLayher(fila,subgrupo) {
  const turno=++solicitudLayher;
  crearModal();
  const nombre=modal.querySelector('.titulo-visual-ulma'), codigo=modal.querySelector('.codigo-visual-ulma'), foto=modal.querySelector('img'), nota=modal.querySelector('.nota-visual-ulma'), enlace=modal.querySelector('.link-visual-ulma');
  nombre.textContent=subgrupo;
  codigo.textContent='LAYHER · Consultando catálogo…';
  foto.onload=null;foto.onerror=null;foto.style.display='none';foto.removeAttribute('src');
  nota.textContent='Cargando referencia visual…';
  enlace.style.display='none';
  modal.classList.add('abierto');
  try {
    if(!catalogoLayherPromise) catalogoLayherPromise=fetch('catalogo-layher-recortes.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catálogo no disponible');return r.json();}).catch(e=>{catalogoLayherPromise=null;throw e;});
    const data=await catalogoLayherPromise;
    if(turno!==solicitudLayher || !modal.classList.contains('abierto') || normalizar(document.getElementById('marcaPaso1')?.value)!=='LAYHER')return;
    const item=(data.materiales||[]).find(x=>normalizar(x.descripcion)===normalizar(subgrupo)||String(x.codigo)===subgrupo);
    nombre.textContent=item?.descripcion||subgrupo;
    codigo.textContent='Código: '+(item?.codigo||'No identificado en DATA LAYHER')+(item?.peso_unitario_kg>0?'  ·  Peso unitario: '+Number(item.peso_unitario_kg).toLocaleString('es-PE')+' kg':'');
    if(!item?.imagen){
      nota.textContent='Imagen LAYHER pendiente de incorporación para este material. No se mostrará una imagen de otra pieza.';
      return;
    }
    const familia=item.estado==='REFERENCIA_POR_FAMILIA';
    nota.textContent=(familia?'Ilustración original representativa de la familia; verifica la longitud y conexiones en el nombre del material.':'Ilustración original del catálogo LAYHER; verifica el código y las dimensiones en el nombre del material.')+' Página '+item.pagina_imagen+' del catálogo '+(item.fuente==='ESPECTACULOS_2019_USUARIO'?'Sistemas para espectáculos':'Allround')+'.';
    enlace.href=item.imagen;
    enlace.textContent='Ampliar imagen del catálogo LAYHER';
    enlace.style.display='';
    foto.alt='Vista técnica de '+(item.descripcion||subgrupo);
    foto.onload=()=>{if(turno===solicitudLayher)foto.style.display='block';};
    foto.onerror=()=>{if(turno===solicitudLayher){foto.style.display='none';nota.textContent='No se pudo cargar la imagen LAYHER. Revisa el enlace de referencia.';}};
    foto.src=item.imagen;
  }catch(e){if(turno===solicitudLayher)nota.textContent='No se pudo cargar el catálogo LAYHER. Intenta nuevamente.';}
}
  function abrirReferencia(fila){
    const selects=fila.querySelectorAll('select');
    const subgrupo=selects[1]?.value?.trim();
    if(!subgrupo){alert('Selecciona primero un material en SUBGRUPO.');return;}
    const marca=document.getElementById('marcaPaso1')?.value||'ULMA';
    if(normalizar(marca)==='LAYHER'){abrirLayher(fila,subgrupo);return;}
    ++solicitudLayher;
    if(normalizar(marca)!=='ULMA'){alert('Las referencias visuales están disponibles para ULMA y LAYHER.');return;}
    const item=porNombre.get(normalizar(subgrupo));
    const cat=categoria(subgrupo);
    crearModal();
    const nombre=modal.querySelector('.titulo-visual-ulma');
    const codigo=modal.querySelector('.codigo-visual-ulma');
    const foto=modal.querySelector('img');
    const nota=modal.querySelector('.nota-visual-ulma');
    const enlace=modal.querySelector('.link-visual-ulma');
    nombre.textContent=item?.nombre||subgrupo;
    codigo.textContent='Código: '+(item?.codigo||'No identificado en DATA')+(item&&item.peso>0?'  ·  Peso unitario: '+item.peso.toLocaleString('es-PE')+' kg':'');
    const codigoMaterial = item?.codigo || '';
    const mapa = window.DIMARZA_ULMA_RECORTES || {};
    const recorte = mapa[codigoMaterial] || null;
    const aporteUsuario = recorte?.fuente === 'APORTE_USUARIO';
    const guiaAportada = recorte?.fuente === 'GUIA_BRIO_USUARIO';
    const imagenLocal = aporteUsuario || guiaAportada;
    const img = foto;
    img.onerror=null;
    img.onload=null;
    img.style.display='none';
    const fuenteManual = recorte?.fuente==='BRIO_HISTORICO'
      ? 'https://api.aecweb.com.br/cls/catalogos/ulma/andaime_brio.pdf'
      : recorte?.fuente==='CIMBRA_BRIO'
        ? 'https://www.ulmaconstruction.eus/eu/bezero-arloa/artikuluen-zerrendak/brio-zinbria-artikuluen%20zerrenda/lista-de-articulos-cimbra-brio/@@download/file_file/LISTA_ARTICULOS_CIMBRA_BRIO_ES.pdf'
        : catalogoOficial;
    const tipoReferencia=recorte?.estado==='REFERENCIA_POR_FAMILIA';
    const excepcionCodigo=recorte?.estado==='CODIGO_EQUIVALENTE_CERO_INICIAL';
    nota.textContent = aporteUsuario
      ? 'Dibujo técnico proporcionado por DIMARZA para este código. Se conservaron sus vistas y cotas de referencia.'
      : guiaAportada
        ? (tipoReferencia
          ? 'Recorte real de la guía ULMA BRIO para esta familia. La medida indicada en DATA no está confirmada en la tabla del manual.'
          : excepcionCodigo
            ? 'Recorte real de la guía ULMA BRIO. El código tiene una diferencia de cero inicial respecto de DATA.'
            : 'Recorte real de la Guía de Usuario ULMA BRIO aportada por DIMARZA; confirma la medida en el nombre del material.')
        : recorte
          ? (tipoReferencia
            ? 'El dibujo es un recorte auténtico de ULMA que representa la familia, pero este código específico no aparece en la tabla del manual consultado. Confirma las medidas y conexiones.'
            : 'Dibujo original del catálogo ULMA BRIO. Varias medidas comparten la misma figura; verifica el código y las dimensiones en el nombre.')
          : 'No se identificó un recorte del catálogo para este código. No se mostrará una imagen aproximada que pueda confundir materiales.';
    if(recorte?.observacion)nota.textContent+=' '+recorte.observacion;
    enlace.style.display='';
    enlace.href = imagenLocal ? recorte.imagen : fuenteManual+(recorte&&recorte.pagina?'#page='+recorte.pagina:'');
    enlace.textContent = guiaAportada
      ? 'Ampliar recorte de Guía BRIO (p. '+recorte.pagina+')'
      : aporteUsuario
        ? 'Ver dibujo técnico completo'
        : recorte
          ? 'Consultar página '+recorte.pagina+' del catálogo ULMA ('+(recorte.fuente==='BRIO_HISTORICO'?'histórico':recorte.fuente==='CIMBRA_BRIO'?'Cimbra BRIO':'BRIO')+')'
          : 'Consultar catálogo ULMA para identificación';
    if(recorte){
      img.alt='Vista técnica de '+(item?.nombre||subgrupo);
      img.onload=()=>{img.style.display='block';};
      img.onerror=()=>{img.style.display='none';nota.textContent='No se pudo cargar la imagen de este material. Revisa el enlace de referencia.';};
      img.src=recorte.imagen;
    }
    modal.classList.add('abierto');
  }
  function prepararFila(fila){
    if(fila.querySelector('.btn-ojo-material-ulma'))return;
    const celdas=fila.querySelectorAll('td');
    if(celdas.length!==4||!celdas[3])return;
    const celda=celdas[3];
    const caja=document.createElement('div');
    caja.className='acciones-material-ulma';
    const ojo=document.createElement('button');
    ojo.type='button';
    ojo.className='btn-ojo-material-ulma';
    ojo.title='Ver referencia visual del material';
    ojo.setAttribute('aria-label','Ver referencia visual del material');
    ojo.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    ojo.addEventListener('click',()=>abrirReferencia(fila));
    caja.appendChild(ojo);
    while(celda.firstChild)caja.appendChild(celda.firstChild);
    celda.appendChild(caja);
  }
  function preparar(){
    const cuerpo=document.getElementById('tbodyItems');
    if(!cuerpo)return;
    crearModal();
    cuerpo.querySelectorAll('tr').forEach(prepararFila);
    const observador=new MutationObserver(()=>cuerpo.querySelectorAll('tr').forEach(prepararFila));
    observador.observe(cuerpo,{childList:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',preparar);
  else preparar();
})();