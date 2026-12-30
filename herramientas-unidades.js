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
document.head.append(css);
legacy.setAttribute('data-du-legacy','');
const selector=document.createElement('section');
selector.className='du-selector';
selector.innerHTML='<div><label for="du-unidad">Unidad minera</label><select id="du-unidad">'+(read?'<option value="TODOS">Todas las unidades</option>':'<option value="">Seleccione una unidad minera</option>')+units.map(u=>'<option value="'+esc(u)+'">'+esc(u)+'</option>').join('')+'</select></div><a href="visualizacion.html">← Volver a visualización</a>';
const main=document.createElement('section'); main.className='du-panel';
legacy.before(selector,main);
const pick=selector.querySelector('select');
let selected='', req=0, records=[], visible=[], current=null, busy=false;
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
function searchText(x){return norm([x.unidad,x.id,x.item,x.codigo,x.serie,x.marca,x.caja,x.estado].join(' '));}
function table(rows,controls=false){
  const tbody=rows.map((x,i)=>'<tr><td>'+esc(x.unidad)+'</td><td>'+esc(x.id)+'</td><td>'+esc(x.item)+'</td><td>'+esc(x.codigo||'—')+'</td><td>'+esc(x.serie||'—')+'</td><td>'+esc(x.marca||'—')+'</td><td>'+esc(x.caja||'—')+'</td><td>'+esc(x.estado||'—')+'</td>'+(controls?'<td><button class="du-button '+(mode==='baja'?'danger':'secondary')+'" data-row="'+i+'">'+(mode==='baja'?'Dar de baja':'Editar')+'</button></td>':'')+'</tr>').join('');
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
  current=x;
  const box=main.querySelector('#du-form-host');if(!box)return;
  const field=(name,title,value='',required=false)=>'<label>'+esc(title)+'<input name="'+name+'" value="'+esc(value)+'" '+(required?'required':'')+' maxlength="180"></label>';
  box.innerHTML='<h2>'+esc(mode==='registrar'?'Nueva herramienta':mode==='baja'?'Confirmar baja · '+x.id:'Editar · '+x.id)+'</h2><form id="du-form" class="du-form">'+
      (mode==='baja'?'<p class="du-wide">'+esc(x.item)+' · '+esc(x.codigo||'Sin código')+' · '+esc(selected)+'</p>':
      field('item','Herramienta',x?.item,true)+field('codigo','Código',x?.codigo||'S/C')+field('serie','Serie',x?.serie||'S/S')+field('marca','Marca',x?.marca)+field('caja','Caja / almacén',x?.caja||'SIN ASIGNAR')+
      '<label>Estado<select name="estado"><option value="DISPONIBLE">Disponible</option><option value="INOPERATIVO">Inoperativo</option></select></label>')+
      (mode!=='registrar'?'<label class="du-wide">Motivo<textarea name="motivo" required maxlength="300"></textarea></label>':'')+
      '<div class="du-wide du-actions"><button type="submit" class="du-button '+(mode==='baja'?'danger':'')+'">'+(mode==='baja'?'Confirmar baja':mode==='registrar'?'Registrar herramienta':'Guardar cambios')+'</button>'+(mode!=='registrar'?'<button type="button" id="du-cancel" class="du-button secondary">Cancelar</button>':'')+'</div></form>';
  const form=box.querySelector('form'); if(x&&form.elements.estado)form.elements.estado.value=x.estado;
  box.querySelector('#du-cancel')?.addEventListener('click',()=>{box.innerHTML='';current=null;});
  form.addEventListener('submit',async e=>{
    e.preventDefault(); if(busy)return;
    const unit=selected, snapshot=current, fields=Object.fromEntries(new FormData(form)); if(snapshot){fields.id=snapshot.id;fields.version=snapshot.version;}
    busy=true; pick.disabled=true; form.querySelector('button[type=submit]').disabled=true;
    status('Guardando en '+unit+'…');
    try{const data=await api(mode,unit,fields);await selectUnit(unit);status(data.message||'Guardado correctamente.');}
    catch(err){status(err.name==='AbortError'?'La solicitud demoró demasiado. Consulte antes de repetir.':err.message,true);}
    finally{busy=false;pick.disabled=false;const btn=form.querySelector('button[type=submit]');if(btn)btn.disabled=false;}
  });
  if(mode!=='registrar')box.scrollIntoView({block:'nearest'});
}
async function selectUnit(unit){
  const seq=++req; selected=unit; records=[]; visible=[]; current=null;
  const isLegacy=unit==='CENTINELA';
  legacy.hidden=!isLegacy;main.hidden=isLegacy;
  if(isLegacy)return;
  const content=layout(titles[mode],unit?label(unit):'Seleccione primero la unidad minera.');
  if(!unit)return;
  if(!read&&unit==='ANTAPACCAY'){
    content.innerHTML='<div class="du-status">Antapaccay cuenta con un inventario y kardex propios. La administración de altas, cambios y bajas está pendiente de habilitación segura para no afectar sus entregas. <a href="herramientas-visual.html?unidad=ANTAPACCAY">Consultar inventario de Antapaccay.</a></div>';return;
  }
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