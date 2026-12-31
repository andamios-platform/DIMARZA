/* DIMARZA — bandeja del residente, aprobación de reasignaciones. */
let solicitudesResidente = [];
let cargaSolicitudesResidente = 0;
let resolviendoSolicitudResidente = false;
let documentosSolicitudesResidente = new Map();
let estadoDocumentosSolicitudes = 'sin-cargar';

function urlDocumentoReasignacion(archivo){
  if(typeof archivo!=='string'||!archivo.trim())return '';
  try{
    const url=new URL(archivo.trim());
    return url.protocol==='https:'&&!url.username&&!url.password&&['drive.google.com','docs.google.com'].includes(url.hostname.toLowerCase())?url.href:'';
  }catch(_){return '';}
}

function mostrarDocumentosReasignacion(td,r){
  const box=document.createElement('div');box.className='documentos-reasignacion';td.append(box);
  const candidato=documentosSolicitudesResidente.get(String(r.idCandidato??'').trim());
  for(const [tipo,campo] of [['CV','cv'],['CUL','archivoCul']]){
    const url=urlDocumentoReasignacion(candidato?candidato[campo]:r[campo]);
    if(url){
      const enlace=document.createElement('a');enlace.href=url;enlace.target='_blank';enlace.rel='noopener noreferrer';
      enlace.textContent='Ver '+tipo;enlace.setAttribute('aria-label','Ver '+tipo+' de '+(r.nombre||'candidato'));box.append(enlace);
    }else{
      const aviso=document.createElement('small');
      aviso.textContent=tipo+': '+(estadoDocumentosSolicitudes==='cargando'?'consultando…':candidato&&!candidato[campo]?'no adjuntado':'no disponible');
      box.append(aviso);
    }
  }
}
function inicializarSolicitudesReasignacion(){
  document.getElementById('btnPestanaReasignaciones').style.display='';
  document.getElementById('filtroReasignaciones').addEventListener('change',pintarSolicitudesReasignacion);
  document.getElementById('actualizarReasignaciones').addEventListener('click',cargarSolicitudesReasignacion);
  cargarSolicitudesReasignacion();
}
async function cargarSolicitudesReasignacion(){
  if(CN.modoActual()!=='visualizacion'||CN.sesion().rol!=='RESIDENTE')return;
  const seq=++cargaSolicitudesResidente, estado=document.getElementById('estadoReasignaciones');
  estado.textContent='Cargando solicitudes...';
  try{
    const r=await CN.call('listarSolicitudesReasignacion',{},'visualizacion');
    if(seq!==cargaSolicitudesResidente)return;
    if(!Array.isArray(r.solicitudes))throw Error('Respuesta incompleta.');
    solicitudesResidente=r.solicitudes;
    documentosSolicitudesResidente=new Map();
    estadoDocumentosSolicitudes=solicitudesResidente.length?'cargando':'listo';
    estado.textContent='';
    pintarSolicitudesReasignacion();
    // Consultar documentos solo si hay solicitudes y con la misma sesión del residente.
    if(solicitudesResidente.length){
      try{
        const docs=await CN.call('listarCandidatos',{vistaLigera:true},'visualizacion');
        if(seq!==cargaSolicitudesResidente)return;
        if(!Array.isArray(docs.candidatos))throw Error('Respuesta de documentos incompleta.');
        const ids=new Set(solicitudesResidente.map(x=>String(x.idCandidato??'').trim()).filter(Boolean));
        documentosSolicitudesResidente=new Map(docs.candidatos.filter(c=>ids.has(String(c.idCandidato??'').trim())).map(c=>[String(c.idCandidato).trim(),{cv:c.cv,archivoCul:c.archivoCul}]));
        estadoDocumentosSolicitudes='listo';
      }catch(error){
        if(seq!==cargaSolicitudesResidente)return;
        estadoDocumentosSolicitudes='error';
        estado.textContent='Las solicitudes se cargaron, pero no fue posible verificar los documentos. Presione Actualizar para reintentar.';
        console.warn('Documentos de reasignación:',error.message);
      }
      pintarSolicitudesReasignacion();
    }
  }catch(e){
    if(seq!==cargaSolicitudesResidente)return;
    estado.textContent='No se pudieron cargar las solicitudes: '+e.message;
    solicitudesResidente=[];
    documentosSolicitudesResidente=new Map();
    estadoDocumentosSolicitudes='sin-cargar';
    document.getElementById('tablaReasignaciones').replaceChildren();
    document.getElementById('conteoReasignaciones').textContent='';
  }
}
function pintarSolicitudesReasignacion(){
  const pend=solicitudesResidente.filter(r=>r.estado==='PENDIENTE').length;
  document.getElementById('conteoReasignaciones').textContent='('+pend+')';
  const filtro=document.getElementById('filtroReasignaciones').value;
  const lista=solicitudesResidente.filter(r=>filtro==='TODOS'||(filtro==='PENDIENTE'?r.estado==='PENDIENTE':r.estado!=='PENDIENTE'));
  const tbody=document.getElementById('tablaReasignaciones');tbody.replaceChildren();
  if(!lista.length){const tr=tbody.insertRow(),td=tr.insertCell();td.colSpan=8;td.className='vacio';td.textContent=filtro==='PENDIENTE'?'No hay solicitudes pendientes de aprobación.':'No hay solicitudes en este filtro.';return;}
  const colores={PENDIENTE:'#9a6700',APROBADA:'#15803d',RECHAZADA:'#b42318',PROCESANDO:'#1d4ed8',REVISAR:'#b42318'};
  for(const r of lista){
    const tr=tbody.insertRow();
    const celda=(principal,secundario)=>{const td=tr.insertCell();td.style.whiteSpace='normal';const strong=document.createElement('div');strong.textContent=principal||'—';td.append(strong);if(secundario){const small=document.createElement('small');small.style.cssText='display:block;color:#64748b;overflow-wrap:anywhere;margin-top:4px';small.textContent=secundario;td.append(small);}return td;};
    celda(r.fechaSolicitud);celda(r.nombre,[r.idCandidato,r.cargo].filter(Boolean).join(' · '));
    celda(r.origen,r.unidadOrigen);celda(r.destino,r.unidadDestino);celda(r.responsable,r.motivo);
    mostrarDocumentosReasignacion(tr.insertCell(),r);
    const est=celda(r.estado,[r.fechaResolucion,r.rolResolucion,r.observacion].filter(Boolean).join(' · '));est.firstChild.style.cssText='font-weight:700;color:'+(colores[r.estado]||'#475569');
    const accion=tr.insertCell();
    if(r.estado==='PENDIENTE'){
      for(const [decision,label,color] of [['APROBADA','Aprobar','#15803d'],['RECHAZADA','Rechazar','#b42318']]){
        const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;margin:3px 0;padding:7px 10px;border-radius:6px;color:white;background:'+color;b.disabled=resolviendoSolicitudResidente;b.onclick=()=>abrirResolucionSolicitud(r,decision);accion.append(b);
      }
    }else accion.textContent='—';
  }
}
function abrirResolucionSolicitud(r,decision){
  if(resolviendoSolicitudResidente||document.getElementById('dlgResolverReasig'))return;
  const aprobar=decision==='APROBADA', d=document.createElement('dialog');
  d.id='dlgResolverReasig';d.style.cssText='width:min(480px,90vw);padding:24px;border:1px solid #cbd5e1;border-radius:12px;color:#172033';
  d.innerHTML='<form style="display:grid;gap:12px"><h2 style="margin:0"></h2><p id="detalleResolucion" style="margin:0"></p><label for="obsResolucion"></label><textarea id="obsResolucion" maxlength="500" rows="3" style="padding:9px;width:100%;box-sizing:border-box"></textarea><div id="mensajeResolucion" role="alert" style="color:#b42318"></div><div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" id="cancelarResolucion">Cancelar</button><button type="submit" id="confirmarResolucion"></button></div></form>';
  d.querySelector('h2').textContent=aprobar?'Aprobar reasignación':'Rechazar reasignación';
  d.querySelector('#detalleResolucion').textContent=r.nombre+' · '+r.origen+' → '+r.destino+(aprobar?' | La cita anterior se archivará y deberá programarse una nueva.':' | El candidato permanecerá sin cambios.');
  d.querySelector('label').textContent=aprobar?'Observación (opcional)':'Motivo del rechazo (obligatorio)';
  const obs=d.querySelector('textarea'), confirmar=d.querySelector('#confirmarResolucion'), cancelar=d.querySelector('#cancelarResolucion'), mensaje=d.querySelector('#mensajeResolucion');obs.required=!aprobar;confirmar.textContent=aprobar?'Confirmar aprobación':'Confirmar rechazo';confirmar.style.background=aprobar?'#15803d':'#b42318';confirmar.style.color='white';
  cancelar.onclick=()=>{if(!resolviendoSolicitudResidente)d.close();};d.addEventListener('close',()=>d.remove(),{once:true});d.addEventListener('cancel',e=>{if(resolviendoSolicitudResidente)e.preventDefault();});
  d.querySelector('form').onsubmit=async e=>{
    e.preventDefault();if(resolviendoSolicitudResidente)return;resolviendoSolicitudResidente=true;confirmar.disabled=cancelar.disabled=true;mensaje.textContent='Procesando solicitud...';
    try{
      const j=await CN.call('resolverSolicitudReasignacion',{idSolicitud:r.idSolicitud,decision,observacion:obs.value.trim()},'visualizacion');
      if(j.estado!==decision)throw Error('El servidor no confirmó la resolución.');
      d.close();alert(j.mensaje);await cargarSolicitudesReasignacion();
      if(aprobar)void Promise.allSettled([cargarRequerimientos(),cargarSeguimientoPersonas(),cargarTiemposPromedioProceso()]);
    }catch(error){mensaje.textContent=error.message;void cargarSolicitudesReasignacion();}
    finally{resolviendoSolicitudResidente=false;confirmar.disabled=cancelar.disabled=false;pintarSolicitudesReasignacion();}
  };
  document.body.appendChild(d);d.showModal();
}
