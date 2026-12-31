/* DIMARZA: indicadores agregados de contratación, solo residente. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  let catalogo=[],secuencia=0,iniciado=false,detalle=null,totales=null,contexto='',contextoActual='',indicadorActivo='',botonOrigen=null;
  const etapas=[
    ['ATH — Captación',[['captados','Captados','azul'],['cvAprobados','Derivados a Legal','verde'],['cvNoAptos','No aptos (CV)','rojo'],['cvObservados','Observados','ambar']]],
    ['Legal — Verificativa',[['legalEvaluados','Evaluados','azul'],['legalConformes','Conformes','verde'],['legalNoAptos','No aptos','rojo'],['legalObservados','Observados','ambar'],['legalPendientes','Pendientes actuales','gris'],['legalObsActivos','Observados actuales','ambar']]],
    ['Operaciones — Entrevistas',[['entrevistados','Entrevistados','azul'],['opsAptos','Aptos','verde'],['opsNoAptos','No aptos','rojo'],['opsObservados','Observados','ambar'],['opsPendientes','Por entrevistar','gris'],['opsObsActivos','Observados actuales','ambar']]],
    ['ATH — Valor hora',[['vhGestionados','Gestionados','azul'],['vhCerrados','Acuerdos cerrados','verde'],['vhObservados','Observados','ambar'],['vhPendientes','Pendientes actuales','gris'],['vhObsActivos','Observados actuales','ambar']]],
    ['GTH — Contratación',[['contratados','Contratados','verde'],['gthObservados','Observados','ambar'],['gthPendientes','Pendientes actuales','gris'],['gthObsActivos','Observados actuales','ambar']]],
    ['Dotación — Acreditación',[['habilitados','Habilitados','verde'],['dotObservados','Observados','ambar'],['dotPendientes','Pendientes actuales','gris'],['dotObsActivos','Observados actuales','ambar']]]
  ];
  const claves=etapas.flatMap(x=>x[1].map(y=>y[0]));
  function ponerOpciones(select,valores,titulo){
    const anterior=select.value;
    select.replaceChildren(new Option(titulo,''));
    for(const [val,label] of valores)select.add(new Option(label,val));
    if(valores.some(v=>v[0]===anterior))select.value=anterior;
  }
  function listaUnica(key){return [...new Set(catalogo.map(r=>String(r[key]||'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).map(x=>[x,x]);}
  function cargarOpcionesReq(){
    const u=$('icUnidad').value,c=$('icCargo').value;
    ponerOpciones($('icReq'),catalogo.filter(r=>(!u||r.unidad===u)&&(!c||r.cargo===c)).map(r=>[r.id,r.id+' — '+(String(r.cargo??'').trim()||'Cargo no registrado')]),'Todos los requerimientos');
  }
  const metricaPorClave=new Map(etapas.flatMap(([etapa,metricas])=>metricas.map(([key,label,color])=>[key,{etapa,metricas,label,color}])));
  const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const actual=k=>/(Pendientes|ObsActivos)$/.test(k);
  const fechaVisible=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))?String(v).split('-').reverse().join('/'):String(v||'—');
  function validarDetalle(d,counts){
    return !!d&&claves.every(k=>Array.isArray(d[k])&&d[k].length===counts[k]&&d[k].every(r=>r&&typeof r.id==='string'&&r.id)&&new Set(d[k].map(r=>r.id)).size===counts[k]);
  }
  function cerrarDetalle(){
    const dialog=$('icDetalle');
    if(dialog.open)dialog.close();
    indicadorActivo='';
  }
  function agregarCelda(tr,principal,secundario){
    const td=document.createElement('td');td.textContent=principal||'—';
    if(secundario){const small=document.createElement('small');small.textContent=secundario;td.append(small);}
    tr.append(td);
  }
  function pintarDetalle(){
    if(!detalle||!metricaPorClave.has(indicadorActivo))return;
    const key=indicadorActivo,{label}=metricaPorClave.get(key),personas=detalle[key],q=normalizar($('icDetalleBuscar').value);
    const coincidencias=personas.filter(r=>!q||normalizar([r.nombre,r.id,r.unidad,r.requerimiento,r.cargo,r.estadoActual,r.areaActual].join(' ')).includes(q));
    $('icDetalleTitulo').textContent=label+' ('+personas.length.toLocaleString('es-PE')+')';
    $('icDetalleTotal').textContent=q?(coincidencias.length+' de '+personas.length+' personas'):(personas.length===1?'1 persona':personas.length+' personas');
    $('icDetalleFechaCol').hidden=actual(key);
    $('icDetalleContexto').textContent=actual(key)?contextoActual:contexto;
    $('icDetalleNota').textContent=actual(key)?'Listado de pendientes u observados al momento de la consulta.':'Una fila por persona. Si tuvo varios movimientos en este indicador, se muestra el más reciente que cumple los filtros. Estado y área corresponden a su situación actual.';
    const body=$('icDetalleFilas');body.replaceChildren();
    if(!coincidencias.length){
      const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=actual(key)?5:6;td.className='ic-vacio';td.textContent=q?'No se encontraron coincidencias.':'No hay personas en este indicador con los filtros aplicados.';tr.append(td);body.append(tr);return;
    }
    for(const r of coincidencias){
      const tr=document.createElement('tr'),td=document.createElement('td'),name=document.createElement('strong'),id=document.createElement('small');
      name.textContent=r.nombre||'—';id.textContent=r.id;td.append(name,id);tr.append(td);
      agregarCelda(tr,r.requerimiento);agregarCelda(tr,r.unidad);agregarCelda(tr,r.cargo);
      if(!actual(key))agregarCelda(tr,fechaVisible(r.fecha));
      agregarCelda(tr,r.estadoActual,r.areaActual);
      body.append(tr);
    }
  }
  function seleccionarDetalle(key,reiniciar=true){
    if(!detalle||!metricaPorClave.has(key))return;
    indicadorActivo=key;
    const {etapa,metricas}=metricaPorClave.get(key);
    $('icDetalleEtapa').textContent=etapa;
    const filtros=$('icDetalleFiltros');filtros.replaceChildren();
    for(const [k,label] of metricas){
      const b=document.createElement('button');b.type='button';b.textContent=label+' · '+totales[k];b.setAttribute('aria-pressed',String(k===key));b.addEventListener('click',()=>{seleccionarDetalle(k,false);filtros.querySelector?.('[aria-pressed="true"]')?.focus();});filtros.append(b);
    }
    if(reiniciar)$('icDetalleBuscar').value='';
    pintarDetalle();
  }
  function abrirDetalle(key,origen){
    if(!detalle)return;
    botonOrigen=origen;seleccionarDetalle(key);
    const dialog=$('icDetalle');if(!dialog.open)dialog.showModal();
    $('icDetalleBuscar').focus();
  }
  function pintar(d){
    for(const k of claves)if(!Number.isInteger(d[k])||d[k]<0)throw Error('Indicador incompleto: '+k);
    const grid=$('icGrid');grid.replaceChildren();
    for(const [nombre,metricas] of etapas){
      const card=document.createElement('article');card.className='ic-etapa';
      const titulo=document.createElement('h3');titulo.textContent=nombre;card.append(titulo);
      const g=document.createElement('div');g.className='ic-metricas';
      for(const [key,label,color] of metricas){const m=document.createElement('button');m.type='button';m.className='ic-metrica';m.disabled=!detalle;m.setAttribute('aria-label',nombre+': '+label+', '+d[key]+' personas. Ver detalle.');m.title='Ver personas: '+label;const val=document.createElement('strong');val.className='ic-'+color;val.textContent=d[key].toLocaleString('es-PE');const tag=document.createElement('span');tag.textContent=label;m.append(val,tag);m.addEventListener('click',()=>abrirDetalle(key,m));g.append(m);}
      card.append(g);grid.append(card);
    }
  }
  async function cargar(){
    if(!iniciado||CN.sesion().rol!=='RESIDENTE'||CN.modoActual()!=='visualizacion')return;
    const f={desde:$('icDesde').value,hasta:$('icHasta').value,unidad:$('icUnidad').value,cargo:$('icCargo').value,requerimiento:$('icReq').value};
    if(f.desde&&f.hasta&&f.desde>f.hasta){$('icEstado').textContent='La fecha inicial no puede ser posterior a la final.';return;}
    const n=++secuencia;cerrarDetalle();detalle=null;totales=null;$('icAyudaDetalle').hidden=true;
    $('icEstado').textContent='Cargando indicadores...';$('icGrid').replaceChildren();$('icAplicar').disabled=$('icActualizar').disabled=true;
    try{
      const r=await CN.call('obtenerIndicadoresResidente',{...f,incluirDetalle:true},'visualizacion');if(n!==secuencia)return;
      if(!r.indicadores||!Array.isArray(r.requerimientos))throw Error('Respuesta incompleta.');
      catalogo=r.requerimientos;
      ponerOpciones($('icUnidad'),listaUnica('unidad'),'Todas las unidades');
      ponerOpciones($('icCargo'),listaUnica('cargo'),'Todos los cargos');cargarOpcionesReq();
      totales=r.indicadores;detalle=validarDetalle(r.detalle,totales)?r.detalle:null;
      pintar(totales);
      const alcance=[f.unidad,f.cargo,f.requerimiento].filter(Boolean).join(' · ')||'Todas las unidades, cargos y requerimientos';
      contexto=(f.desde||f.hasta?('Periodo: '+(f.desde?fechaVisible(f.desde):'Inicio')+' — '+(f.hasta?fechaVisible(f.hasta):'Hoy')):'Historial completo')+' · '+alcance;
      contextoActual='Situación actual (sin filtro de fecha) · '+alcance;
      $('icPeriodo').textContent=contexto+' · Pendientes actuales sin filtro de fecha';
      $('icAyudaDetalle').hidden=!detalle;
      $('icNotaHistorial').hidden=false;$('icEstado').textContent=detalle?'':'Los totales están disponibles, pero el detalle aún no se pudo verificar. Actualiza los indicadores.';
    }catch(e){if(n!==secuencia)return;$('icEstado').textContent='No se pudieron cargar los indicadores: '+e.message;$('icGrid').replaceChildren();}
    finally{if(n===secuencia)$('icAplicar').disabled=$('icActualizar').disabled=false;}
  }
  window.inicializarIndicadoresContratacion=function(){
    if(iniciado||CN.modoActual()!=='visualizacion'||CN.sesion().rol!=='RESIDENTE')return;
    iniciado=true;$('indicadoresContratacion').hidden=false;
    $('icFiltros').addEventListener('submit',e=>{e.preventDefault();cargar();});
    $('icUnidad').addEventListener('change',cargarOpcionesReq);$('icCargo').addEventListener('change',cargarOpcionesReq);
    $('icActualizar').addEventListener('click',cargar);
    $('icCerrarDetalle').addEventListener('click',cerrarDetalle);
    $('icDetalleBuscar').addEventListener('input',pintarDetalle);
    $('icDetalle').addEventListener('close',()=>{indicadorActivo='';if(botonOrigen?.isConnected)botonOrigen.focus();botonOrigen=null;});
    $('icLimpiar').addEventListener('click',()=>{for(const id of ['icDesde','icHasta','icUnidad','icCargo','icReq'])$(id).value='';cargarOpcionesReq();cargar();});
    cargar();
  };
  window.actualizarIndicadoresContratacion=function(){if(iniciado)void cargar();};
})();
