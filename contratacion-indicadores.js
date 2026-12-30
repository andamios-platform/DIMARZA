/* DIMARZA: indicadores agregados de contratación, solo residente. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  let catalogo=[],secuencia=0,iniciado=false;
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
    ponerOpciones($('icReq'),catalogo.filter(r=>(!u||r.unidad===u)&&(!c||r.cargo===c)).map(r=>[r.id,r.id+' · '+r.unidad+' · '+r.cargo]),'Todos los requerimientos');
  }
  function pintar(d){
    for(const k of claves)if(!Number.isInteger(d[k])||d[k]<0)throw Error('Indicador incompleto: '+k);
    const grid=$('icGrid');grid.replaceChildren();
    for(const [nombre,metricas] of etapas){
      const card=document.createElement('article');card.className='ic-etapa';
      const titulo=document.createElement('h3');titulo.textContent=nombre;card.append(titulo);
      const g=document.createElement('div');g.className='ic-metricas';
      for(const [key,label,color] of metricas){const m=document.createElement('div');m.className='ic-metrica';const val=document.createElement('strong');val.className='ic-'+color;val.textContent=d[key].toLocaleString('es-PE');const tag=document.createElement('span');tag.textContent=label;m.append(val,tag);g.append(m);}
      card.append(g);grid.append(card);
    }
  }
  async function cargar(){
    if(!iniciado||CN.sesion().rol!=='RESIDENTE'||CN.modoActual()!=='visualizacion')return;
    const f={desde:$('icDesde').value,hasta:$('icHasta').value,unidad:$('icUnidad').value,cargo:$('icCargo').value,requerimiento:$('icReq').value};
    if(f.desde&&f.hasta&&f.desde>f.hasta){$('icEstado').textContent='La fecha inicial no puede ser posterior a la final.';return;}
    const n=++secuencia;
    $('icEstado').textContent='Cargando indicadores...';$('icGrid').replaceChildren();$('icAplicar').disabled=$('icActualizar').disabled=true;
    try{
      const r=await CN.call('obtenerIndicadoresResidente',f,'visualizacion');if(n!==secuencia)return;
      if(!r.indicadores||!Array.isArray(r.requerimientos))throw Error('Respuesta incompleta.');
      catalogo=r.requerimientos;
      ponerOpciones($('icUnidad'),listaUnica('unidad'),'Todas las unidades');
      ponerOpciones($('icCargo'),listaUnica('cargo'),'Todos los cargos');cargarOpcionesReq();
      pintar(r.indicadores);
      $('icPeriodo').textContent=(f.desde||f.hasta?('Periodo: '+(f.desde||'Inicio')+' — '+(f.hasta||'Hoy')):'Historial completo')+' · '+[f.unidad,f.cargo,f.requerimiento].filter(Boolean).join(' · ')+(f.unidad||f.cargo||f.requerimiento?' · ':'')+'Pendientes actuales sin filtro de fecha';
      $('icNotaHistorial').hidden=false;$('icEstado').textContent='';
    }catch(e){if(n!==secuencia)return;$('icEstado').textContent='No se pudieron cargar los indicadores: '+e.message;$('icGrid').replaceChildren();}
    finally{if(n===secuencia)$('icAplicar').disabled=$('icActualizar').disabled=false;}
  }
  window.inicializarIndicadoresContratacion=function(){
    if(iniciado||CN.modoActual()!=='visualizacion'||CN.sesion().rol!=='RESIDENTE')return;
    iniciado=true;$('indicadoresContratacion').hidden=false;
    $('icFiltros').addEventListener('submit',e=>{e.preventDefault();cargar();});
    $('icUnidad').addEventListener('change',cargarOpcionesReq);$('icCargo').addEventListener('change',cargarOpcionesReq);
    $('icActualizar').addEventListener('click',cargar);
    $('icLimpiar').addEventListener('click',()=>{for(const id of ['icDesde','icHasta','icUnidad','icCargo','icReq'])$(id).value='';cargarOpcionesReq();cargar();});
    cargar();
  };
  window.actualizarIndicadoresContratacion=function(){if(iniciado)void cargar();};
})();
