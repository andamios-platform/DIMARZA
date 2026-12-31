/* Selector compartido de unidades DIMARZA. Centinela conserva íntegra su interfaz anterior. */
(() => {
'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbyP15Gn53gJKtIC7KtNHDmM-RpTR2BE-mioYHC0dOL91G27vHygkPE2nWpt23y9c_p0mw/exec';
const chile='https://script.google.com/macros/s/AKfycbz0xoHKYvxKOtT8EEOyeJTQKEcWfHK4M-ky5ZDdQ_tbxqqfQAOEQUm1vNQOQXZvg5pvDA/exec';
const units=['CENTINELA','SIERRA GORDA','ANTAPACCAY','QUELLAVECO','SOUTHERN'];
const mode=document.currentScript.dataset.mode;
const read=['visual','catalogo'].includes(mode);
const titles={visual:'Inventario de herramientas',catalogo:'Catálogo de herramientas',registrar:'Registrar herramientas',actualizar:'Actualizar herramienta',baja:'Baja de herramientas'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const legacy=document.querySelector('body > .app, body > .contenedor');
if(!legacy)return;
const css=document.createElement('style');
css.textContent='[data-du-legacy][hidden],.du-panel[hidden]{display:none!important}.du-selector,.du-panel{font:14px/1.5 Arial,sans-serif;box-sizing:border-box;width:min(1280px,calc(100% - 32px));margin:16px auto;color:#19334d}.du-selector{background:#fff;border:1px solid #d9e2ec;border-left:5px solid #17659c;border-radius:13px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-shadow:0 4px 12px #18344c0d}.du-selector label{display:block;font-size:12px;color:#53677b;font-weight:700}.du-selector select,.du-panel input,.du-panel select,.du-panel textarea{padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#19334d;font:inherit;box-sizing:border-box;max-width:100%}.du-selector select{min-width:235px;font-weight:700;font-size:15px}.du-selector a,.du-panel a{color:#195b91;font-weight:700;text-decoration:none}.du-panel{background:#fff;border-radius:14px;padding:20px;box-shadow:0 4px 16px #18344c12}.du-panel h1{font-size:24px;margin:0 0 8px;color:#153653}.du-panel h2{font-size:17px;margin:12px 0}.du-caption{color:#64748b;margin:0 0 14px}.du-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}.du-actions input{flex:1;min-width:180px}.du-button{border:0;border-radius:8px;background:#17659c;color:#fff;padding:10px 15px;font-weight:700;cursor:pointer;font:inherit;font-weight:700}.du-button.secondary{background:#e9f0f7;color:#17466c}.du-button.danger{background:#9e2828}.du-button:disabled{opacity:.55;cursor:not-allowed}.du-status{padding:12px;border-radius:8px;background:#edf4fa;color:#274660;margin:10px 0}.du-status.error{background:#fce8e8;color:#9a2929}.du-stats,.du-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:14px 0}.du-stat,.du-card{border:1px solid #dce5ee;border-radius:10px;padding:13px;background:#f9fbfd}.du-stat strong{display:block;font-size:25px;line-height:1.2}.du-card img{width:100%;height:130px;object-fit:contain;background:#fff}.du-card strong{display:block;margin:7px 0}.du-table-wrap{overflow:auto}.du-table{border-collapse:collapse;width:100%;font-size:12px;table-layout:auto}.du-table th,.du-table td{padding:10px;text-align:left;vertical-align:top;border-bottom:1px solid #e4ebf1;overflow-wrap:anywhere}.du-table th{background:#153653;color:white;white-space:nowrap}.du-table tbody tr:hover{background:#f4f8fc}.du-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:13px;margin:15px 0}.du-form label{display:flex;flex-direction:column;font-weight:700;gap:5px}.du-form textarea{min-height:76px}.du-wide{grid-column:1/-1}.du-hidden{display:none!important}';
if(mode==='baja')css.textContent+='.du-baja-tabs{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:4px;background:#edf2f7;border-radius:10px}.du-baja-tabs button{background:transparent;color:#475569;border:0;padding:10px 14px;border-radius:7px;cursor:pointer;font-size:14px;font-weight:700}.du-baja-tabs button[aria-pressed="true"]{background:#17659c;color:#fff;box-shadow:0 2px 6px #18344c22}.du-baja-tabs button:disabled{opacity:.55;cursor:not-allowed}.du-hist-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:15px 0}.du-hist-toolbar input{flex:1;min-width:190px}.du-hist-count{font-size:13px;color:#475569;font-weight:600}.du-hist-table th,.du-hist-table td{padding:10px;vertical-align:middle}.du-hist-table td:nth-child(1),.du-hist-table td:nth-child(3){white-space:nowrap}.du-hist-table td:last-child{min-width:190px;white-space:pre-line}.du-hist-table td:nth-child(4){min-width:200px}.du-baja-tag{display:inline-block;border-radius:999px;font-size:11px;font-weight:700;padding:4px 8px;background:#fee2e2;color:#991b1b}.du-hist-sub{display:block;font-size:11px;color:#64748b;margin-top:4px}@media(max-width:640px){.du-baja-tabs{width:100%;order:3}.du-baja-tabs button{flex:1}.du-hist-toolbar input{flex-basis:100%}}';
document.head.append(css);
legacy.setAttribute('data-du-legacy','');
const selector=document.createElement('section');
selector.className='du-selector';
selector.innerHTML='<div><label for="du-unidad">Unidad minera</label><select id="du-unidad">'+(read?'<option value="TODOS">Todas las unidades</option>':'<option value="">Seleccione una unidad minera</option>')+units.map(u=>'<option value="'+esc(u)+'">'+esc(u)+'</option>').join('')+'</select></div><a href="visualizacion.html">← Volver a visualización</a>';
const main=document.createElement('section'); main.className='du-panel';
legacy.before(selector,main);
const pick=selector.querySelector('select');
let selected='', req=0, records=[], visible=[], current=null, busy=false;
let vistaBaja='registro', unidadBajaAnterior='';
let botonesBaja=[];
if(mode==='baja'){
  const tabs=document.createElement('div');tabs.className='du-baja-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Vista de bajas de herramientas');
  for(const [vista,titulo] of [['registro','Registrar baja'],['historial','Historial de bajas']]){
    const b=document.createElement('button');b.type='button';b.dataset.vista=vista;b.textContent=titulo;b.setAttribute('aria-pressed',String(vista==='registro'));b.addEventListener('click',()=>cambiarVistaBaja(vista));tabs.append(b);botonesBaja.push(b);
  }
  selector.insertBefore(tabs,selector.querySelector('a'));
}
function actualizarBotonesBaja(){
  botonesBaja.forEach(b=>{b.disabled=busy;b.setAttribute('aria-pressed',String(b.dataset.vista===vistaBaja));});
}
function cambiarVistaBaja(vista){
  if(mode!=='baja'||busy||vista===vistaBaja)return;
  if(vista==='historial'){
    unidadBajaAnterior=pick.value;
    const todos=document.createElement('option');todos.value='TODOS';todos.textContent='Todas las unidades';
    pick.insertBefore(todos,pick.firstChild);
    const vacio=pick.querySelector('option[value=""]');if(vacio){vacio.hidden=true;vacio.disabled=true;}
    pick.value=unidadBajaAnterior||'TODOS';
  }else{
    pick.querySelector('option[value="TODOS"]')?.remove();
    const vacio=pick.querySelector('option[value=""]');if(vacio){vacio.hidden=false;vacio.disabled=false;}
    pick.value=unidadBajaAnterior;
  }
  vistaBaja=vista;actualizarBotonesBaja();selectUnit(pick.value);
}
function status(msg,error=false){const el=main.querySelector('.du-status');if(el){el.textContent=msg;el.classList.toggle('error',error);el.hidden=!msg;}}
async function api(operacion,unidad,fields={}){
  const token=localStorage.getItem('dimarzaTokenVisualizacion')||'';
  if(!token)throw new Error('Ingrese con su clave de residente desde Visualización para consultar o administrar otras unidades.');
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),30000);
  try{
    const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({...fields,action:'dimarzaUnidadHerramientas',operacion,unidad,token}),headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:controller.signal,cache:'no-store'});
    if(!res.ok)throw new Error('No fue posible conectar con la base de datos.');
    const data=await res.json(); if(!data.ok)throw new Error(data.message||'No fue posible completar la operación.');
    return data;
  }finally{clearTimeout(timer);}
}
async function centinela(){
  const r=await fetch(chile+'?action=getInventarioHerramientas',{cache:'no-store'}), j=await r.json();
  if(!j.ok||!Array.isArray(j.inventario))throw new Error('No se pudo consultar Centinela.');
  return j.inventario.map(x=>({...x,unidad:'CENTINELA',estado:x.ocupado?'ENTREGADA':x.estado}));
}
function layout(title,info){
  main.innerHTML='<h1>'+esc(title)+'</h1><p class="du-caption">'+esc(info)+'</p><div class="du-status" role="status" hidden></div><div id="du-content"></div>';
  return main.querySelector('#du-content');
}
function label(u){return u==='TODOS'?'Todas las unidades':u;}
function allowedRows(){return records.filter(x=>norm(x.activo)!=='NO');}
function fechaHistorialValor(valor){
  const t=String(valor??'').trim();
  const local=t.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if(local)return Date.UTC(+local[3],+local[2]-1,+local[1],+(local[4]||0),+(local[5]||0),+(local[6]||0));
  if(/^\d{5}(?:[.,]\d+)?$/.test(t)){
    const n=Number(t.replace(',','.'));if(n>=20000&&n<=80000)return Date.UTC(1899,11,30)+Math.round(n*86400000);
  }
  if(/^\d{4}-\d{2}-\d{2}/.test(t)){const v=Date.parse(t);if(Number.isFinite(v))return v;}
  return -Infinity;
}
function fechaHistorialTexto(valor){
  const t=String(valor??'').trim();if(!t)return '—';
  if(/^\d{5}(?:[.,]\d+)?$/.test(t)){
    const v=fechaHistorialValor(t);
    if(Number.isFinite(v))return new Intl.DateTimeFormat('es-PE',{timeZone:'UTC',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(v));
  }
  return t;
}
function renderHistorialBajas(){
  const result=main.querySelector('#du-hist-results'), search=main.querySelector('#du-hist-search'), count=main.querySelector('#du-hist-count');
  if(!result||!search||!count)return;
  const q=norm(search.value).trim();
  const filas=records.filter(x=>norm([x.unidad,x.id,x.item,x.codigo,x.serie,x.marca,x.caja,x.fechaBaja,fechaHistorialTexto(x.fechaBaja),x.motivo].join(' ')).includes(q)).sort((a,b)=>{
    const fa=fechaHistorialValor(a.fechaBaja),fb=fechaHistorialValor(b.fechaBaja);
    return (fa===fb?0:fb>fa?1:-1)||a.unidad.localeCompare(b.unidad,'es')||a.id.localeCompare(b.id,'es',{numeric:true});
  });
  count.textContent=filas.length+' de '+records.length+' bajas';
  if(!filas.length){result.innerHTML='<div class="du-status">'+(records.length?'No hay bajas que coincidan con la búsqueda.':'No hay herramientas dadas de baja en esta selección.')+'</div>';return;}
  const filasHTML=filas.map(x=>'<tr><td>'+esc(fechaHistorialTexto(x.fechaBaja))+'</td><td>'+esc(x.unidad)+'</td><td>'+esc(x.id)+'</td><td><strong>'+esc(x.item)+'</strong></td><td>'+esc(x.codigo||'—')+'</td><td>'+esc(x.serie||'—')+'</td><td>'+esc(x.marca||'—')+'</td><td>'+esc(x.caja||'—')+'</td><td><span class="du-baja-tag">BAJA</span></td><td>'+esc(x.motivo||'—')+'</td></tr>').join('');
  result.innerHTML='<div class="du-table-wrap"><table class="du-table du-hist-table"><thead><tr><th>Fecha de baja</th><th>Unidad minera</th><th>ID</th><th>Herramienta</th><th>Código</th><th>Serie</th><th>Marca</th><th>Caja</th><th>Estado</th><th>Motivo / responsable</th></tr></thead><tbody>'+filasHTML+'</tbody></table></div>';
}
async function cargarHistorialBajas(unit,seq,busqueda=''){
  legacy.hidden=true;main.hidden=false;
  const content=layout('Historial de bajas',label(unit));
  status('Consultando herramientas dadas de baja…');
  try{
    const data=await api('historialBajas',unit);
    if(seq!==req||vistaBaja!=='historial')return;
    if(!Array.isArray(data.registros))throw new Error('La consulta de historial no devolvió registros válidos.');
    records=data.registros.filter(x=>norm(x.activo).trim()==='NO'&&String(x.codigo??'').trim()&&units.includes(x.unidad)&&(unit==='TODOS'||x.unidad===unit));
    status('');
    content.innerHTML='<div class="du-hist-toolbar"><input type="search" id="du-hist-search" aria-label="Buscar en el historial" placeholder="Buscar herramienta, código, serie, fecha o motivo"><button type="button" class="du-button secondary" id="du-hist-refresh">Actualizar</button><span class="du-hist-count" id="du-hist-count" role="status"></span></div><div id="du-hist-results"></div>';
    const search=content.querySelector('#du-hist-search');search.value=busqueda;
    search.addEventListener('input',renderHistorialBajas);
    content.querySelector('#du-hist-refresh').addEventListener('click',()=>selectUnit(unit,search.value));
    renderHistorialBajas();
  }catch(e){
    if(seq!==req||vistaBaja!=='historial')return;
    status(e.name==='AbortError'?'La consulta tardó demasiado. Intente nuevamente.':'No se pudo consultar el historial: '+e.message,true);
    const b=document.createElement('button');b.type='button';b.className='du-button secondary';b.textContent='Reintentar';b.addEventListener('click',()=>selectUnit(unit,busqueda));content.append(b);
  }
}
function searchText(x){return norm([x.unidad,x.id,x.item,x.codigo,x.serie,x.marca,x.caja,x.estado].join(' '));}
function gestionBloqueada(x){return x.unidad==='ANTAPACCAY' && norm(x.estado)==='ENTREGADA';}
function table(rows,controls=false){
  const tbody=rows.map((x,i)=>'<tr><td>'+esc(x.unidad)+'</td><td>'+esc(x.id)+'</td><td>'+esc(x.item)+'</td><td>'+esc(x.codigo||'—')+'</td><td>'+esc(x.serie||'—')+'</td><td>'+esc(x.marca||'—')+'</td><td>'+esc(x.caja||'—')+'</td><td>'+esc(x.estado||'—')+'</td>'+(controls?(gestionBloqueada(x)?'<td><span title="Primero debe registrarse la devolución">En entrega activa</span></td>':'<td><button class="du-button '+(mode==='baja'?'danger':'secondary')+'" data-row="'+i+'">'+(mode==='baja'?'Dar de baja':'Editar')+'</button></td>'):'')+'</tr>').join('');
  return '<div class="du-table-wrap"><table class="du-table"><thead><tr><th>Unidad minera</th><th>ID</th><th>Herramienta</th><th>Código</th><th>Serie</th><th>Marca</th><th>Caja</th><th>Estado</th>'+(controls?'<th>Acción</th>':'')+'</tr></thead><tbody>'+tbody+'</tbody></table></div>';
}
function groupRows(rows){
  const groups=new Map();
  rows.forEach(x=>{const key=x.unidad+'|'+x.item; if(!groups.has(key))groups.set(key,{unidad:x.unidad,item:x.item,rows:[]});groups.get(key).rows.push(x);});
  return [...groups.values()].sort((a,b)=>a.unidad.localeCompare(b.unidad,'es')||a.item.localeCompare(b.item,'es'));
}
function renderRead(){
  const search=main.querySelector('#du-search'); if(!search)return;
  visible=allowedRows().filter(x=>searchText(x).includes(norm(search.value)));
  const stats=main.querySelector('#du-stats'); const a=visible;
  stats.innerHTML=[['Herramientas',a.length],['Disponibles',a.filter(x=>norm(x.estado)==='DISPONIBLE').length],['Entregadas',a.filter(x=>['ENTREGADA','ASIGNADO'].includes(norm(x.estado))).length],['Cajas identificadas',new Set(a.filter(x=>x.caja&&norm(x.caja)!=='SIN ASIGNAR').map(x=>x.unidad+'|'+x.caja)).size]].map(([k,v])=>'<div class="du-stat"><strong>'+v+'</strong>'+k+'</div>').join('');
  const result=main.querySelector('#du-results');
  if(!a.length){result.innerHTML='<div class="du-status">No hay herramientas que mostrar en esta selección.</div>';return;}
  const groups=groupRows(a);
  if(mode==='visual'){
    result.innerHTML='<div class="du-grid">'+groups.map((g,i)=>{let image='';try{if(typeof obtenerImagen==='function')image=obtenerImagen(g.item)||'';}catch(_){} return '<div class="du-card">'+(image?'<img src="'+esc(image)+'" alt="" loading="lazy">':'')+'<small>'+esc(g.unidad)+'</small><strong>'+esc(g.item)+'</strong><div>'+g.rows.length+' unidades</div><button type="button" class="du-button secondary" style="margin-top:9px" data-group="'+i+'">Ver detalle</button></div>';}).join('')+'</div><div id="du-detail"></div>';
    result.querySelectorAll('[data-group]').forEach(b=>b.addEventListener('click',()=>{const g=groups[Number(b.dataset.group)];const d=result.querySelector('#du-detail');d.innerHTML='<h2>'+esc(g.item)+' · '+esc(g.unidad)+'</h2>'+table(g.rows);d.scrollIntoView({block:'nearest'});}));
  }else{
    result.innerHTML='<div class="du-table-wrap"><table class="du-table"><thead><tr><th>Unidad minera</th><th>Herramienta</th><th>Total</th><th>Códigos</th></tr></thead><tbody>'+groups.map(g=>'<tr><td>'+esc(g.unidad)+'</td><td>'+esc(g.item)+'</td><td>'+g.rows.length+'</td><td>'+g.rows.map(x=>esc(x.codigo||'S/C')).join(' · ')+'</td></tr>').join('')+'</tbody></table></div>';
  }
}
const cols=['Unidad minera','ID','Herramienta','Código','Serie','Marca','Caja','Estado'];
const rowValues=x=>[x.unidad,x.id,x.item,x.codigo,x.serie,x.marca,x.caja,x.estado].map(v=>String(v??''));
async function exportFile(type){
  if(!visible.length){status('No hay datos para exportar.',true);return;}
  try{
    const name='Herramientas_'+selected.replaceAll(' ','_');
    if(type==='xlsx'){
      if(!window.ExcelJS)throw new Error('No está disponible el exportador Excel.');
      const book=new ExcelJS.Workbook(), sheet=book.addWorksheet('Herramientas');
      sheet.addRow(cols);sheet.getRow(1).font={bold:true}; visible.forEach(x=>sheet.addRow(rowValues(x)));sheet.columns.forEach((c,i)=>c.width=i===2?42:20);
      const url=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
      const a=document.createElement('a');a.href=url;a.download=name+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }else{
      if(!window.jspdf)throw new Error('No está disponible el exportador PDF.');
      const doc=new window.jspdf.jsPDF({orientation:'landscape'});doc.text('DIMARZA | '+label(selected),14,13);
      doc.autoTable({startY:19,head:[cols],body:visible.map(rowValues),styles:{fontSize:8},headStyles:{fillColor:[21,54,83]}});doc.save(name+'.pdf');
    }
  }catch(e){status(e.message,true);}
}
function renderManagement(){
  const result=main.querySelector('#du-results'), search=main.querySelector('#du-search');
  const rows=allowedRows().filter(x=>searchText(x).includes(norm(search?.value||'')));
  visible=rows;
  result.innerHTML=rows.length?table(rows,true):'<div class="du-status">No hay herramientas activas en esta unidad.</div>';
  result.querySelectorAll('[data-row]').forEach(b=>b.addEventListener('click',()=>showForm(rows[Number(b.dataset.row)])));
}
function showForm(x=null){
  if(x&&gestionBloqueada(x)){status('Registre la devolución antes de modificar esta herramienta.',true);return;}
  current=x;
  const box=main.querySelector('#du-form-host');if(!box)return;
  const field=(name,title,value='',required=false)=>'<label>'+esc(title)+'<input name="'+name+'" value="'+esc(value)+'" '+(required?'required':'')+' maxlength="180"></label>';
  box.innerHTML='<h2>'+esc(mode==='registrar'?'Nueva herramienta':mode==='baja'?'Confirmar baja · '+x.id:'Editar · '+x.id)+'</h2><form id="du-form" class="du-form">'+
      (mode==='baja'?'<p class="du-wide">'+esc(x.item)+' · '+esc(x.codigo||'Sin código')+' · '+esc(selected)+'</p>':
      field('item','Herramienta',x?.item,true)+field('codigo','Código',x?.codigo||'S/C',true)+field('serie','Serie',x?.serie||'S/S')+field('marca','Marca',x?.marca)+field('caja','Caja / almacén',x?.caja||'SIN ASIGNAR')+
      '<label>Estado<select name="estado"><option value="DISPONIBLE">Disponible</option><option value="INOPERATIVO">Inoperativo</option></select></label>')+
      (mode!=='registrar'?'<label class="du-wide">Motivo<textarea name="motivo" required maxlength="300"></textarea></label>':'')+
      '<div class="du-wide du-actions"><button type="submit" class="du-button '+(mode==='baja'?'danger':'')+'">'+(mode==='baja'?'Confirmar baja':mode==='registrar'?'Registrar herramienta':'Guardar cambios')+'</button>'+(mode!=='registrar'?'<button type="button" id="du-cancel" class="du-button secondary">Cancelar</button>':'')+'</div></form>';
  const form=box.querySelector('form'); if(x&&form.elements.estado)form.elements.estado.value=x.estado;
  box.querySelector('#du-cancel')?.addEventListener('click',()=>{box.innerHTML='';current=null;});
  form.addEventListener('submit',async e=>{
    e.preventDefault(); if(busy)return;
    const unit=selected, snapshot=current, fields=Object.fromEntries(new FormData(form)); if(snapshot){fields.id=snapshot.id;fields.version=snapshot.version;}
    busy=true; pick.disabled=true; actualizarBotonesBaja(); form.querySelector('button[type=submit]').disabled=true;
    status('Guardando en '+unit+'…');
    try{const data=await api(mode,unit,fields);await selectUnit(unit);status(data.message||'Guardado correctamente.');}
    catch(err){status(err.name==='AbortError'?'La solicitud demoró demasiado. Consulte antes de repetir.':err.message,true);}
    finally{busy=false;pick.disabled=false;actualizarBotonesBaja();const btn=form.querySelector('button[type=submit]');if(btn)btn.disabled=false;}
  });
  if(mode!=='registrar')box.scrollIntoView({block:'nearest'});
}
async function selectUnit(unit,busqueda=''){
  const seq=++req; selected=unit; records=[]; visible=[]; current=null;
  if(mode==='baja'&&vistaBaja==='historial')return cargarHistorialBajas(unit||'TODOS',seq,busqueda);
  const isLegacy=unit==='CENTINELA';
  legacy.hidden=!isLegacy;main.hidden=isLegacy;
  if(isLegacy)return;
  const content=layout(titles[mode],unit?label(unit):'Seleccione primero la unidad minera.');
  if(!unit)return;
  status('Cargando '+label(unit)+'…');
  try{
    const [data,cent]=await Promise.all([api('listar',unit),unit==='TODOS'?centinela():Promise.resolve([])]);
    if(seq!==req)return;records=[...cent,...(data.registros||[])];status('');
    if(read){
      content.innerHTML='<div id="du-stats" class="du-stats"></div><div class="du-actions"><input id="du-search" placeholder="Buscar herramienta, código, serie, marca o caja"><button class="du-button secondary" id="du-refresh">Actualizar</button><button class="du-button secondary" id="du-excel">Excel</button><button class="du-button secondary" id="du-pdf">PDF</button></div><div id="du-results"></div>';
      content.querySelector('#du-search').addEventListener('input',renderRead);
      content.querySelector('#du-refresh').addEventListener('click',()=>selectUnit(unit));
      content.querySelector('#du-excel').addEventListener('click',()=>exportFile('xlsx'));
      content.querySelector('#du-pdf').addEventListener('click',()=>exportFile('pdf'));renderRead();
    }else if(mode==='registrar'){
      content.innerHTML='<div id="du-form-host"></div><h2>Herramientas registradas</h2>'+table(allowedRows());showForm();
    }else{
      content.innerHTML='<div class="du-actions"><input id="du-search" placeholder="Buscar por nombre, código, serie, marca o caja"><button class="du-button secondary" id="du-refresh">Actualizar</button></div><div id="du-results"></div><div id="du-form-host"></div>';
      content.querySelector('#du-search').addEventListener('input',renderManagement);
      content.querySelector('#du-refresh').addEventListener('click',()=>selectUnit(unit));renderManagement();
    }
  }catch(e){if(seq!==req)return;status(e.name==='AbortError'?'La consulta tardó demasiado. Intente nuevamente.':e.message,true);const b=document.createElement('button');b.className='du-button secondary';b.textContent='Reintentar';b.addEventListener('click',()=>selectUnit(unit));content.append(b);}
}
pick.addEventListener('change',()=>selectUnit(pick.value));
const query=norm(new URLSearchParams(location.search).get('unidad'));
pick.value=units.includes(query)||(read&&query==='TODOS')?query:read?'CENTINELA':'';
selectUnit(pick.value);
})();