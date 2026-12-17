'use strict';
const $=id=>document.getElementById(id),cfg=window.ASC_CONFIG;
const vistaParam=new URLSearchParams(location.search).get('vista');
const vista=['solicitudes','evaluacion','ath'].includes(vistaParam)?vistaParam:'evaluacion';
const modo=vista==='ath'?'contratacion':'visualizacion';
const roles=vista==='solicitudes'?['RESIDENTE']:vista==='ath'?['ATH','ADMINISTRADOR']:['RESIDENTE','SUPERVISOR'];
const titulos={solicitudes:['Requerimientos de ascenso — Andamios','Solicitar y dar seguimiento a los ascensos internos'],evaluacion:['Evaluación de ascenso — Andamios','Agenda, evaluación técnica y aprobación del residente'],ath:['ATH — Ascensos de Andamios','Gestión de ascensos aprobados por el residente']};
const estadoEval=['PENDIENTE DE EVALUACION','PROGRAMADA','NO SE REALIZO'];
let rol='',solicitudes=[],personal=[],supervisores=[],seleccion=null,actual=null,decisionAccion='',filtro='todos',cargando=false;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const hoy=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function fechaHoy(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const o=Object.fromEntries(p.map(x=>[x.type,x.value]));return o.year+'-'+o.month+'-'+o.day;}
function msg(t,clase=''){const el=$('message');el.textContent=t;el.className='message '+clase;el.hidden=!t;}
function setStatus(el,t){el.textContent=t;el.hidden=!t;}
async function api(a,d={}){return CN.call(a,d,modo);}
function btn(t,act,id,clase=''){return '<button type="button" class="'+clase+'" data-act="'+esc(act)+'" data-id="'+esc(id)+'">'+esc(t)+'</button>';}
const labelEstado={'PENDIENTE DE EVALUACION':'PENDIENTE DE EVALUACIÓN','NO SE REALIZO':'NO SE REALIZÓ','PENDIENTE DE APROBACION':'PENDIENTE DE APROBACIÓN','PENDIENTE ATH':'APROBADO · PENDIENTE ATH'};
const estadoClass=e=>['PENDIENTE ATH','GESTIONADO ATH'].includes(e)?'good':['NO APTO','RECHAZADO POR RESIDENTE'].includes(e)?'bad':['PROGRAMADA','PENDIENTE DE APROBACION','NO SE REALIZO'].includes(e)?'warn':'';
function pdfLink(url){return /^https:\/\/drive\.google\.com\//.test(url||'')?'<a class="button" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Ver PDF</a>':'';}
function kpis(){
  const cnt=fn=>solicitudes.filter(fn).length;
  const entries=vista==='ath'?[['Pendientes ATH',cnt(x=>x.estado==='PENDIENTE ATH')],['Gestionados',cnt(x=>x.estado==='GESTIONADO ATH')]]:[['Pendientes de evaluación',cnt(x=>estadoEval.includes(x.estado))],['Programadas',cnt(x=>x.estado==='PROGRAMADA')],['Por aprobar',cnt(x=>x.estado==='PENDIENTE DE APROBACION')],['Aprobados por residente',cnt(x=>['PENDIENTE ATH','GESTIONADO ATH'].includes(x.estado))]];
  $('stats').innerHTML=entries.map(([t,n])=>'<div class="stat"><span>'+esc(t)+'</span><strong>'+n+'</strong></div>').join('');
}
const filtros=()=>vista==='ath'?[['pendientes','Pendientes ATH'],['gestionados','Gestionados'],['todos','Todos']]:[['todos','Todas'],['evaluacion','Por evaluar'],['aprobacion','Por aprobar'],['final','Resultados']];
function render(){
  kpis();$('filters').innerHTML=filtros().map(([k,l])=>'<button type="button" data-filter="'+k+'" class="'+(filtro===k?'active':'')+'">'+l+'</button>').join('');
  const q=norm($('search').value);
  const rows=solicitudes.filter(r=>norm([r.nombres,r.dni,r.id,r.cargoActual].join(' ')).includes(q)).filter(r=>filtro==='todos'||(filtro==='evaluacion'&&estadoEval.includes(r.estado))||(filtro==='aprobacion'&&r.estado==='PENDIENTE DE APROBACION')||(filtro==='final'&&!estadoEval.includes(r.estado)&&r.estado!=='PENDIENTE DE APROBACION')||(filtro==='pendientes'&&r.estado==='PENDIENTE ATH')||(filtro==='gestionados'&&r.estado==='GESTIONADO ATH'));
  $('thead').innerHTML='<tr>'+['Trabajador','Cargo actual','Solicitud','Agenda / Evaluación','Resultado','Estado','Acción'].map(s=>'<th>'+s+'</th>').join('')+'</tr>';
  $('tbody').innerHTML=rows.length?rows.map(r=>{
    let actions=pdfLink(r.pdf);
    if(vista==='evaluacion'&&rol==='SUPERVISOR'&&estadoEval.includes(r.estado)){
      actions+=btn(r.estado==='PROGRAMADA'?'Reprogramar':'Programar','agenda',r.id);
      if(r.estado==='PROGRAMADA')actions+=btn('Evaluar','evaluar',r.id,'primary')+btn('No se realizó','noRealizada',r.id);
    }
    if(vista!=='ath'&&rol==='RESIDENTE'&&r.estado==='PENDIENTE DE APROBACION')actions+=btn('Aprobar','aprobar',r.id,'good')+btn('Rechazar','rechazar',r.id,'danger');
    if(vista==='ath'&&r.estado==='PENDIENTE ATH')actions+=btn('Marcar gestionado','gestionar',r.id,'primary');
    return '<tr><td class="name">'+esc(r.nombres)+'<div class="subtle">'+esc(r.dni)+' · '+esc(r.empresa)+'</div></td><td>'+esc(r.cargoActual)+'</td><td>'+esc(r.fechaSolicitud)+'<div class="subtle">'+esc(r.id)+'</div>'+(r.motivo?'<div style="margin-top:4px">'+esc(r.motivo)+'</div>':'')+'</td><td>'+esc(r.fechaAgenda||'—')+' '+esc(r.horaAgenda)+'<div class="subtle">'+esc(r.entrevistador)+'</div>'+(r.fechaDecision?'<div class="subtle">Decisión: '+esc(r.fechaDecision)+'</div>':'')+'</td><td>'+esc(r.resultado||'—')+(r.promedio?'<div class="subtle">Promedio '+esc(r.promedio)+'</div>':'')+'</td><td><span class="badge '+estadoClass(r.estado)+'">'+esc(labelEstado[r.estado]||r.estado)+'</span>'+(r.observacionResidente?'<div class="subtle">'+esc(r.observacionResidente)+'</div>':'')+'</td><td class="actions">'+(actions||'—')+'</td></tr>';
  }).join(''):'<tr><td colspan="7" style="padding:28px;text-align:center;color:#607184">No hay solicitudes en esta vista.</td></tr>';
}
async function load(quiet=false){if(cargando)return;cargando=true;try{if(!quiet)msg('Cargando solicitudes…');const r=await api('ascListar');if(r.rol!==rol)throw Error('La sesión cambió. Vuelva a ingresar.');solicitudes=r.solicitudes;render();if(!quiet)msg('');return true;}catch(e){$('app').hidden=true;msg(e.message,'error');return false;}finally{cargando=false;}}
function renderPersonal(){
  const q=norm($('employeeSearch').value.trim());const box=$('employeeResults');
  if(q.length<2){box.hidden=true;return;}
  const found=personal.filter(x=>norm(x.nombres+' '+x.dni+' '+x.cargoActual).includes(q)).slice(0,40);
  box.innerHTML=found.length?found.map(x=>'<button type="button" data-dni="'+esc(x.dni)+'">'+esc(x.nombres)+'<div class="subtle">'+esc(x.dni)+' · '+esc(x.cargoActual)+' · '+esc(x.empresa)+'</div></button>').join(''):'<div style="padding:12px">No se encontraron andamieros activos.</div>';box.hidden=false;
}
function selectPersonal(dni){seleccion=personal.find(x=>x.dni===dni)||null;if(!seleccion)return;$('employeeSearch').value=seleccion.nombres;$('employeeResults').hidden=true;$('employeeSummary').innerHTML='<strong>'+esc(seleccion.nombres)+'</strong><div class="subtle">DNI: '+esc(seleccion.dni)+' · '+esc(seleccion.cargoActual)+' · '+esc(seleccion.empresa)+' · Ingreso: '+esc(seleccion.fechaIngreso||'—')+'</div>';$('employeeSummary').hidden=false;$('create').disabled=false;}
function clearPersonal(){seleccion=null;$('create').disabled=true;$('employeeSummary').hidden=true;}
function openAgenda(r){
  actual=r;$('agendaForm').reset();$('agendaTitle').textContent=r.estado==='PROGRAMADA'?'Reprogramar evaluación':'Programar evaluación';$('agendaPerson').textContent=r.nombres+' · '+r.cargoActual;
  $('agendaFecha').value=r.fechaAgenda||fechaHoy();$('agendaHora').value=r.horaAgenda||'';$('agendaModalidad').value=r.modalidad||'';$('agendaLugar').value=r.lugar||'';$('agendaObs').value=r.observacionAgenda||'';
  $('agendaEntrevistador').innerHTML='<option value="">Seleccione</option>'+supervisores.map(x=>'<option>'+esc(x)+'</option>').join('');$('agendaEntrevistador').value=r.entrevistador||'';setStatus($('agendaError'),'');$('agenda').showModal();
}
function openDecision(r,action){
  actual=r;decisionAccion=action;const configs={aprobar:['Aprobar ascenso','La solicitud pasará a ATH. Esta acción no cambia el cargo ni la remuneración.','Observación (opcional)',false],rechazar:['Rechazar ascenso','La solicitud no pasará a ATH.','Motivo del rechazo *',true],noRealizada:['Entrevista no realizada','Podrá reprogramar la evaluación.','Motivo *',true],gestionar:['Marcar ascenso gestionado','Confirma que ATH ha gestionado el ascenso por el procedimiento interno.','Observación (opcional)',false]};
  const c=configs[action];$('decisionTitle').textContent=c[0];$('decisionPerson').textContent=r.nombres+' — '+c[1];$('decisionLabel').textContent=c[2];$('decisionObs').value='';$('decisionObs').required=c[3];$('decisionSubmit').textContent=c[0];setStatus($('decisionError'),'');$('decision').showModal();
}
function field(label,id,options={}){return '<div class="field '+(options.wide?'wide':'')+'"><label for="'+id+'">'+esc(label)+(options.required?' *':'')+'</label>'+(options.select?'<select id="'+id+'" '+(options.required?'required':'')+'><option value="">Seleccione</option>'+options.select.map(x=>typeof x==='string'?'<option>'+esc(x)+'</option>':'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select>':options.area?'<textarea rows="'+(options.rows||2)+'" id="'+id+'" maxlength="'+(options.max||1800)+'" '+(options.required?'required':'')+'></textarea>':'<input id="'+id+'" type="'+(options.type||'text')+'" maxlength="'+(options.max||150)+'" '+(options.required?'required':'')+' '+(options.readonly?'readonly':'')+'>')+'</div>';}
function section(title,html){return '<section class="section"><h3>'+esc(title)+'</h3>'+html+'</section>';}
function grid(html,cls='grid'){return '<div class="'+cls+'">'+html+'</div>';}
function preguntas(seccion){return grid(cfg.preguntas.filter(q=>q.seccion===seccion).map(q=>field(q.pregunta,q.codigo,{area:true})).join(''),'two');}
function checks(k){return '<div class="checks">'+cfg[k].map((x,i)=>'<label><input type="checkbox" name="'+k+'" value="'+esc(x)+'" id="'+k+i+'">'+esc(x)+'</label>').join('')+'</div>';}
const valoraciones=[[1,'1 - Muy por debajo del perfil'],[2,'2 - Por debajo del perfil'],[3,'3 - Cumple con el perfil'],[4,'4 - Por encima del perfil'],[5,'5 - Sobrepasa el perfil']];
function valor(id){return '<div style="margin-top:13px;max-width:370px">'+field('Valoración',id,{select:valoraciones,required:true})+'</div>';}
function unitTable(){return '<div class="tablewrap"><table class="unit-table"><thead><tr><th>Unidad minera</th><th>Acreditado</th><th>Liberado</th><th>Cargo</th><th>Empresa</th></tr></thead><tbody>'+cfg.unidades.map((u,i)=>'<tr><td><strong>'+esc(u)+'</strong></td>'+['a','l'].map(k=>'<td><select id="u'+i+k+'" aria-label="'+esc(u+' '+(k==='a'?'Acreditado':'Liberado'))+'"><option value="">—</option><option>SI</option><option>NO</option></select></td>').join('')+'<td><input id="u'+i+'c" aria-label="'+esc(u+' cargo')+'" maxlength="100"></td><td><input id="u'+i+'e" aria-label="'+esc(u+' empresa')+'" maxlength="150"></td></tr>').join('')+'</tbody></table></div>';}
const yrs=Array.from({length:20},(_,i)=>(i+1)+' '+(i===0?'AÑO':'AÑOS')).concat('MAS DE 20 AÑOS');
const months=Array.from({length:11},(_,i)=>(i+1)+' '+(i===0?'MES':'MESES'));
function openEval(r){
  actual=r;$('evaluationPerson').textContent=r.nombres+' · '+r.dni+' · '+r.cargoActual;
  $('evalBody').innerHTML=
  section('1. Datos generales',grid(field('Fecha de entrevista','eFecha',{type:'date',required:true})+field('Modalidad','eModalidad',{select:['PRESENCIAL','VIRTUAL'],required:true})+field('Lugar / enlace','eLugar',{required:true,max:500})+field('Entrevistador','eEntrevistador',{readonly:true})+field('Grado académico','eGrado',{select:['SECUNDARIA INCOMPLETA','SECUNDARIA COMPLETA','TECNICO INCOMPLETO','TECNICO','UNIVERSITARIO INCOMPLETO','BACHILLER','TITULADO','COLEGIADO']})+field('Estudios','eEstudios')+field('Residencia actual (opcional)','eResidencia')+field('Teléfono (opcional)','eTelefono',{max:30})))+
  section('Unidades mineras donde ha trabajado / ingresado',unitTable())+
  section('2. Conocimientos de seguridad',preguntas('SEGURIDAD')+valor('eSeguridad')+'<h3 style="margin-top:20px">Antecedentes de accidente laboral</h3>'+grid(field('¿Tuvo accidente laboral?','eAccidente',{select:['SI','NO']})+field('Tipo de accidente','eTipoAccidente',{select:['LEVE','PERMANENTE']})+field('Detalle del accidente','eDetalleAccidente',{area:true,wide:true})))+
  section('3. Experiencia laboral',grid(field('Tiempo de experiencia','eTiempo',{select:months.concat(yrs)})+field('Última empresa','eUltimaEmpresa')+field('Tiempo en la última empresa','eTiempoUltimaEmpresa',{select:months.concat(yrs)})+field('Modalidad de trabajo','eModalidadTrabajo',{select:['PERMANENTE','INTERMITENTE']})+field('Motivo de retiro de empresa anterior (si aplica)','eMotivoRetiro',{select:['FIN DE CONTRATO','FIN DE PROYECTO','RENUNCIA','OTRO']})+field('Otro motivo','eOtroMotivo')+field('Comentarios de experiencia laboral','eComentariosExp',{area:true,wide:true}))+valor('eExperiencia'))+
  section('4. Conocimientos técnicos',preguntas('TECNICA')+'<h3 style="margin-top:20px">Áreas / equipos donde ha trabajado</h3>'+checks('equipos')+'<h3>Sistemas de andamios</h3>'+checks('sistemas')+'<h3>Certificaciones</h3>'+checks('certificaciones')+valor('eTecnica'))+
  section('5. Resultado de evaluación',grid(field('Promedio','ePromedio',{readonly:true})+field('Criterio','eCriterio',{readonly:true})+field('Resultado','eResultado',{select:['APTO','NO APTO'],required:true})+field('Comentarios generales / motivo de NO APTO','eComentarios',{area:true,wide:true,max:3000})));
  $('eFecha').value=r.fechaAgenda||fechaHoy();$('eModalidad').value=r.modalidad;$('eLugar').value=r.lugar;$('eEntrevistador').value=r.entrevistador;
  $('eAccidente').addEventListener('change',toggleAccidente);$('eMotivoRetiro').addEventListener('change',toggleRetiro);$('eResultado').addEventListener('change',()=>{$('eComentarios').required=$('eResultado').value==='NO APTO';});toggleAccidente();toggleRetiro();setStatus($('evalError'),'');$('evaluation').showModal();$('evaluation').scrollTop=0;
}
function toggleAccidente(){const on=$('eAccidente').value==='SI';for(const id of ['eTipoAccidente','eDetalleAccidente']){$(id).closest('.field').hidden=!on;if(!on)$(id).value='';}}
function toggleRetiro(){const on=$('eMotivoRetiro').value==='OTRO';$('eOtroMotivo').closest('.field').hidden=!on;if(!on)$('eOtroMotivo').value='';}
function calcular(){const a=['eSeguridad','eExperiencia','eTecnica'].map(k=>Number($(k).value));if(a.some(x=>x<1||x>5)){setStatus($('evalError'),'Complete las tres valoraciones.');return false;}const p=a.reduce((x,y)=>x+y,0)/3;$('ePromedio').value=p.toFixed(2);$('eCriterio').value=p<2?'MUY POR DEBAJO DEL PERFIL':p<3?'POR DEBAJO DEL PERFIL':p<4?'CUMPLE CON EL PERFIL':p<5?'POR ENCIMA DEL PERFIL':'SOBREPASA EL PERFIL';setStatus($('evalError'),'');return true;}
function collectEval(){
  const v=k=>$(k).value.trim(),respuestas=Object.fromEntries(cfg.preguntas.map(q=>[q.codigo,v(q.codigo)]));
  const unidades=Object.fromEntries(cfg.unidades.map((u,i)=>[u,{acreditado:v('u'+i+'a'),liberado:v('u'+i+'l'),cargo:v('u'+i+'c'),empresa:v('u'+i+'e')}]));
  const checked=k=>Array.from(document.querySelectorAll('input[name="'+k+'"]:checked'),x=>x.value);
  return {fecha:v('eFecha'),modalidad:v('eModalidad'),lugar:v('eLugar'),grado:v('eGrado'),estudios:v('eEstudios'),residencia:v('eResidencia'),telefono:v('eTelefono'),respuestas,unidades,equipos:checked('equipos'),sistemas:checked('sistemas'),certificaciones:checked('certificaciones'),exp:{tiempo:v('eTiempo'),ultimaEmpresa:v('eUltimaEmpresa'),tiempoUltimaEmpresa:v('eTiempoUltimaEmpresa'),modalidad:v('eModalidadTrabajo'),motivoRetiro:v('eMotivoRetiro'),otroMotivo:v('eOtroMotivo'),comentarios:v('eComentariosExp'),tuvoAccidente:v('eAccidente'),tipoAccidente:v('eTipoAccidente'),detalleAccidente:v('eDetalleAccidente')},seguridad:v('eSeguridad'),experiencia:v('eExperiencia'),tecnica:v('eTecnica'),resultado:v('eResultado'),comentarios:v('eComentarios')};
}
async function mutate(form,action,payload,dialog,error,success){
  const buttons=[...form.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
  if(dialog)dialog.dataset.saving='true';
  try{await api(action,payload);if(dialog)dialog.close();const ok=await load(true);if(ok)msg(success,'success');return true;}
  catch(e){if(error)setStatus(error,e.message);else msg(e.message,'error');return false;}
  finally{buttons.forEach(b=>b.disabled=false);if(dialog)delete dialog.dataset.saving;}
}
$('requestForm').addEventListener('submit',async e=>{e.preventDefault();if(!seleccion)return;const saved=await mutate(e.currentTarget,'ascCrear',{dni:seleccion.dni,motivo:$('motivo').value},null,null,'Solicitud registrada. El supervisor ya puede programar la evaluación.');if(saved){$('requestForm').reset();clearPersonal();}});
$('agendaForm').addEventListener('submit',e=>{e.preventDefault();mutate(e.currentTarget,'ascProgramar',{id:actual.id,estadoEsperado:actual.estado,fecha:$('agendaFecha').value,hora:$('agendaHora').value,modalidad:$('agendaModalidad').value,entrevistador:$('agendaEntrevistador').value,lugar:$('agendaLugar').value,observacion:$('agendaObs').value},$('agenda'),$('agendaError'),'Agenda guardada.');});
$('decisionForm').addEventListener('submit',e=>{e.preventDefault();const action={aprobar:'ascDecidir',rechazar:'ascDecidir',noRealizada:'ascNoRealizada',gestionar:'ascGestionATH'}[decisionAccion];mutate(e.currentTarget,action,{id:actual.id,estadoEsperado:actual.estado,decision:decisionAccion==='aprobar'?'APROBAR':'RECHAZAR',observacion:$('decisionObs').value},$('decision'),$('decisionError'),decisionAccion==='aprobar'?'Ascenso aprobado. La solicitud está disponible en ATH.':'Estado actualizado.');});
$('evalForm').addEventListener('submit',e=>{e.preventDefault();if(!calcular())return;const data=collectEval();if(!confirm(data.resultado==='APTO'?'¿Guardar evaluación APTO y enviar al residente para su aprobación?':'¿Guardar evaluación NO APTO y cerrar la solicitud?'))return;mutate(e.currentTarget,'ascEvaluar',{id:actual.id,estadoEsperado:actual.estado,evaluacion:data},$('evaluation'),$('evalError'),data.resultado==='APTO'?'Evaluación guardada. Pendiente de aprobación del residente.':'Evaluación NO APTO guardada.');});
$('employeeSearch').addEventListener('input',()=>{clearPersonal();renderPersonal();});
$('employeeResults').addEventListener('click',e=>{const b=e.target.closest('[data-dni]');if(b)selectPersonal(b.dataset.dni);});
$('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){filtro=b.dataset.filter;render();}});
$('search').addEventListener('input',render);$('refresh').addEventListener('click',()=>load());
$('tbody').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const r=solicitudes.find(x=>x.id===b.dataset.id);if(!r)return;const a=b.dataset.act;if(a==='agenda')openAgenda(r);else if(a==='evaluar')openEval(r);else openDecision(r,a);});
$('calc').addEventListener('click',calcular);
function closeEval(){if(!$('evaluation').dataset.saving&&confirm('¿Cerrar la evaluación sin guardar los cambios?'))$('evaluation').close();}
$('closeEval').addEventListener('click',closeEval);
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{const d=$(b.dataset.close);if(!d.dataset.saving)d.close();}));document.querySelectorAll('dialog').forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();if(d.dataset.saving)return;if(d.id==='evaluation')closeEval();else d.close();}));
(async()=>{
  const t=titulos[vista];$('title').textContent=t[0];$('subtitle').textContent=t[1];$('back').href=vista==='ath'?'contratacion-ath.html':'visualizacion.html';
  try{
    const s=CN.sesion(modo);if(!s.token||!roles.includes(s.rol))throw Error('Ingrese con el perfil autorizado desde '+(vista==='ath'?'Contratación.':'Visualización.'));
    const r=await api('ascValidar');
    if(r.version!==1||r.rol!==s.rol||!roles.includes(r.rol))throw Error('Perfil o versión del servidor no autorizados.');
    rol=r.rol;filtro=vista==='ath'?'pendientes':vista==='evaluacion'?(rol==='RESIDENTE'?'aprobacion':'evaluacion'):'todos';
    if(vista==='solicitudes'){const p=await api('ascPersonal');personal=p.personal;$('request').hidden=false;}
    if(vista==='evaluacion'&&rol==='SUPERVISOR'){const q=await api('ascEntrevistadores');supervisores=q.entrevistadores;}
    if(await load())$('app').hidden=false;
  }catch(e){msg(e.message==='Acción no válida.'?'Módulo preparado. Falta desplegar la actualización de Apps Script de Ascensos.':e.message,'error');}
})();
