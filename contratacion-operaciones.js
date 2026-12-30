/* =====================================================
   APIs
===================================================== */

const API_CONTRATACION =
  CN.endpoint;

const API_PERSONAL =
  'https://script.google.com/macros/s/AKfycbwvueeUnXA1khv-qj-xxZnPi8jq_MzBygE__2TI3w7GMK3-4ev5pMNQ5KIam8mMMlQb/exec';

const API_GESTION_ANDAMIOS =
  'https://script.google.com/macros/s/AKfycbzCpKxltI72KxV8A4igwkxeIHr9XP7SA81SoZZSxo4OoB5N7VaMLLklU9ym82vCwDQN/exec';


/* =====================================================
   VARIABLES
===================================================== */

let candidatosOperaciones = [];
let todosCandidatos = [];
let agendaEntrevistas = [];
let entrevistasRealizadas = [];
let ingresosOperaciones = new Map();
let historialIngresosDisponible = false;
let historialIngresosCargando = false;
let versionCargaOperaciones = 0;

let candidatoSeleccionado = null;
let agendaSeleccionada = null;

let candidatoEntrevista = null;
let agendaEntrevistaActual = null;

// Borrador por candidato/requerimiento, únicamente dentro de esta pestaña.
const OPS_BORRADOR_PREFIJO = 'dimarzaOpsBorradorF11:v1:';
let opsBorradorModificado = false;
let opsEnvioPendiente = false;
let opsGuardandoEntrevista = false;
let opsGuardadoConfirmado = false;

function opsClaveBorrador(){
  if(!candidatoEntrevista) return '';
  return OPS_BORRADOR_PREFIJO+String(candidatoEntrevista.idCandidato)+':'+String(candidatoEntrevista.idRequerimiento);
}
function opsHuellaAgenda(){
  const a=agendaEntrevistaActual||{};
  return JSON.stringify([a.idAgenda,a.fechaProgramada,a.horaProgramada,a.entrevistador,a.modalidad,a.lugarEnlace]);
}
function opsEstadoBorrador(mensaje, tipo='info'){
  const n=document.getElementById('estadoBorradorOps');
  if(!n)return;
  n.textContent=mensaje;
  n.style.color=tipo==='error'?'#a32920':tipo==='ok'?'#136b4c':'#40556b';
}
function opsCamposBorrador(){
  const form=document.getElementById('formEntrevistaOperaciones');
  if(!form)return [];
  const omitir=new Set(['entrevistaTelefono','entrevistaResidencia','entrevistaPuestoPostula','promedioEntrevista','criterioEntrevista']);
  return [...form.querySelectorAll('input,select,textarea')].flatMap(el=>{
    if(el.type==='file'||el.type==='hidden'||el.readOnly||omitir.has(el.id))return [];
    let key=el.id?'id:'+el.id:'';
    const q=el.closest('.pregunta-entrevista'),u=el.closest('.fila-unidad-entrevista');
    if(!key&&q)key='preg:'+q.dataset.seccion+':'+q.dataset.codigo;
    if(!key&&u)key='unidad:'+u.dataset.unidad+':'+el.className;
    if(!key&&el.type==='checkbox')key='check:'+el.className+':'+el.value;
    return key?[{key,el}]:[];
  });
}
function opsGuardarBorrador(){
  const clave=opsClaveBorrador();
  if(!clave||opsGuardadoConfirmado||(!opsBorradorModificado&&!opsEnvioPendiente))return true;
  try{
    const campos=Object.fromEntries(opsCamposBorrador().map(({key,el})=>[key,el.type==='checkbox'?el.checked:el.value]));
    sessionStorage.setItem(clave,JSON.stringify({version:1,agenda:opsHuellaAgenda(),campos,pendiente:opsEnvioPendiente,fecha:Date.now()}));
    opsEstadoBorrador(opsEnvioPendiente?'Respuestas conservadas. Guardado definitivo por confirmar.':'Borrador guardado en esta pestaña · '+new Date().toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'}),'ok');
    return true;
  }catch(e){
    opsEstadoBorrador('No se pudo conservar el borrador. No cierre ni recargue esta página.','error');
    return false;
  }
}
function opsRestaurarBorrador(){
  opsBorradorModificado=false;opsEnvioPendiente=false;opsGuardadoConfirmado=false;
  opsEstadoBorrador('Las respuestas se conservan automáticamente en esta pestaña.');
  const clave=opsClaveBorrador();
  if(!clave)return;
  let d;
  try{d=JSON.parse(sessionStorage.getItem(clave)||'null');}catch(e){opsEstadoBorrador('No se pudo leer el borrador de esta pestaña.','error');return;}
  if(!d||d.version!==1||!d.campos||typeof d.campos!=='object')return;
  // Una reprogramación conserva respuestas técnicas, pero utiliza los datos nuevos de la cita.
  const agendaIds=new Set(['entrevistaFecha','entrevistaModalidad','entrevistaLugar','entrevistaEntrevistador']);
  for(const {key,el} of opsCamposBorrador()){
    if(d.agenda!==opsHuellaAgenda()&&agendaIds.has(el.id))continue;
    if(!Object.prototype.hasOwnProperty.call(d.campos,key))continue;
    const v=d.campos[key];
    if(el.type==='checkbox'){el.checked=v===true;continue;}
    if(typeof v!=='string')continue;
    if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===v))continue;
    el.value=v;
  }
  actualizarAccidenteEntrevista();
  actualizarDisponibilidadEntrevista();
  actualizarTipoPretension();
  actualizarMotivoRetiro();
  const cargo=document.getElementById('entrevistaPuestoClasifica');
  const vals=['valoracionSeguridad','valoracionExperiencia','valoracionTecnica'].map(k=>Number(document.getElementById(k).value));
  if(vals.every(v=>Number.isInteger(v)&&v>=1&&v<=5)){
    calcularResultadoEntrevista();
    const guardado=d.campos['id:entrevistaPuestoClasifica'];
    if(guardado&&[...cargo.options].some(o=>o.value===guardado))cargo.value=guardado;
  }
  opsBorradorModificado=true;
  opsEnvioPendiente=d.pendiente===true;
  opsEstadoBorrador(opsEnvioPendiente?'Borrador recuperado. Antes de repetir el envío se verificará la entrevista en el servidor.':'Borrador recuperado. Puede continuar la entrevista.','ok');
}
function opsEliminarBorrador(){
  const clave=opsClaveBorrador();
  if(clave){try{sessionStorage.removeItem(clave);}catch(e){console.warn('No se pudo eliminar el borrador confirmado.');}}
  opsBorradorModificado=false;opsEnvioPendiente=false;
}
// Si se cierra esta pestaña, el almacenamiento de sesión deja de estar disponible.
window.addEventListener('beforeunload',e=>{
  let hay=opsBorradorModificado||opsGuardandoEntrevista;
  try{for(let i=0;!hay&&i<sessionStorage.length;i++)hay=String(sessionStorage.key(i)).startsWith(OPS_BORRADOR_PREFIJO);}catch(_){}
  if(hay){e.preventDefault();e.returnValue='';}
});

// Confirmar usando las filas reales, jamás sólo la ausencia en la lista de pendientes.
async function opsConsultarGuardado(payload, idEsperado=''){
  const r=await CN.call('listarEntrevistasOperaciones');
  if(!Array.isArray(r.entrevistas))throw Error('No se pudo verificar la tabla de entrevistas.');
  const coincidencias=r.entrevistas.filter(x=>String(x.idCandidato)===String(payload.idCandidato));
  if(!coincidencias.length)return {estado:'SIN_REGISTRO'};
  const exactas=coincidencias.filter(x=>String(x.idRequerimiento)===String(payload.idRequerimiento));
  if(coincidencias.length!==1||exactas.length!==1||!exactas[0].idEntrevista)return {estado:'INCOMPLETO',motivo:'Existe una entrevista que debe revisar el administrador.'};
  const ficha=exactas[0];
  if((idEsperado&&String(ficha.idEntrevista)!==String(idEsperado))||String(ficha.resultado)!==String(payload.resultado))
    return {estado:'INCOMPLETO',motivo:'La entrevista existente no coincide con el envío. No vuelva a registrarla.',ficha};
  const [a,c]=await Promise.all([
    CN.call('listarAgendaEntrevistas'),
    CN.call('listarCandidatosRequerimiento',{idRequerimiento:payload.idRequerimiento})
  ]);
  if(!Array.isArray(a.agenda)||!Array.isArray(c.candidatos))throw Error('No se pudo verificar la agenda y etapa del candidato.');
  const cita=a.agenda.find(x=>String(x.idCandidato)===String(payload.idCandidato)&&String(x.idRequerimiento)===String(payload.idRequerimiento));
  const candidato=c.candidatos.find(x=>String(x.idCandidato)===String(payload.idCandidato)&&String(x.idRequerimiento)===String(payload.idRequerimiento));
  const derivado=candidato&&candidato.areaActual&&String(candidato.areaActual).toUpperCase()!=='OPERACIONES';
  const etapaOk=payload.resultado==='NO APTO'?candidato&&String(candidato.estadoGeneral).toUpperCase()==='NO APTO':derivado;
  if(!cita||String(cita.estadoCita).toUpperCase()!=='REALIZADA'||!etapaOk)
    return {estado:'INCOMPLETO',motivo:'La ficha existe pero falta actualizar la agenda o el proceso. Avise al administrador; no repita la entrevista.',ficha};
  return {estado:'CONFIRMADO',ficha};
}

async function opsConfirmarGuardado(payload,idEsperado){
  let ultima;
  for(let i=0;i<3;i++){
    try{ultima=await opsConsultarGuardado(payload,idEsperado);if(ultima.estado==='CONFIRMADO')return ultima;}
    catch(e){ultima={estado:'NO_VERIFICADO',motivo:e.message};}
    if(i<2)await new Promise(r=>setTimeout(r,750*(i+1)));
  }
  return ultima;
}

let solicitudesReasigOps = new Map();
let entrevistadoresOperaciones = [];
let vistaEntrevistasActual = 'PENDIENTES';
let filtroEntrevistadorSeleccionado = '';


/* =====================================================
   INICIO
===================================================== */

document.addEventListener(
  'DOMContentLoaded',
  async () => {

    prepararTabs();

    crearModalAgenda();
    crearModalEntrevista();

    // La agenda no depende de que termine la carga del selector de entrevistadores.
    await Promise.all([cargarOperaciones(), cargarEntrevistadores()]);

  }
);


/* =====================================================
   TABS
===================================================== */

function prepararTabs() {

  const botones =
    document.querySelectorAll(
      '.tab-operaciones'
    );

  botones.forEach(boton => {

    boton.addEventListener(
      'click',
      () => {

        botones.forEach(
          b => b.classList.remove('activo')
        );

        document
          .querySelectorAll('.contenido-tab')
          .forEach(
            c => c.classList.remove('activo')
          );

        boton.classList.add('activo');

        const tab =
          boton.dataset.tab;

        if (tab === 'agenda') {

          document
            .getElementById('tabAgenda')
            .classList.add('activo');

        }

        if (tab === 'entrevistas') {

          document
            .getElementById('tabEntrevistas')
            .classList.add('activo');

        }

      }
    );

  });

}


/* =====================================================
   ENTREVISTADORES
   RESIDENTE + SUPERVISOR ANDAMIERO
===================================================== */

async function cargarEntrevistadores() {

  try {

    const resultado = await CN.call('listarResponsables',{proceso:'OPERACIONES'});
    entrevistadoresOperaciones=[...new Set(resultado.responsables||[])].sort((a,b)=>a.localeCompare(b,'es'));
    actualizarSelectEntrevistadores();

  } catch (error) {

    console.error(
      'Error cargando entrevistadores:',
      error
    );

  }

}


/* =====================================================
   ACTUALIZAR SELECTS ENTREVISTADORES
===================================================== */

function actualizarSelectEntrevistadores() {

  [
    'entrevistadorAgenda',
    'entrevistaEntrevistador'
  ].forEach(id => {

    const select =
      document.getElementById(id);

    if (!select)
      return;


    const valorAnterior =
      select.value;


    select.innerHTML =
      `
        <option value="">
          Seleccione...
        </option>
      `
      +
      entrevistadoresOperaciones
        .map(nombre => `
          <option value="${escaparHTML(nombre)}">
            ${escaparHTML(nombre)}
          </option>
        `)
        .join('');


    if (valorAnterior) {

      asegurarOpcionSelect(
        select,
        valorAnterior
      );

      select.value =
        valorAnterior;

    }

  });
  // La tabla puede haberse mostrado antes de recibir a los entrevistadores.
  const filtro = document.getElementById('filtroEntrevistador');
  if (filtro) {
    const valor = filtroEntrevistadorSeleccionado;
    filtro.innerHTML = '<option value="">Todos los entrevistadores</option>' +
      entrevistadoresOperaciones.map(nombre =>
        '<option value="' + escaparHTML(nombre) + '">' + escaparHTML(nombre) + '</option>'
      ).join('');
    asegurarOpcionSelect(filtro, valor);
    filtro.value = valor;
    filtrarEntrevistas();
  }

}


/* =====================================================
   ASEGURAR OPCIÓN
===================================================== */

function asegurarOpcionSelect(
  select,
  valor
) {

  if (!select || !valor)
    return;


  const existe =
    Array
      .from(select.options)
      .some(
        op =>
          String(op.value) ===
          String(valor)
      );


  if (!existe) {

    const opcion =
      document.createElement(
        'option'
      );

    opcion.value =
      valor;

    opcion.textContent =
      valor;

    select.appendChild(
      opcion
    );

  }

}


/* =====================================================
   CARGA GENERAL
===================================================== */

// Mostrar ambas pestañas durante la consulta; nunca presentar ceros
// como si se hubiera confirmado que no hay candidatos.
function mostrarCargaOperaciones(mensaje, error = false) {
  for (const id of ['contenidoAgenda', 'contenidoEntrevistas']) {
    const contenedor = document.getElementById(id);
    contenedor.setAttribute('aria-busy', String(!error));
    contenedor.innerHTML = error
      ? '<div class="mensaje-error" role="alert">' + escaparHTML(mensaje) +
        ' <button type="button" class="btn-actualizar-agenda" onclick="cargarOperaciones()">↻ Reintentar</button></div>'
      : '<div class="estado-carga" role="status">' + escaparHTML(mensaje) + '</div>';
  }
}

async function cargarHistorialIngresosOps(idsAndamios, version) {
  try {
    const datosSeguimiento = await CN.call('listarSeguimientoPersonas');
    if (version !== versionCargaOperaciones) return;
    if (!Array.isArray(datosSeguimiento.personas)) throw Error('Historial de derivaciones incompleto.');
    const fechas = new Map();
    for (const persona of datosSeguimiento.personas) {
      if (!idsAndamios.has(String(persona.idCandidato))) continue;
      const fecha = fechaIngresoOperacionesHistorial(persona.historial);
      if (fecha) fechas.set(String(persona.idCandidato), fecha);
    }
    ingresosOperaciones = fechas;
    historialIngresosDisponible = true;
  } catch (error) {
    if (version !== versionCargaOperaciones) return;
    historialIngresosDisponible = false;
    console.warn('Historial de ingresos a Operaciones no disponible:', error);
  } finally {
    if (version === versionCargaOperaciones) {
      historialIngresosCargando = false;
      // Son sólo fechas complementarias: no cambiar estados ni datos de la cita.
      renderizarAgenda();
      renderizarEntrevistas();
    }
  }
}

async function cargarOperaciones() {
  const version = ++versionCargaOperaciones;
  historialIngresosDisponible = false;
  historialIngresosCargando = false;
  ingresosOperaciones = new Map();
  mostrarCargaOperaciones('Cargando candidatos y agenda de entrevistas...');

  try {
    // listarCandidatos ya incluye área actual, unidad, contrato y fecha objetivo.
    // vistaLigera evita recorrer las carpetas de Drive en el backend Fase 12.
    // No repetir listarPendientesArea: ese endpoint vuelve a leer todos los candidatos.
    const [datosCandidatos, datosAgenda, datosEntrevistas] = await Promise.all([
      CN.call('listarCandidatos', {vistaLigera: true}),
      CN.call('listarAgendaEntrevistas'),
      CN.call('listarEntrevistasOperaciones')
    ]);
    if (version !== versionCargaOperaciones) return false;
    if (!Array.isArray(datosCandidatos.candidatos) ||
        !Array.isArray(datosAgenda.agenda) ||
        !Array.isArray(datosEntrevistas.entrevistas)) {
      throw Error('El servidor devolvió datos incompletos de candidatos o entrevistas.');
    }

    todosCandidatos = datosCandidatos.candidatos.filter(c =>
      DimarzaSoldadura.especialidadCargo(c.cargo) === 'ANDAMIOS'
    );
    // Misma condición que listarPendientesArea_(OPERACIONES).
    candidatosOperaciones = todosCandidatos.filter(c =>
      String(c.areaActual).toUpperCase() === 'OPERACIONES'
    );
    const idsAndamios = new Set(todosCandidatos.map(c => String(c.idCandidato)));
    agendaEntrevistas = datosAgenda.agenda.filter(c => idsAndamios.has(String(c.idCandidato)));
    entrevistasRealizadas = datosEntrevistas.entrevistas.filter(c => idsAndamios.has(String(c.idCandidato)));

    historialIngresosCargando = candidatosOperaciones.length > 0 || agendaEntrevistas.length > 0;
    // No hay fechas históricas que consultar cuando no existen filas visibles.
    historialIngresosDisponible = !historialIngresosCargando;
    renderizarAgenda();
    renderizarEntrevistas();
    void CN.call('listarSolicitudesReasignacion').then(r=>{if(version!==versionCargaOperaciones)return;solicitudesReasigOps=new Map((r.solicitudes||[]).filter(x=>['PENDIENTE','PROCESANDO','REVISAR'].includes(x.estado)).map(x=>[String(x.idCandidato),x]));renderizarAgenda();}).catch(e=>console.warn('Solicitudes de reasignación:',e.message));
    for (const id of ['contenidoAgenda', 'contenidoEntrevistas']) {
      document.getElementById(id).setAttribute('aria-busy', 'false');
    }
    if (historialIngresosCargando) void cargarHistorialIngresosOps(idsAndamios, version)
      .catch(error => console.error('Error actualizando fechas de ingreso:', error));
    return true;
  } catch (error) {
    if (version !== versionCargaOperaciones) return false;
    candidatosOperaciones = [];
    todosCandidatos = [];
    agendaEntrevistas = [];
    entrevistasRealizadas = [];
    historialIngresosCargando = false;
    historialIngresosDisponible = false;
    ingresosOperaciones = new Map();
    mostrarCargaOperaciones('No se pudo cargar Operaciones: ' + error.message, true);
    console.error('Error cargando Operaciones:', error);
    return false;
  }
}

/* =====================================================
   AGENDA
===================================================== */

// La agenda usa las mismas fechas reales de derivación que Entrevistas.
const ordenAgendaOps = { clave: 'ingreso', direccion: 'desc' };

function fechaOrdenAgendaOps(registro, clave) {
  const { candidato, agenda } = registro;
  if (clave === 'ingreso') return convertirRegistroEntrevistaOrden(obtenerIngresoOperaciones(candidato));
  if (clave === 'objetivo') return convertirRegistroEntrevistaOrden(candidato.fechaObjetivo);
  if (clave === 'entrevista') {
    const fecha = agenda?.fechaProgramada;
    return convertirRegistroEntrevistaOrden(fecha ? String(fecha) + (agenda.horaProgramada ? ' ' + agenda.horaProgramada : '') : '');
  }
  return -Infinity;
}

function compararAgendaOps(a, b) {
  const va = fechaOrdenAgendaOps(a, ordenAgendaOps.clave);
  const vb = fechaOrdenAgendaOps(b, ordenAgendaOps.clave);
  const validoA = Number.isFinite(va), validoB = Number.isFinite(vb);
  if (!validoA || !validoB) return validoA ? -1 : validoB ? 1 : 0;
  return ordenAgendaOps.direccion === 'asc' ? va - vb : vb - va;
}

function cambiarOrdenAgendaOps(clave) {
  if (!['ingreso', 'objetivo', 'entrevista'].includes(clave)) return;
  ordenAgendaOps.direccion = ordenAgendaOps.clave === clave && ordenAgendaOps.direccion === 'desc' ? 'asc' : 'desc';
  ordenAgendaOps.clave = clave;
  renderizarAgenda();
  document.querySelector('#contenidoAgenda button[data-orden-agenda="' + clave + '"]')?.focus();
}

function encabezadoFechaAgendaOps(clave, etiqueta) {
  const activa = ordenAgendaOps.clave === clave;
  const aria = activa ? (ordenAgendaOps.direccion === 'asc' ? 'ascending' : 'descending') : 'none';
  const flecha = activa ? (ordenAgendaOps.direccion === 'asc' ? '↑' : '↓') : '↕';
  return `<th aria-sort="${aria}"><button type="button" class="orden-fecha-agenda-ops" data-orden-agenda="${clave}" onclick="cambiarOrdenAgendaOps('${clave}')" title="Ordenar por ${etiqueta}">${etiqueta} <span aria-hidden="true">${flecha}</span></button></th>`;
}

function renderizarAgenda() {

  const contenedor =
    document.getElementById(
      'contenidoAgenda'
    );


  const candidatos =
    candidatosOperaciones.map(
      candidato => {

        const agenda =
          agendaEntrevistas.find(
            a =>
              String(a.idCandidato) ===
              String(candidato.idCandidato)
          ) || null;

        return {
          candidato,
          agenda
        };

      }
    ).sort(compararAgendaOps);


  const pendientes =
    candidatos.filter(
      x => !x.agenda
    ).length;


  const programadas =
    candidatos.filter(
      x =>
        [
          'PROGRAMADA',
          'REPROGRAMADA'
        ].includes(
          String(
            x.agenda?.estadoCita || ''
          ).toUpperCase()
        )
    ).length;


  const reprogramadas =
    candidatos.filter(
      x =>
        String(
          x.agenda?.estadoCita || ''
        ).toUpperCase()
        === 'REPROGRAMADA'
    ).length;


  contenedor.innerHTML =
    `

      <div class="kpis-operaciones">

        <div class="kpi-operaciones">
          <span>Pendientes de programar</span>
          <strong>${pendientes}</strong>
        </div>

        <div class="kpi-operaciones">
          <span>Entrevistas programadas</span>
          <strong>${programadas}</strong>
        </div>

        <div class="kpi-operaciones">
          <span>Reprogramadas</span>
          <strong>${reprogramadas}</strong>
        </div>

        <div class="kpi-operaciones">
          <span>Total en Operaciones</span>
          <strong>${candidatos.length}</strong>
        </div>

      </div>


      <div class="bloque-operaciones">

        <div class="titulo-bloque-operaciones">

          <div>

            <h2>
              Agenda de entrevistas
            </h2>

            <p>
              Candidatos derivados por Legal para entrevista técnica.
            </p>
            ${historialIngresosCargando ? '<p role="status">Cargando fechas de ingreso históricas…</p>' : !historialIngresosDisponible ? '<p>Historial de derivaciones no disponible.</p>' : ''}

          </div>


          <button
            type="button"
            class="btn-actualizar-agenda"
            onclick="cargarOperaciones()"
          >
            ↻ Actualizar
          </button>

        </div>


        <div class="tabla-responsive">

          <table class="tabla-operaciones">

            <thead>

              <tr>
                <th>Candidato</th>
                <th>DNI</th>
                <th>Cargo</th>
                <th>Unidad</th>
                <th>Tipo contrato</th>
                ${encabezadoFechaAgendaOps('ingreso', 'Ingreso a Operaciones')}
                ${encabezadoFechaAgendaOps('objetivo', 'Fecha objetivo')}
                ${encabezadoFechaAgendaOps('entrevista', 'Entrevista')}
                <th>Modalidad</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>

            </thead>

            <tbody>

              ${
                candidatos.length
                  ?
                    candidatos
                      .map(
                        x =>
                          crearFilaAgenda(
                            x.candidato,
                            x.agenda
                          )
                      )
                      .join('')
                  :
                    `
                      <tr>
                        <td
                          colspan="11"
                          class="sin-registros"
                        >
                          No hay candidatos pendientes en Operaciones.
                        </td>
                      </tr>
                    `
              }

            </tbody>

          </table>

        </div>

      </div>

    `;

}


/* =====================================================
   FILA AGENDA
===================================================== */

function crearFilaAgenda(
  candidato,
  agenda
) {

  const tieneAgenda =
    !!agenda;
  const ingreso = obtenerIngresoOperaciones(candidato);


  const fechaHora =
    tieneAgenda
      ?
        `
          <strong>
            ${escaparHTML(
              agenda.fechaProgramada || '-'
            )}
          </strong>

          <div class="dato-secundario">
            ${escaparHTML(
              agenda.horaProgramada || ''
            )}
          </div>
        `
      :
        `
          <span class="texto-pendiente">
            Sin programar
          </span>
        `;


  const estado =
    tieneAgenda
      ?
        String(
          agenda.estadoCita ||
          'PROGRAMADA'
        ).toUpperCase()
      :
        'PENDIENTE DE PROGRAMAR';


  const claseEstado =
    obtenerClaseEstadoAgenda(
      estado
    );


  return `
    <tr>

      <td>

        <strong>
          ${escaparHTML(
            candidato.nombres
          )}
        </strong>

        <div class="dato-secundario">
          ${escaparHTML(
            candidato.idCandidato
          )}
        </div>

      </td>

      <td>
        ${escaparHTML(candidato.dni)}
      </td>

      <td>
        ${escaparHTML(candidato.cargo)}
      </td>

      <td>
        ${escaparHTML(
          candidato.unidad || '-'
        )}
      </td>

      <td>
        ${escaparHTML(
          candidato.tipoContrato || '-'
        )}
      </td>

      <td class="col-ingreso-agenda-ops" title="${escaparHTML(ingreso || 'No hay fecha de derivación registrada')}">
        ${escaparHTML(fechaIngresoVisibleOps(ingreso))}
      </td>

      <td>
        ${escaparHTML(
          candidato.fechaObjetivo || '-'
        )}
      </td>

      <td>
        ${fechaHora}
      </td>

      <td>
        ${
          tieneAgenda
            ? escaparHTML(
                agenda.modalidad || '-'
              )
            : '-'
        }
      </td>

      <td>

        <span
          class="estado-agenda ${claseEstado}"
        >
          ${escaparHTML(estado)}
        </span>

      </td>

      <td>

        <button
          type="button"
          class="btn-agenda ${
            tieneAgenda
              ? 'secundario'
              : ''
          }"
          onclick="abrirAgenda('${escaparJS(
            candidato.idCandidato
          )}')"
        >
          ${
            tieneAgenda
              ? 'Reprogramar'
              : 'Programar'
          }
        </button>
        ${['EN PROCESO','OBSERVADO'].includes(String(candidato.estadoGeneral || '').trim().toUpperCase()) && !entrevistasRealizadas.some(e => String(e.idCandidato) === String(candidato.idCandidato)) && (!agenda || ['PROGRAMADA','REPROGRAMADA','NO REALIZADA'].includes(estado)) ? (solicitudesReasigOps.has(String(candidato.idCandidato)) ? `<span style="display:block;margin-top:6px;color:#996400;font-weight:600;font-size:11px">${solicitudesReasigOps.get(String(candidato.idCandidato)).estado==='PENDIENTE'?'Pendiente de aprobación':'Solicitud en revisión'}</span>` : `<button type="button" class="btn-agenda secundario"
          style="display:block;margin-top:6px"
          data-candidato-reasignar="${escaparHTML(candidato.idCandidato)}"
          onclick="abrirReasignacionOps(this.dataset.candidatoReasignar)">
          Solicitar reasignación
        </button>`) : ''}

      </td>

    </tr>
  `;

}


/* =====================================================
   ABRIR AGENDA
===================================================== */

function abrirAgenda(
  idCandidato
) {

  candidatoSeleccionado =
    candidatosOperaciones.find(
      c =>
        String(c.idCandidato) ===
        String(idCandidato)
    );


  if (!candidatoSeleccionado) {

    alert(
      'No se encontró el candidato.'
    );

    return;

  }


  agendaSeleccionada =
    agendaEntrevistas.find(
      a =>
        String(a.idCandidato) ===
        String(idCandidato)
    ) || null;


  document.getElementById(
    'agendaCandidato'
  ).textContent =
    candidatoSeleccionado.nombres;


  document.getElementById(
    'agendaDni'
  ).textContent =
    candidatoSeleccionado.dni;


  document.getElementById(
    'agendaCargo'
  ).textContent =
    candidatoSeleccionado.cargo;


  document.getElementById(
    'agendaUnidad'
  ).textContent =
    candidatoSeleccionado.unidad || '-';


  document.getElementById(
    'fechaProgramada'
  ).value =
    convertirFechaInput(
      agendaSeleccionada
        ?.fechaProgramada
    );


  document.getElementById(
    'horaProgramada'
  ).value =
    agendaSeleccionada
      ?.horaProgramada || '';


  document.getElementById(
    'modalidadAgenda'
  ).value =
    agendaSeleccionada
      ?.modalidad || '';


  document.getElementById(
    'lugarAgenda'
  ).value =
    agendaSeleccionada
      ?.lugarEnlace || '';


  const selectEntrevistador =
    document.getElementById(
      'entrevistadorAgenda'
    );


  const entrevistadorActual =
    agendaSeleccionada
      ?.entrevistador || '';


  asegurarOpcionSelect(
    selectEntrevistador,
    entrevistadorActual
  );


  selectEntrevistador.value =
    entrevistadorActual;


  document.getElementById(
    'observacionAgenda'
  ).value =
    agendaSeleccionada
      ?.observacion || '';


  cambiarTextoLugar();


  document.getElementById(
    'tituloModalAgenda'
  ).textContent =
    agendaSeleccionada
      ? 'Reprogramar entrevista'
      : 'Programar entrevista';


  document.getElementById(
    'btnGuardarAgenda'
  ).textContent =
    agendaSeleccionada
      ? 'Guardar reprogramación'
      : 'Programar entrevista';


  document
    .getElementById('modalAgenda')
    .classList.add('visible');

}


/* =====================================================
   MODAL AGENDA
===================================================== */

function crearModalAgenda() {

  const modal =
    document.createElement('div');


  modal.id =
    'modalAgenda';

  modal.className =
    'modal-agenda';


  modal.innerHTML =
    `

      <div class="modal-agenda-contenido">

        <div class="modal-agenda-header">

          <div>

            <h2 id="tituloModalAgenda">
              Programar entrevista
            </h2>

            <p>
              Programación de entrevista técnica
            </p>

          </div>

          <button
            type="button"
            class="cerrar-modal-agenda"
            onclick="cerrarAgenda()"
          >
            ×
          </button>

        </div>


        <div class="resumen-candidato-agenda">

          <div>
            <span>Candidato</span>
            <strong id="agendaCandidato"></strong>
          </div>

          <div>
            <span>DNI</span>
            <strong id="agendaDni"></strong>
          </div>

          <div>
            <span>Cargo</span>
            <strong id="agendaCargo"></strong>
          </div>

          <div>
            <span>Unidad</span>
            <strong id="agendaUnidad"></strong>
          </div>

        </div>


        <form
          id="formAgenda"
          onsubmit="guardarAgenda(event)"
        >

          <div class="grid-agenda">

            <div class="campo-agenda">

              <label>
                Fecha de entrevista *
              </label>

              <input
                type="date"
                id="fechaProgramada"
                required
              >

            </div>


            <div class="campo-agenda">

              <label>
                Hora *
              </label>

              <input
                type="time"
                id="horaProgramada"
                required
              >

            </div>


            <div class="campo-agenda">

              <label>
                Modalidad *
              </label>

              <select
                id="modalidadAgenda"
                required
                onchange="cambiarTextoLugar()"
              >

                <option value="">
                  Seleccione
                </option>

                <option value="PRESENCIAL">
                  Presencial
                </option>

                <option value="VIRTUAL">
                  Virtual
                </option>

              </select>

            </div>


            <div class="campo-agenda">

              <label id="labelLugarAgenda">
                Lugar / enlace *
              </label>

              <input
                type="text"
                id="lugarAgenda"
                required
              >

            </div>


            <div class="campo-agenda ancho-completo">

              <label>
                Entrevistador *
              </label>

              <select
                id="entrevistadorAgenda"
                required
              >

                <option value="">
                  Seleccione...
                </option>

              </select>

            </div>


            <div class="campo-agenda ancho-completo">

              <label>
                Observación
              </label>

              <textarea
                id="observacionAgenda"
                rows="2"
              ></textarea>

            </div>

          </div>


          <div class="acciones-modal-agenda">

            <button
              type="button"
              class="btn-cancelar-agenda"
              onclick="cerrarAgenda()"
            >
              Cancelar
            </button>


            <button
              type="submit"
              class="btn-guardar-agenda"
              id="btnGuardarAgenda"
            >
              Programar entrevista
            </button>

          </div>

        </form>

      </div>

    `;


  document.body.appendChild(
    modal
  );

}


/* =====================================================
   GUARDAR AGENDA
===================================================== */

async function guardarAgenda(
  event
) {

  event.preventDefault();


  if (!candidatoSeleccionado)
    return;


  const boton =
    document.getElementById(
      'btnGuardarAgenda'
    );

  const textoOriginal =
    boton.textContent;


  boton.disabled =
    true;

  boton.textContent =
    'Guardando...';


  try {

    const payload = {

      accion:
        'guardarAgendaEntrevista',

      idCandidato:
        candidatoSeleccionado
          .idCandidato,

      idRequerimiento:
        candidatoSeleccionado
          .idRequerimiento,

      fechaProgramada:
        document.getElementById(
          'fechaProgramada'
        ).value,

      horaProgramada:
        document.getElementById(
          'horaProgramada'
        ).value,

      modalidad:
        document.getElementById(
          'modalidadAgenda'
        ).value,

      lugarEnlace:
        document.getElementById(
          'lugarAgenda'
        ).value.trim(),

      entrevistador:
        document.getElementById(
          'entrevistadorAgenda'
        ).value,

      observacion:
        document.getElementById(
          'observacionAgenda'
        ).value.trim()

    };


    const respuesta =
      await CN.fetch(
        API_CONTRATACION,
        {
          method: 'POST',
          headers: {
            'Content-Type':
              'text/plain;charset=utf-8'
          },
          body:
            JSON.stringify(payload)
        }
      );


    const resultado =
      await respuesta.json();


    if (!resultado.ok) {

      throw new Error(
        resultado.mensaje ||
        'No se pudo guardar la entrevista'
      );

    }


    alert(
      resultado.mensaje
    );


    cerrarAgenda();

   window.location.reload();

  } catch (error) {

    alert(
      error.message
    );

  } finally {

    boton.disabled =
      false;

    boton.textContent =
      textoOriginal;

  }

}


/* =====================================================
   CERRAR AGENDA
===================================================== */

function cerrarAgenda() {

  document
    .getElementById('modalAgenda')
    .classList.remove('visible');

  candidatoSeleccionado =
    null;

  agendaSeleccionada =
    null;

}


/* =====================================================
   MODALIDAD AGENDA
===================================================== */

function cambiarTextoLugar() {

  const modalidad =
    document.getElementById(
      'modalidadAgenda'
    )?.value;


  const label =
    document.getElementById(
      'labelLugarAgenda'
    );


  const input =
    document.getElementById(
      'lugarAgenda'
    );


  if (modalidad === 'VIRTUAL') {

    label.textContent =
      'Enlace de entrevista *';

    input.placeholder =
      'https://...';

  } else {

    label.textContent =
      'Lugar de entrevista *';

    input.placeholder =
      'Ej. Oficina Arequipa';

  }

}


/* =====================================================
   TAB ENTREVISTAS
===================================================== */

function fechaIngresoOperacionesHistorial(historial) {
  const etapas = Array.isArray(historial) ? historial : [];
  const normal = valor => String(valor || '').trim().toUpperCase();
  // El inicio de ENTREVISTA TECNICA se registra al derivar desde LEGAL.
  // Se toma el último ingreso si el candidato pasó más de una vez por el área.
  for (let i = etapas.length - 1; i >= 0; i--) {
    const e = etapas[i];
    if (normal(e.area) === 'OPERACIONES' && normal(e.etapa) === 'ENTREVISTA TECNICA') {
      if (Number.isFinite(convertirRegistroEntrevistaOrden(e.fechaInicio))) return e.fechaInicio;
      const legal = etapas[i-1];
      if (legal && normal(legal.area) === 'LEGAL' && normal(legal.estado) === 'CONFORME' &&
          Number.isFinite(convertirRegistroEntrevistaOrden(legal.fechaCierre))) return legal.fechaCierre;
      return '';
    }
  }
  return '';
}

function obtenerIngresoOperaciones(candidato) {
  const fecha = ingresosOperaciones.get(String(candidato.idCandidato));
  if (fecha) return fecha;
  // Solo la etapa actual de entrevista técnica permite recuperar el mismo instante
  // desde CANDIDATOS. Nunca usar fecha de registro ATH ni fecha programada.
  if (String(candidato.areaActual || '').trim().toUpperCase() === 'OPERACIONES' &&
      String(candidato.etapaActual || '').trim().toUpperCase() === 'ENTREVISTA TECNICA' &&
      Number.isFinite(convertirRegistroEntrevistaOrden(candidato.fechaInicioEtapa))) return candidato.fechaInicioEtapa;
  return '';
}

function fechaIngresoVisibleOps(valor) {
  const orden = convertirRegistroEntrevistaOrden(valor);
  return Number.isFinite(orden)
    ? new Intl.DateTimeFormat('es-PE', {timeZone:'America/Lima',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(orden))
    : '—';
}

function claveFechaOrdenOps(valor) {
  const orden = convertirRegistroEntrevistaOrden(valor);
  return Number.isFinite(orden) ? String(orden) : '';
}

function renderizarEntrevistas() {

  const contenedor =
    document.getElementById(
      'contenidoEntrevistas'
    );


  const registros =
    agendaEntrevistas
      .map(agenda => {

        const candidato =
          todosCandidatos.find(
            c =>
              String(c.idCandidato) ===
              String(agenda.idCandidato)
          );


        if (!candidato)
          return null;


        const entrevista =
          entrevistasRealizadas.find(
            e =>
              String(e.idCandidato) ===
              String(candidato.idCandidato)
          ) || null;


        return {

          candidato,
          agenda,
          entrevista

        };

      })
      .filter(Boolean)
      .concat(
        // Mostrar también a quienes aún no tienen una entrevista programada.
        candidatosOperaciones
          .filter(candidato =>
            !agendaEntrevistas.some(agenda =>
              String(agenda.idCandidato) === String(candidato.idCandidato)
            )
          )
          .map(candidato => ({
            candidato,
            agenda: null,
            entrevista: entrevistasRealizadas.find(entrevista =>
              String(entrevista.idCandidato) === String(candidato.idCandidato)
            ) || null
          }))
      )
      .sort((a, b) => {

        const estadoA =
          String(
            a.agenda?.estadoCita || ''
          ).toUpperCase();

        const estadoB =
          String(
            b.agenda?.estadoCita || ''
          ).toUpperCase();


        const realizadaA =
          (a.entrevista || estadoA === 'REALIZADA')
            ? 1
            : 0;

        const realizadaB =
          (b.entrevista || estadoB === 'REALIZADA')
            ? 1
            : 0;


        /*
         * Primero entrevistas pendientes.
         * Después entrevistas realizadas.
         */

        if (
          realizadaA !== realizadaB
        ) {

          return (
            realizadaA -
            realizadaB
          );

        }


        // Entrevistas realizadas: registro más reciente primero (incluye segundos).
        // Sin registro válido: al final, sin sustituirlo por la fecha programada.
        if (realizadaA && realizadaB) {
          const registroA = convertirRegistroEntrevistaOrden(a.entrevista?.fechaRegistro);
          const registroB = convertirRegistroEntrevistaOrden(b.entrevista?.fechaRegistro);
          return registroA === registroB ? 0 : registroB - registroA;
        }

        /*
         * Pendientes y observadas: conservar el orden por fecha programada.
         */

        const fechaA =
          convertirFechaOrden(
            a.agenda?.fechaProgramada,
            a.agenda?.horaProgramada
          );

        const fechaB =
          convertirFechaOrden(
            b.agenda?.fechaProgramada,
            b.agenda?.horaProgramada
          );


        return (
          fechaA -
          fechaB
        );

      });


  contenedor.innerHTML =
    `

      <div class="bloque-operaciones">

<div class="titulo-bloque-operaciones">

  <div>

    <h2>
      Entrevistas
    </h2>

    <p>
      Postulantes pendientes y entrevistas técnicas completadas.
    </p>

  </div>

  <div class="filtros-entrevistas">

    <label for="filtroEntrevistador">
      Entrevistador
    </label>

    <select
      id="filtroEntrevistador"
      onchange="filtrarEntrevistas()"
    >

      <option value="">
        Todos los entrevistadores
      </option>

      ${
        entrevistadoresOperaciones
          .map(nombre => `
            <option value="${escaparHTML(nombre)}">
              ${escaparHTML(nombre)}
            </option>
          `)
          .join('')
      }

    </select>

  </div>

</div>


        <div class="subtabs-entrevistas" role="group" aria-label="Separar entrevistas pendientes de realizadas">
          <button type="button" class="subtab-entrevista activa" id="subtabPendientes" aria-pressed="true" onclick="cambiarVistaEntrevistas('PENDIENTES')">
            Por entrevistar <span id="totalEntrevistasPendientes" class="contador-entrevistas">0</span>
          </button>
          <button type="button" class="subtab-entrevista" id="subtabRealizadas" aria-pressed="false" onclick="cambiarVistaEntrevistas('REALIZADAS')">
            Entrevistados <span id="totalEntrevistasRealizadas" class="contador-entrevistas">0</span>
          </button>
        </div>
        <p id="descripcionVistaEntrevistas" class="descripcion-vista-entrevistas" aria-live="polite"></p>
        <div class="tabla-responsive">

          <table class="tabla-operaciones">

            <thead>

              <tr>
                <th>Candidato</th>
                <th>DNI</th>
                <th>Cargo</th>
                <th>Unidad</th>
                <th>Ingreso a Operaciones</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Entrevistador</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>

            </thead>


            <tbody>

              ${
                registros.length
                  ?
                    registros
                      .map(x => {

                        const realizada =
                          !!x.entrevista ||
                          String(x.agenda?.estadoCita || '').toUpperCase() === 'REALIZADA';


                        const ingreso = obtenerIngresoOperaciones(x.candidato);
                        const programada = x.agenda?.fechaProgramada
                          ? String(x.agenda.fechaProgramada) + (x.agenda.horaProgramada ? ' ' + x.agenda.horaProgramada : '') : '';
                        const resultadoEntrevista =
                          String(x.entrevista?.resultado || '').trim().toUpperCase();

                        const claseResultadoEntrevista =
                          resultadoEntrevista === 'APTO'
                            ? 'estado-entrevista-apto'
                            : resultadoEntrevista === 'NO APTO'
                              ? 'estado-entrevista-no-apto'
                              : 'estado-realizada';

                        const estadoMostrado =
                          realizada
                            ? (['APTO', 'NO APTO'].includes(resultadoEntrevista)
                                ? resultadoEntrevista
                                : 'SIN RESULTADO')
                            : (x.agenda?.estadoCita || 'SIN PROGRAMAR');

                        return `

                              <tr
                                class="${
                                  realizada
                                    ? 'fila-entrevista-realizada'
                                    : ''
                                }"
                                data-entrevistador="${escaparHTML(
                                  x.agenda?.entrevistador || ''
                                )}"
                                data-estado-entrevista="${realizada ? 'REALIZADA' : 'PENDIENTE'}"
                                data-orden-ingreso="${claveFechaOrdenOps(ingreso)}"
                                data-orden-programada="${claveFechaOrdenOps(programada)}"
                                data-orden-registro="${claveFechaOrdenOps(x.entrevista?.fechaRegistro)}"
                              >

                            <td>

                              <strong>
                                ${escaparHTML(
                                  x.candidato.nombres
                                )}
                              </strong>

                              <div class="dato-secundario">
                                ${escaparHTML(
                                  x.candidato.idCandidato
                                )}
                              </div>

                            </td>

                            <td>
                              ${escaparHTML(
                                x.candidato.dni
                              )}
                            </td>

                            <td>
                              ${escaparHTML(
                                x.candidato.cargo
                              )}
                            </td>

                            <td>
                              ${escaparHTML(
                                x.candidato.unidad || '-'
                              )}
                            </td>

                            <td class="col-ingreso-ops" title="${escaparHTML(ingreso || 'No hay fecha de derivación registrada')}">
                              ${escaparHTML(fechaIngresoVisibleOps(ingreso))}
                            </td>

                            <td>
                              ${escaparHTML(
                                x.agenda?.fechaProgramada || '-'
                              )}
                            </td>

                            <td>
                              ${escaparHTML(
                                x.agenda?.horaProgramada || '-'
                              )}
                            </td>

                            <td>
                              ${escaparHTML(
                                x.agenda?.entrevistador || '-'
                              )}
                            </td>

                            <td>

                              <span
                                class="estado-agenda ${
                                  realizada
                                    ? claseResultadoEntrevista
                                    : obtenerClaseEstadoAgenda(
                                        x.agenda?.estadoCita || 'PENDIENTE DE PROGRAMAR'
                                      )
                                }"
                              >
                                ${escaparHTML(
                                  estadoMostrado
                                )}
                              </span>

                            </td>

                            <td>

                              ${
                                realizada
                                  ?
                                    (
                                      x.entrevista?.urlPdf
                                        ?
                                          `
                                            <a
                                              href="${escaparHTML(
                                                x.entrevista.urlPdf
                                              )}"
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              class="btn-ver-pdf"
                                            >
                                              Ver PDF
                                            </a>
                                          `
                                        :
                                          `
                                            <span class="dato-secundario">
                                              PDF no disponible
                                            </span>
                                          `
                                    )
                                  :
                                    `
                                      <button
                                        type="button"
                                        class="btn-iniciar-entrevista"
                                        onclick="${x.agenda ? 'iniciarEntrevista' : 'abrirAgenda'}('${escaparJS(
                                          x.candidato.idCandidato
                                        )}')"
                                      >
                                        ${x.agenda ? 'Iniciar entrevista' : 'Programar entrevista'}
                                      </button>
                                    `
                              }

                            </td>

                          </tr>

                        `;

                      })
                      .join('')
                  :
                    `
                      <tr>

                        <td
                          colspan="10"
                          class="sin-registros"
                        >
                          No hay entrevistas registradas.
                        </td>

                      </tr>
                    `
              }

            </tbody>

          </table>

        </div>

      </div>

    `;

  const sel = document.getElementById('filtroEntrevistador');
  if (sel) sel.value = filtroEntrevistadorSeleccionado;
  filtrarEntrevistas();

}

function cambiarVistaEntrevistas(vista) {
  if (vista !== 'PENDIENTES' && vista !== 'REALIZADAS') return;
  vistaEntrevistasActual = vista;
  filtrarEntrevistas();
}

function filtrarEntrevistas() {
  filtroEntrevistadorSeleccionado = document.getElementById('filtroEntrevistador')?.value || '';
  const filas = [...document.querySelectorAll('#tabEntrevistas tbody tr[data-entrevistador]')];
  let pendientes = 0;
  let realizadas = 0;
  let visibles = 0;
  for (const fila of filas) {
    const esRealizada = fila.dataset.estadoEntrevista === 'REALIZADA';
    const coincideEntrevistador = !filtroEntrevistadorSeleccionado ||
      fila.dataset.entrevistador === filtroEntrevistadorSeleccionado;
    if (coincideEntrevistador) {
      if (esRealizada) realizadas++;
      else pendientes++;
    }
    const coincideVista = vistaEntrevistasActual === 'REALIZADAS' ? esRealizada : !esRealizada;
    const mostrar = coincideEntrevistador && coincideVista;
    fila.style.display = mostrar ? '' : 'none';
    if (mostrar) visibles++;
  }
  const pend = document.getElementById('totalEntrevistasPendientes');
  const real = document.getElementById('totalEntrevistasRealizadas');
  if (pend) pend.textContent = String(pendientes);
  if (real) real.textContent = String(realizadas);
  const descripcion = document.getElementById('descripcionVistaEntrevistas');
  if (descripcion) {
    descripcion.textContent = vistaEntrevistasActual === 'REALIZADAS'
      ? 'Entrevistas completadas, independientemente del resultado de la evaluación.'
      : 'Candidatos sin entrevista realizada, incluidos los que todavía no tienen fecha programada.';
  }
  for (const [id, activo] of [
    ['subtabPendientes', vistaEntrevistasActual === 'PENDIENTES'],
    ['subtabRealizadas', vistaEntrevistasActual === 'REALIZADAS']
  ]) {
    const boton = document.getElementById(id);
    if (!boton) continue;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
  let vacio = document.getElementById('sinEntrevistasFiltradas');
  if (!vacio && filas.length) {
    const tbody = document.querySelector('#tabEntrevistas .tabla-operaciones tbody');
    if (tbody) {
      vacio = document.createElement('tr');
      vacio.id = 'sinEntrevistasFiltradas';
      const celda = document.createElement('td');
      celda.colSpan = 11;
      celda.className = 'sin-registros';
      vacio.appendChild(celda);
      tbody.appendChild(vacio);
    }
  }
  if (vacio) {
    vacio.style.display = visibles ? 'none' : '';
    const celda = vacio.querySelector('td');
    if (celda) celda.textContent = 'No hay entrevistas ' +
      (vistaEntrevistasActual === 'REALIZADAS' ? 'realizadas' : 'pendientes') +
      (filtroEntrevistadorSeleccionado ? ' para este entrevistador.' : '.');
  }
}
// El Apps Script entrega fechaRegistro como dd/MM/yyyy HH:mm:ss (hora local).
function convertirRegistroEntrevistaOrden(valor) {
  const texto = String(valor ?? '').trim();
  const local = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/);
  if (!local && !iso) return -Infinity;
  const [anio,mes,dia,hora,minuto,segundo] = (local
    ? [local[3],local[2],local[1],local[4],local[5],local[6]]
    : iso.slice(1,7)).map(v => Number(v || 0));
  const fecha = new Date(Date.UTC(anio,mes-1,dia,hora,minuto,segundo));
  if (fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes-1 ||
      fecha.getUTCDate() !== dia || fecha.getUTCHours() !== hora ||
      fecha.getUTCMinutes() !== minuto || fecha.getUTCSeconds() !== segundo) return -Infinity;
  if (iso?.[7]) {
    const instante = Date.parse(texto.replace(' ','T'));
    return Number.isFinite(instante) ? instante : -Infinity;
  }
  // Perú y Bogotá (zona de la hoja de contratación): UTC-05:00.
  return fecha.getTime() + 5*60*60*1000;
}

function convertirFechaOrden(
  fecha,
  hora
) {

  if (!fecha)
    return Number.MAX_SAFE_INTEGER;


  const partes =
    String(fecha)
      .split('/');


  if (
    partes.length !== 3
  ) {

    return Number.MAX_SAFE_INTEGER;

  }


  const dia =
    Number(partes[0]);

  const mes =
    Number(partes[1]) - 1;

  const anio =
    Number(partes[2]);


  const partesHora =
    String(
      hora || '00:00'
    )
      .split(':');


  const horas =
    Number(
      partesHora[0] || 0
    );

  const minutos =
    Number(
      partesHora[1] || 0
    );


  return new Date(
    anio,
    mes,
    dia,
    horas,
    minutos
  ).getTime();

}
/* =====================================================
   INICIAR ENTREVISTA
===================================================== */

function iniciarEntrevista(
  idCandidato
) {
  if(opsGuardandoEntrevista)return;

  candidatoEntrevista =
    candidatosOperaciones.find(
      c =>
        String(c.idCandidato) ===
        String(idCandidato)
    );


  if (!candidatoEntrevista) {

    alert(
      'Candidato no encontrado.'
    );

    return;

  }


  agendaEntrevistaActual =
    agendaEntrevistas.find(
      a =>
        String(a.idCandidato) ===
        String(idCandidato)
    ) || null;


  if (!agendaEntrevistaActual) {

    alert(
      'Primero debe programar la entrevista.'
    );

    return;

  }


  /* LIMPIA COMPLETAMENTE LA FICHA */

  limpiarFormularioEntrevista();


  /* CABECERA */

  document.getElementById(
    'entrevistaNombre'
  ).textContent =
    candidatoEntrevista.nombres;


  document.getElementById(
    'entrevistaDni'
  ).textContent =
    candidatoEntrevista.dni;


  /* DATOS DEL CANDIDATO */

  document.getElementById(
    'entrevistaTelefono'
  ).value =
    candidatoEntrevista.telefono || '';


  document.getElementById(
    'entrevistaResidencia'
  ).value =
    candidatoEntrevista.residencia || '';


  document.getElementById(
    'entrevistaPuestoPostula'
  ).value =
    candidatoEntrevista.cargo || '';


  /* AGENDA */

  document.getElementById(
    'entrevistaFecha'
  ).value =
    convertirFechaInput(
      agendaEntrevistaActual
        .fechaProgramada
    );


  document.getElementById(
    'entrevistaModalidad'
  ).value =
    agendaEntrevistaActual
      .modalidad || '';


  document.getElementById(
    'entrevistaLugar'
  ).value =
    agendaEntrevistaActual
      .lugarEnlace || '';


  const selectEntrevistador =
    document.getElementById(
      'entrevistaEntrevistador'
    );


  asegurarOpcionSelect(
    selectEntrevistador,
    agendaEntrevistaActual
      .entrevistador || ''
  );


  selectEntrevistador.value =
    agendaEntrevistaActual
      .entrevistador || '';


  document
    .getElementById(
      'modalEntrevista'
    )
    .classList.add(
      'visible'
    );

  opsRestaurarBorrador();

}


/* =====================================================
   LIMPIAR FICHA
===================================================== */

function limpiarFormularioEntrevista() {

  const formulario =
    document.getElementById(
      'formEntrevistaOperaciones'
    );


  formulario.reset();


  document
    .querySelectorAll(
      '.respuesta-entrevista'
    )
    .forEach(
      campo =>
        campo.value = ''
    );


  document
    .querySelectorAll(
      '.fila-unidad-entrevista'
    )
    .forEach(fila => {

      fila.querySelector(
        '.unidad-acreditado'
      ).value = '';

      fila.querySelector(
        '.unidad-liberado'
      ).value = '';

      fila.querySelector(
        '.unidad-cargo'
      ).value = '';

      fila.querySelector(
        '.unidad-empresa'
      ).value = '';

    });


  document
    .querySelectorAll(
      '.equipo-entrevista, .sistema-andamio-entrevista, .certificacion-entrevista'
    )
    .forEach(
      check =>
        check.checked = false
    );


  [
    'campoTipoAccidente',
    'campoDetalleAccidente',
    'campoOtroMotivoRetiro',
    'campoDisponibilidadOtros'
  ].forEach(id => {

    const elemento =
      document.getElementById(id);

    if (elemento)
      elemento.style.display =
        'none';

  });


  document.getElementById(
    'promedioEntrevista'
  ).value = '';


  document.getElementById(
    'criterioEntrevista'
  ).value = '';


  const puestoClasifica =
    document.getElementById(
      'entrevistaPuestoClasifica'
    );


  puestoClasifica.value = '';
  puestoClasifica.disabled = true;

  const labelPretension =
    document.getElementById(
      'labelPretension'
    );

  if (labelPretension) {

    labelPretension.textContent =
      'Monto';

  }

  actualizarSelectEntrevistadores();

}


/* =====================================================
   MODAL ENTREVISTA
===================================================== */

function crearModalEntrevista() {

  const modal =
    document.createElement('div');


  modal.id =
    'modalEntrevista';

  modal.className =
    'modal-entrevista';


  modal.innerHTML =
    `

      <div class="modal-entrevista-contenido">

        <div class="modal-entrevista-header">

          <div>

            <h2>
              Ficha de Entrevista para Operativos
            </h2>

            <p>
              DMZ-RH-PR01-F11
            </p>

          </div>


          <button
            type="button"
            class="cerrar-modal-entrevista"
            onclick="cerrarEntrevista()"
          >
            ×
          </button>

        </div>


        <div class="cabecera-candidato-entrevista">

          <div>

            <span>
              Candidato
            </span>

            <strong
              id="entrevistaNombre"
            ></strong>

          </div>


          <div>

            <span>
              DNI
            </span>

            <strong
              id="entrevistaDni"
            ></strong>

          </div>

        </div>


        <form
          id="formEntrevistaOperaciones"
          onsubmit="guardarEntrevistaOperaciones(event)"
        >


          <!-- ==========================================
               1. DATOS GENERALES
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              1. Datos Generales
            </h3>


            <div class="grid-entrevista grid-4">


              <div class="campo-entrevista">

                <label>
                  Fecha de entrevista
                </label>

                <input
                  type="date"
                  id="entrevistaFecha"
                  required
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Modalidad
                </label>

                <select
                  id="entrevistaModalidad"
                  required
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="PRESENCIAL">
                    Presencial
                  </option>

                  <option value="VIRTUAL">
                    Virtual
                  </option>

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Residencia actual
                </label>

                <input
                  type="text"
                  id="entrevistaResidencia"
                  required
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Teléfono
                </label>

                <input
                  type="text"
                  id="entrevistaTelefono"
                  required
                >

              </div>


              <div class="campo-entrevista ancho-doble">

                <label>
                  Lugar / enlace de entrevista
                </label>

                <input
                  type="text"
                  id="entrevistaLugar"
                  required
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Grado académico
                </label>

                <select
                  id="entrevistaGradoAcademico"
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="SECUNDARIA INCOMPLETA">
                    Secundaria incompleta
                  </option>

                  <option value="SECUNDARIA COMPLETA">
                    Secundaria completa
                  </option>

                  <option value="TECNICO INCOMPLETO">
                    Técnico incompleto
                  </option>

                  <option value="TECNICO">
                    Técnico
                  </option>

                  <option value="UNIVERSITARIO INCOMPLETO">
                    Universitario incompleto
                  </option>

                  <option value="BACHILLER">
                    Bachiller
                  </option>

                  <option value="TITULADO">
                    Titulado
                  </option>

                  <option value="COLEGIADO">
                    Colegiado
                  </option>

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Estudios
                </label>

                <input
                  type="text"
                  id="entrevistaEstudios"
                  placeholder="Ej. Mecánica, Industrial..."
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Puesto al que postula
                </label>

                <input
                  type="text"
                  id="entrevistaPuestoPostula"
                  readonly
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Entrevistador
                </label>

                <select
                  id="entrevistaEntrevistador"
                  required
                >

                  <option value="">
                    Seleccione...
                  </option>

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Disponibilidad
                </label>

                <select
                  id="entrevistaDisponibilidad"
                  onchange="actualizarDisponibilidadEntrevista()"
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="INMEDIATA">
                    Inmediata
                  </option>

                  <option value="OTROS">
                    Otros
                  </option>

                </select>

              </div>


              <div
                class="campo-entrevista"
                id="campoDisponibilidadOtros"
                style="display:none;"
              >

                <label>
                  Especifique disponibilidad
                </label>

                <input
                  type="text"
                  id="entrevistaDisponibilidadOtros"
                  placeholder="Ej. En 7 días"
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Modalidad económica
                </label>

                <select
                  id="tipoPretension"
                  onchange="actualizarTipoPretension()"
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="MENSUAL">
                    Pretensión mensual
                  </option>

                  <option value="VALOR HORA">
                    Valor Hora / HH
                  </option>

                </select>

              </div>


              <div class="campo-entrevista">

                <label id="labelPretension">
                  Monto
                </label>

                <input
                  type="number"
                  id="entrevistaPretension"
                  min="0"
                  step="0.01"
                >

              </div>


            </div>

          </section>


          <!-- ==========================================
               UNIDADES MINERAS
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              Unidades Mineras donde ha trabajado / ingresado
            </h3>


            <div class="tabla-unidades-contenedor">

              <table class="tabla-unidades-entrevista">

                <thead>

                  <tr>
                    <th>Unidad Minera</th>
                    <th>Acreditado</th>
                    <th>Liberado</th>
                    <th>Cargo</th>
                    <th>Empresa</th>
                  </tr>

                </thead>

                <tbody>

                  ${crearFilasUnidadesEntrevista()}

                </tbody>

              </table>

            </div>

          </section>


          <!-- ==========================================
               2. SEGURIDAD
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              2. Conocimientos de Seguridad
            </h3>


            <div class="preguntas-entrevista preguntas-2-columnas">


              ${crearPregunta(
                'SEGURIDAD',
                'SEG-01',
                '¿Con qué Decreto Supremo se trabaja en la Unidad Minera?'
              )}


              ${crearPregunta(
                'SEGURIDAD',
                'SEG-02',
                '¿Qué documentos de gestión se trabajan en la Unidad Minera?'
              )}


              ${crearPregunta(
                'SEGURIDAD',
                'SEG-03',
                '¿Qué es Seguridad para ti?'
              )}


              ${crearPregunta(
                'SEGURIDAD',
                'SEG-04',
                '¿Cuál sería tu aporte de Seguridad para la empresa?'
              )}


            </div>


            <div class="subtitulo-entrevista">
              Valoración de Seguridad
            </div>


            <div class="bloque-valoracion">

              <select
                id="valoracionSeguridad"
                required
              >

                ${opcionesValoracion()}

              </select>

            </div>


            <div class="subtitulo-entrevista">
              Antecedentes de accidente laboral
            </div>


            <div class="grid-entrevista grid-4">


              <div class="campo-entrevista">

                <label>
                  ¿Tuvo accidente laboral?
                </label>

                <select
                  id="tuvoAccidente"
                  onchange="actualizarAccidenteEntrevista()"
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="NO">
                    No
                  </option>

                  <option value="SI">
                    Sí
                  </option>

                </select>

              </div>


              <div
                class="campo-entrevista"
                id="campoTipoAccidente"
                style="display:none;"
              >

                <label>
                  Tipo de accidente
                </label>

                <select id="tipoAccidente">

                  <option value="">
                    Seleccione
                  </option>

                  <option value="LEVE">
                    Leve
                  </option>

                  <option value="PERMANENTE">
                    Permanente
                  </option>

                </select>

              </div>


              <div
                class="campo-entrevista ancho-doble"
                id="campoDetalleAccidente"
                style="display:none;"
              >

                <label>
                  Detalle del accidente
                </label>

                <input
                  type="text"
                  id="detalleAccidente"
                >

              </div>


            </div>

          </section>


          <!-- ==========================================
               3. EXPERIENCIA LABORAL
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              3. Experiencia Laboral
            </h3>


            <div class="grid-entrevista grid-4">


              <div class="campo-entrevista">

                <label>
                  Tiempo de experiencia
                </label>

                <select id="experienciaTiempo">

                  ${opcionesAniosExperiencia()}

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Última empresa
                </label>

                <input
                  type="text"
                  id="experienciaUltimaEmpresa"
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Tiempo en la última empresa
                </label>

                <select id="experienciaTiempoUltimaEmpresa">

                  ${opcionesTiempoUltimaEmpresa()}

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Modalidad de trabajo
                </label>

                <select id="experienciaModalidad">

                  <option value="">
                    Seleccione
                  </option>

                  <option value="PERMANENTE">
                    Permanente
                  </option>

                  <option value="INTERMITENTE">
                    Intermitente
                  </option>

                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Motivo de retiro
                </label>

                <select
                  id="experienciaMotivoRetiro"
                  onchange="actualizarMotivoRetiro()"
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="FIN DE CONTRATO">
                    Fin de contrato
                  </option>

                  <option value="FIN DE PROYECTO">
                    Fin de proyecto
                  </option>

                  <option value="RENUNCIA">
                    Renuncia
                  </option>

                  <option value="OTRO">
                    Otro
                  </option>

                </select>

              </div>


              <div
                class="campo-entrevista"
                id="campoOtroMotivoRetiro"
                style="display:none;"
              >

                <label>
                  Otro motivo
                </label>

                <input
                  type="text"
                  id="experienciaOtroMotivo"
                >

              </div>


              <div class="campo-entrevista ancho-doble">

                <label>
                  Comentarios de experiencia laboral
                </label>

                <input
                  type="text"
                  id="experienciaComentarios"
                >

              </div>


            </div>


            <div class="subtitulo-entrevista">
              Valoración de Experiencia
            </div>


            <div class="bloque-valoracion">

              <select
                id="valoracionExperiencia"
                required
              >

                ${opcionesValoracion()}

              </select>

            </div>

          </section>


          <!-- ==========================================
               4. CONOCIMIENTOS TÉCNICOS
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              4. Conocimientos Técnicos
            </h3>


            <div class="subtitulo-entrevista">
              4.1 Conocimientos generales de andamios
            </div>


            <div class="preguntas-entrevista preguntas-2-columnas">


              ${crearPregunta(
                'TECNICA',
                'TEC-01',
                '¿Con qué norma o estándar se realiza el armado de andamios?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-02',
                '¿Qué componentes tiene un andamio? Mencione un ejemplo.'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-03',
                '¿Qué significan la tarjeta verde, amarilla y roja?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-04',
                '¿Quién inspecciona el andamio y cada cuánto tiempo?'
              )}


            </div>


            <div class="subtitulo-entrevista">
              Áreas / Equipos donde ha trabajado
            </div>


            <div class="grid-checks-entrevista">

              ${crearChecksEquiposEntrevista()}

            </div>


            <div class="subtitulo-entrevista">
              4.2 Sistemas de andamios y certificaciones
            </div>


            <div class="bloque-checks-entrevista">

              <label class="titulo-checks">
                Tipos de andamio que conoce o ha armado
              </label>

              <div class="grid-checks-entrevista">

                ${crearChecksSistemasAndamios()}

              </div>


              <label class="titulo-checks">
                Certificaciones
              </label>

              <div class="grid-certificaciones-entrevista">

                ${crearChecksCertificaciones()}

              </div>

            </div>


            <div class="subtitulo-entrevista">
              Preguntas técnicas de montaje / desmontaje
            </div>


            <div class="preguntas-entrevista preguntas-2-columnas">


              ${crearPregunta(
                'TECNICA',
                'TEC-05',
                '¿Cuáles son los componentes principales de un andamio multidireccional?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-06',
                '¿Qué verificaciones se deben realizar antes de iniciar el montaje?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-07',
                '¿Cuál es la función de las diagonales en un andamio?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-08',
                '¿Qué protección colectiva debe tener una plataforma de trabajo?'
              )}


              ${crearPregunta(
                'TECNICA',
                'TEC-09',
                '¿Qué haría ante una condición insegura o una modificación no autorizada del andamio?'
              )}


            </div>


            <div class="subtitulo-entrevista">
              Valoración de Conocimientos Técnicos
            </div>


            <div class="bloque-valoracion">

              <select
                id="valoracionTecnica"
                required
              >

                ${opcionesValoracion()}

              </select>

            </div>

          </section>


          <!-- ==========================================
               RESULTADO FINAL
          =========================================== -->

          <section class="seccion-entrevista">

            <h3>
              Resultado Final
            </h3>


            <div class="grid-entrevista grid-4">


              <div class="campo-entrevista">

                <label>
                  Promedio
                </label>

                <input
                  type="text"
                  id="promedioEntrevista"
                  readonly
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Criterio
                </label>

                <input
                  type="text"
                  id="criterioEntrevista"
                  readonly
                >

              </div>


              <div class="campo-entrevista">

                <label>
                  Puesto en que clasifica
                </label>

                <select
                  id="entrevistaPuestoClasifica"
                  disabled
                  required
                >
                  <option value="">Seleccione un puesto</option>
                  <option value="OPERARIO ANDAMIERO">OPERARIO ANDAMIERO</option>
                  <option value="OFICIAL ANDAMIERO">OFICIAL ANDAMIERO</option>
                  <option value="MECANICO ANDAMIERO">MECANICO ANDAMIERO</option>
                  <option value="SUPERVISOR ANDAMIERO">SUPERVISOR ANDAMIERO</option>
                  <option value="LIDER ANDAMIERO">LIDER ANDAMIERO</option>
                  <option value="SUPERVISOR JUNIOR ANDAMIERO">SUPERVISOR JUNIOR ANDAMIERO</option>
                </select>

              </div>


              <div class="campo-entrevista">

                <label>
                  Resultado
                </label>

                <select
                  id="resultadoEntrevista"
                  required
                >

                  <option value="">
                    Seleccione
                  </option>

                  <option value="APTO">
                    APTO
                  </option>

                  <option value="NO APTO">
                    NO APTO
                  </option>

                </select>

              </div>


              <div class="campo-entrevista ancho-completo">

                <label>
                  Comentarios generales
                </label>

                <textarea
                  id="comentariosGeneralesEntrevista"
                  rows="2"
                ></textarea>

              </div>


            </div>

          </section>


          <div id="estadoBorradorOps" role="status" aria-live="polite" style="margin:12px 0;font-size:13px;color:#40556b"></div>
          <div class="acciones-modal-entrevista">

            <button
              type="button"
              class="btn-cancelar-entrevista"
              onclick="cerrarEntrevista()"
            >
              Cancelar
            </button>


            <button
              type="button"
              class="btn-iniciar-entrevista"
              onclick="calcularResultadoEntrevista()"
            >
              Calcular evaluación
            </button>


            <button
              type="submit"
              class="btn-guardar-agenda"
              id="btnGuardarEntrevista"
            >
              Guardar entrevista
            </button>

          </div>


        </form>

      </div>

    `;


  document.body.appendChild(
    modal
  );
  const form=document.getElementById('formEntrevistaOperaciones');
  const cambio=()=>{if(candidatoEntrevista&&!opsGuardadoConfirmado){opsBorradorModificado=true;opsGuardarBorrador();}};
  form.addEventListener('input',cambio);
  form.addEventListener('change',cambio);

}


/* =====================================================
   PREGUNTA COMPACTA
===================================================== */

function crearPregunta(
  seccion,
  codigo,
  pregunta
) {

  return `
    <div
      class="pregunta-entrevista"
      data-seccion="${seccion}"
      data-codigo="${codigo}"
    >

      <label>
        ${pregunta}
      </label>

      <textarea
        class="respuesta-entrevista"
        rows="2"
      ></textarea>

    </div>
  `;

}


/* =====================================================
   VALORACIONES
===================================================== */

function opcionesValoracion() {

  return `
    <option value="">
      Seleccione
    </option>

    <option value="1">
      1 - Muy por debajo del perfil
    </option>

    <option value="2">
      2 - Por debajo del perfil
    </option>

    <option value="3">
      3 - Cumple con el perfil
    </option>

    <option value="4">
      4 - Por encima del perfil
    </option>

    <option value="5">
      5 - Sobrepasa el perfil
    </option>
  `;

}


/* =====================================================
   AÑOS DE EXPERIENCIA
===================================================== */

function opcionesAniosExperiencia() {

  let html =
    `
      <option value="">
        Seleccione
      </option>
    `;


  for (
    let i = 1;
    i <= 20;
    i++
  ) {

    html += `
      <option value="${i} ${i === 1 ? 'AÑO' : 'AÑOS'}">
        ${i} ${i === 1 ? 'año' : 'años'}
      </option>
    `;

  }


  html += `
    <option value="MAS DE 20 AÑOS">
      Más de 20 años
    </option>
  `;


  return html;

}


/* =====================================================
   TIEMPO ÚLTIMA EMPRESA
===================================================== */

function opcionesTiempoUltimaEmpresa() {

  let html =
    `
      <option value="">
        Seleccione
      </option>
    `;


  for (
    let i = 1;
    i <= 11;
    i++
  ) {

    html += `
      <option value="${i} ${i === 1 ? 'MES' : 'MESES'}">
        ${i} ${i === 1 ? 'mes' : 'meses'}
      </option>
    `;

  }


  for (
    let i = 1;
    i <= 20;
    i++
  ) {

    html += `
      <option value="${i} ${i === 1 ? 'AÑO' : 'AÑOS'}">
        ${i} ${i === 1 ? 'año' : 'años'}
      </option>
    `;

  }


  return html;

}


/* =====================================================
   UNIDADES MINERAS
===================================================== */

function crearFilasUnidadesEntrevista() {

  const unidades = [

    'ANTAPACCAY',
    'HUDBAY',
    'SMCV',
    'SOUTHERN',
    'QUELLAVECO',
    'LAS BAMBAS',
    'MARCOBRE',
    'CHINALCO',
    'SIERRA GORDA',
    'CENTINELA',
    'ANTAMINA',
    'OTROS'

  ];


  return unidades
    .map(unidad => `

      <tr
        class="fila-unidad-entrevista"
        data-unidad="${unidad}"
      >

        <td>
          <strong>${unidad}</strong>
        </td>

        <td>

          <select class="unidad-acreditado">

            <option value="">-</option>
            <option value="SI">Sí</option>
            <option value="NO">No</option>

          </select>

        </td>

        <td>

          <select class="unidad-liberado">

            <option value="">-</option>
            <option value="SI">Sí</option>
            <option value="NO">No</option>

          </select>

        </td>

        <td>

          <input
            type="text"
            class="unidad-cargo"
          >

        </td>

        <td>

          <input
            type="text"
            class="unidad-empresa"
          >

        </td>

      </tr>

    `)
    .join('');

}


/* =====================================================
   ACCIDENTE
===================================================== */

function actualizarAccidenteEntrevista() {

  const tuvo =
    document.getElementById(
      'tuvoAccidente'
    ).value;


  const campoTipo =
    document.getElementById(
      'campoTipoAccidente'
    );


  const campoDetalle =
    document.getElementById(
      'campoDetalleAccidente'
    );


  if (tuvo === 'SI') {

    campoTipo.style.display =
      'flex';

    campoDetalle.style.display =
      'flex';

  } else {

    campoTipo.style.display =
      'none';

    campoDetalle.style.display =
      'none';

    document.getElementById(
      'tipoAccidente'
    ).value = '';

    document.getElementById(
      'detalleAccidente'
    ).value = '';

  }

}


/* =====================================================
   DISPONIBILIDAD
===================================================== */

function actualizarDisponibilidadEntrevista() {

  const valor =
    document.getElementById(
      'entrevistaDisponibilidad'
    ).value;


  const campo =
    document.getElementById(
      'campoDisponibilidadOtros'
    );


  if (valor === 'OTROS') {

    campo.style.display =
      'flex';

  } else {

    campo.style.display =
      'none';

    document.getElementById(
      'entrevistaDisponibilidadOtros'
    ).value = '';

  }

}


/* =====================================================
   TIPO PRETENSIÓN
===================================================== */

function actualizarTipoPretension() {

  const tipo =
    document.getElementById(
      'tipoPretension'
    ).value;


  const label =
    document.getElementById(
      'labelPretension'
    );


  if (tipo === 'VALOR HORA') {

    label.textContent =
      'Valor por hora / HH';

  } else if (tipo === 'MENSUAL') {

    label.textContent =
      'Pretensión salarial mensual';

  } else {

    label.textContent =
      'Monto';

  }

}


/* =====================================================
   MOTIVO RETIRO
===================================================== */

function actualizarMotivoRetiro() {

  const valor =
    document.getElementById(
      'experienciaMotivoRetiro'
    ).value;


  const campo =
    document.getElementById(
      'campoOtroMotivoRetiro'
    );


  if (valor === 'OTRO') {

    campo.style.display =
      'flex';

  } else {

    campo.style.display =
      'none';

    document.getElementById(
      'experienciaOtroMotivo'
    ).value = '';

  }

}


/* =====================================================
   EQUIPOS
===================================================== */

function crearChecksEquiposEntrevista() {

  const equipos = [

    'CHANCADORA PRIMARIA',
    'CHANCADORA SECUNDARIA',
    'FAJAS',
    'HPGR',
    'MOLINOS',
    'MOLINOS VERTIMIL',
    'NIDO DE CICLONES',
    'ZARANDAS VIBRATORIAS',
    'BOMBAS',
    'CELDAS DE FLOTACIÓN',
    'ESPESADORES',
    'FILTROS DE COBRE',
    'OTROS'

  ];


  return equipos
    .map(equipo => `

      <label class="check-entrevista">

        <input
          type="checkbox"
          class="equipo-entrevista"
          value="${equipo}"
        >

        <span>
          ${equipo}
        </span>

      </label>

    `)
    .join('');

}


/* =====================================================
   SISTEMAS
===================================================== */

function crearChecksSistemasAndamios() {

  const sistemas = [

    'LAYHER',
    'ULMA',
    'PERI',
    'DOKA',
    'SCFOM-RUX',
    'OTROS'

  ];


  return sistemas
    .map(sistema => `

      <label class="check-entrevista">

        <input
          type="checkbox"
          class="sistema-andamio-entrevista"
          value="${sistema}"
        >

        <span>
          ${sistema}
        </span>

      </label>

    `)
    .join('');

}


/* =====================================================
   CERTIFICACIONES
===================================================== */

function crearChecksCertificaciones() {

  const certificaciones = [

    'LAYHER BASIC',
    'LAYHER OFICIAL',
    'LAYHER OPERARIO',
    'LAYHER CAPATAZ',
    'LAYHER SUPERVISOR',
    'LAYHER SCHULE',

    'ULMA BASIC',
    'ULMA TÉCNICO I',
    'ULMA TÉCNICO II',

    'PERI BASIC',
    'PERI TÉCNICO I',
    'PERI TÉCNICO II',

    'DOKA BASIC',
    'DOKA TÉCNICO I',
    'DOKA TÉCNICO II',

    'SCFOM-RUX BASIC',
    'SCFOM-RUX TÉCNICO I',
    'SCFOM-RUX TÉCNICO II'

  ];


  return certificaciones
    .map(cert => `

      <label class="check-entrevista">

        <input
          type="checkbox"
          class="certificacion-entrevista"
          value="${cert}"
        >

        <span>
          ${cert}
        </span>

      </label>

    `)
    .join('');

}


/* =====================================================
   CALCULAR RESULTADO
===================================================== */

function calcularResultadoEntrevista() {

  const seguridad =
    Number(
      document.getElementById(
        'valoracionSeguridad'
      ).value || 0
    );


  const experiencia =
    Number(
      document.getElementById(
        'valoracionExperiencia'
      ).value || 0
    );


  const tecnica =
    Number(
      document.getElementById(
        'valoracionTecnica'
      ).value || 0
    );


  if (
    !seguridad ||
    !experiencia ||
    !tecnica
  ) {

    alert(
      'Debe completar las tres valoraciones.'
    );

    return false;

  }


  const promedio =
    (
      seguridad +
      experiencia +
      tecnica
    ) / 3;


  let criterio = '';


  if (promedio < 2) {

    criterio =
      'MUY POR DEBAJO DEL PERFIL';

  } else if (promedio < 3) {

    criterio =
      'POR DEBAJO DEL PERFIL';

  } else if (promedio < 4) {

    criterio =
      'CUMPLE CON EL PERFIL';

  } else if (promedio < 5) {

    criterio =
      'POR ENCIMA DEL PERFIL';

  } else {

    criterio =
      'SOBREPASA EL PERFIL';

  }


  document.getElementById(
    'promedioEntrevista'
  ).value =
    promedio.toFixed(2);


  document.getElementById(
    'criterioEntrevista'
  ).value =
    criterio;


  /*
   * RECIÉN DESPUÉS DE CALCULAR
   * SE HABILITA EL CARGO EN QUE CLASIFICA
   */

  const puestoClasifica =
    document.getElementById(
      'entrevistaPuestoClasifica'
    );


  puestoClasifica.disabled =
    false;


  if (!puestoClasifica.value) {

    puestoClasifica.value =
      candidatoEntrevista?.cargo || '';

  }


  puestoClasifica.focus();


  return true;

}


/* =====================================================
   RECOLECTAR UNIDADES
===================================================== */

function obtenerUnidadesEntrevista() {

  return Array
    .from(
      document.querySelectorAll(
        '.fila-unidad-entrevista'
      )
    )
    .map(fila => ({

      unidadMinera:
        fila.dataset.unidad || '',

      acreditado:
        fila.querySelector(
          '.unidad-acreditado'
        ).value,

      liberado:
        fila.querySelector(
          '.unidad-liberado'
        ).value,

      cargo:
        fila.querySelector(
          '.unidad-cargo'
        ).value.trim(),

      empresa:
        fila.querySelector(
          '.unidad-empresa'
        ).value.trim()

    }))
    .filter(u =>

      u.acreditado ||
      u.liberado ||
      u.cargo ||
      u.empresa

    );

}


/* =====================================================
   RECOLECTAR RESPUESTAS
===================================================== */

function obtenerRespuestasEntrevista() {

  const respuestas = [];


  document
    .querySelectorAll(
      '.pregunta-entrevista'
    )
    .forEach(bloque => {

      const textarea =
        bloque.querySelector(
          '.respuesta-entrevista'
        );


      if (!textarea)
        return;


      const pregunta =
        bloque.querySelector(
          'label'
        )?.textContent
          ?.trim() || '';


      respuestas.push({

        seccion:
          bloque.dataset.seccion || '',

        codigoPregunta:
          bloque.dataset.codigo || '',

        pregunta,

        respuesta:
          textarea.value.trim(),

        valor: ''

      });

    });


  const equipos =
    Array
      .from(
        document.querySelectorAll(
          '.equipo-entrevista:checked'
        )
      )
      .map(x => x.value);


  respuestas.push({

    seccion:
      'TECNICA',

    codigoPregunta:
      'TEC-EQUIPOS',

    pregunta:
      'Áreas / Equipos donde ha trabajado',

    respuesta:
      equipos.join(', '),

    valor: ''

  });


  const sistemas =
    Array
      .from(
        document.querySelectorAll(
          '.sistema-andamio-entrevista:checked'
        )
      )
      .map(x => x.value);


  respuestas.push({

    seccion:
      'TECNICA',

    codigoPregunta:
      'TEC-SISTEMAS',

    pregunta:
      'Tipos de andamio que conoce o ha armado',

    respuesta:
      sistemas.join(', '),

    valor: ''

  });


  const certificaciones =
    Array
      .from(
        document.querySelectorAll(
          '.certificacion-entrevista:checked'
        )
      )
      .map(x => x.value);


  respuestas.push({

    seccion:
      'TECNICA',

    codigoPregunta:
      'TEC-CERTIFICACIONES',

    pregunta:
      'Certificaciones',

    respuesta:
      certificaciones.join(', '),

    valor: ''

  });


  return respuestas;

}


/* =====================================================
   RECOLECTAR EXPERIENCIA
===================================================== */

function obtenerExperienciaEntrevista() {

  return {

    tiempoExperiencia:
      document.getElementById(
        'experienciaTiempo'
      ).value,

    ultimaEmpresa:
      document.getElementById(
        'experienciaUltimaEmpresa'
      ).value.trim(),

    tiempoUltimaEmpresa:
      document.getElementById(
        'experienciaTiempoUltimaEmpresa'
      ).value,

    modalidadTrabajo:
      document.getElementById(
        'experienciaModalidad'
      ).value,

    motivoRetiro:
      document.getElementById(
        'experienciaMotivoRetiro'
      ).value,

    otroMotivo:
      document.getElementById(
        'experienciaOtroMotivo'
      ).value.trim(),

    tuvoAccidente:
      document.getElementById(
        'tuvoAccidente'
      ).value,

    tipoAccidente:
      document.getElementById(
        'tipoAccidente'
      ).value,

    detalleAccidente:
      document.getElementById(
        'detalleAccidente'
      ).value.trim(),

    comentarios:
      document.getElementById(
        'experienciaComentarios'
      ).value.trim()

  };

}


/* =====================================================
   GUARDAR ENTREVISTA
===================================================== */

async function guardarEntrevistaOperaciones(
  event
) {

  event.preventDefault();
  if(opsGuardandoEntrevista)return;


  if (
    !candidatoEntrevista ||
    !agendaEntrevistaActual
  ) {

    alert(
      'No se encontró la información de la entrevista.'
    );

    return;

  }


  const formulario =
    document.getElementById(
      'formEntrevistaOperaciones'
    );


  /*
   * Valida primero los required visibles.
   */

  if (!formulario.checkValidity()) {

    formulario.reportValidity();
    return;

  }


  if (
    !calcularResultadoEntrevista()
  ) {

    return;

  }


  const puestoClasifica =
    document.getElementById(
      'entrevistaPuestoClasifica'
    ).value.trim();


  if (!puestoClasifica) {

    alert(
      'Indique el puesto en que clasifica el candidato.'
    );

    return;

  }


  const resultado =
    document.getElementById(
      'resultadoEntrevista'
    ).value;


  if (!resultado) {

    alert(
      'Seleccione el resultado de la entrevista.'
    );

    return;

  }


  const comentarios =
    document.getElementById(
      'comentariosGeneralesEntrevista'
    ).value.trim();


  if (
    resultado === 'NO APTO' &&
    !comentarios
  ) {

    alert(
      'Para un NO APTO debe indicar el motivo en Comentarios generales.'
    );

    return;

  }


  /* DISPONIBILIDAD */

  let disponibilidad =
    document.getElementById(
      'entrevistaDisponibilidad'
    ).value;


  if (
    disponibilidad === 'OTROS'
  ) {

    const detalle =
      document.getElementById(
        'entrevistaDisponibilidadOtros'
      ).value.trim();


    if (!detalle) {

      alert(
        'Especifique la disponibilidad del candidato.'
      );

      return;

    }


    disponibilidad =
      'OTROS - ' + detalle;

  }


 /* TIPO REMUNERACIÓN / MONTO */

const tipoRemuneracion =
  document.getElementById(
    'tipoPretension'
  ).value;


const monto =
  document.getElementById(
    'entrevistaPretension'
  ).value;


  const valorSeguridad =
    Number(
      document.getElementById(
        'valoracionSeguridad'
      ).value
    );


  const valorExperiencia =
    Number(
      document.getElementById(
        'valoracionExperiencia'
      ).value
    );


  const valorTecnica =
    Number(
      document.getElementById(
        'valoracionTecnica'
      ).value
    );


  const boton =
    document.getElementById(
      'btnGuardarEntrevista'
    );


  const textoOriginal =
    boton.textContent;


  const confirmar =
    confirm(
      resultado === 'APTO'
        ?
          '¿Confirmar entrevista como APTO?\n\nEl candidato será derivado a ATH para Valor Hora.'
        :
          '¿Confirmar entrevista como NO APTO?\n\nEl proceso del candidato será finalizado.'
    );


  if (!confirmar)
    return;


  opsGuardandoEntrevista=true;
  opsBorradorModificado=true;
  opsGuardarBorrador();
  formulario.inert=true;
  boton.disabled=true;
  boton.textContent='Guardando entrevista...';


  try {

    const payload = {

      accion:
        'guardarEntrevistaOperaciones',

      idCandidato:
        candidatoEntrevista
          .idCandidato,

      idRequerimiento:
        candidatoEntrevista
          .idRequerimiento,


      fechaEntrevista:
        document.getElementById(
          'entrevistaFecha'
        ).value,

      lugarEntrevista:
        document.getElementById(
          'entrevistaLugar'
        ).value.trim(),

      modalidadEntrevista:
        document.getElementById(
          'entrevistaModalidad'
        ).value,

      gradoAcademico:
        document.getElementById(
          'entrevistaGradoAcademico'
        ).value,

      estudios:
        document.getElementById(
          'entrevistaEstudios'
        ).value.trim(),

      puestoPostula:
        document.getElementById(
          'entrevistaPuestoPostula'
        ).value.trim(),

      puestoClasifica,

      entrevistador:
        document.getElementById(
          'entrevistaEntrevistador'
        ).value,

      disponibilidad,
      
      tipoRemuneracion,
      
      monto,
      
      resultado,

      comentariosGenerales:
        comentarios,

      valoracionSeguridad:
        valorSeguridad,

      valoracionExperiencia:
        valorExperiencia,

      valoracionTecnica:
        valorTecnica,

      unidades:
        obtenerUnidadesEntrevista(),

      respuestas:
        obtenerRespuestasEntrevista(),

      experiencia:
        obtenerExperienciaEntrevista()

    };


    // Si hubo una respuesta perdida, consultar primero para evitar una nueva escritura.
    let comprobacion;
    let errorEnvio='';
    if(opsEnvioPendiente){
      boton.textContent='Verificando guardado anterior...';
      comprobacion=await opsConfirmarGuardado(payload,'');
      if(comprobacion.estado!=='SIN_REGISTRO'&&comprobacion.estado!=='CONFIRMADO'){
        throw Error(comprobacion.motivo||'No se pudo verificar el envío anterior. Vuelva a ingresar y revise la entrevista.');
      }
    }
    if(!comprobacion||comprobacion.estado==='SIN_REGISTRO'){
      opsEnvioPendiente=true;
      opsGuardarBorrador();
      boton.textContent='Guardando entrevista...';
      let respuesta;
      try{
        respuesta=await CN.call('guardarEntrevistaOperaciones',payload);
      }catch(e){errorEnvio=e.message||'Error de comunicación con el servidor.';}
      boton.textContent='Comprobando registro...';
      opsEstadoBorrador('Verificando entrevista, agenda y etapa en el servidor...');
      comprobacion=await opsConfirmarGuardado(payload,respuesta?.idEntrevista||'');
    }
    if(comprobacion.estado!=='CONFIRMADO'){
      if(comprobacion.estado==='INCOMPLETO')throw Error(comprobacion.motivo);
      throw Error([errorEnvio,comprobacion.motivo,'No se pudo confirmar el registro en el servidor. Sus respuestas se conservan en esta pestaña. Puede volver a presionar Guardar para verificar antes de reenviar.'].filter(Boolean).join('\n'));
    }
    const f=comprobacion.ficha;
    opsGuardadoConfirmado=true;
    opsEliminarBorrador();
    opsEstadoBorrador('Entrevista verificada en el servidor.','ok');
    alert('Entrevista registrada y verificada correctamente.\n\nEntrevista: '+f.idEntrevista+
      '\nPromedio: '+f.promedio+'\nCriterio: '+f.criterio+
      (f.urlPdf?'\nPDF generado.':'\nATENCIÓN: el PDF aún no está disponible. Avise al administrador; no vuelva a registrar.'));
    opsGuardandoEntrevista=false;
    cerrarEntrevista(true);
    await cargarOperaciones();

  } catch (error) {
    const conserva=opsGuardarBorrador();
    const msg=error.message||'Error al guardar la entrevista.';
    opsEstadoBorrador('Guardado no confirmado. '+(conserva?'Borrador conservado en esta pestaña.':'No cierre esta página.'),'error');
    alert(msg+'\n\n'+(conserva?'No cierre esta pestaña. Sus respuestas quedaron como borrador.':'No cierre ni recargue la página; el almacenamiento del borrador no está disponible.'));
  } finally {
    opsGuardandoEntrevista=false;
    formulario.inert=false;
    boton.disabled=false;
    boton.textContent=textoOriginal;
  }

}


/* =====================================================
   CERRAR ENTREVISTA
===================================================== */

function cerrarEntrevista(confirmado=false) {
  if(opsGuardandoEntrevista){alert('Espere a que termine la verificación del guardado.');return;}
  if(!confirmado&&opsBorradorModificado){
    const conserva=opsGuardarBorrador();
    if(!confirm(conserva?'¿Cerrar la ficha? Sus respuestas se conservarán como borrador en esta pestaña.':'No se pudo conservar el borrador. ¿Cerrar y perder las respuestas?'))return;
  }

  document
    .getElementById(
      'modalEntrevista'
    )
    .classList.remove(
      'visible'
    );


  candidatoEntrevista =
    null;

  agendaEntrevistaActual =
    null;
  opsBorradorModificado=false;
  opsEnvioPendiente=false;
  opsGuardadoConfirmado=false;

}


/* =====================================================
   ESTADO AGENDA
===================================================== */

function obtenerClaseEstadoAgenda(
  estado
) {

  estado =
    String(
      estado || ''
    ).toUpperCase();


  if (
    estado ===
    'PENDIENTE DE PROGRAMAR'
  ) {

    return 'estado-pendiente';

  }


  if (
    estado ===
    'REPROGRAMADA'
  ) {

    return 'estado-reprogramada';

  }


  return 'estado-programada';

}


/* =====================================================
   FECHA PARA INPUT
===================================================== */

function convertirFechaInput(
  fecha
) {

  if (!fecha)
    return '';


  const partes =
    String(fecha)
      .split('/');


  if (
    partes.length === 3
  ) {

    return (
      partes[2] +
      '-' +
      partes[1].padStart(2, '0') +
      '-' +
      partes[0].padStart(2, '0')
    );

  }


  return fecha;

}


/* =====================================================
   SEGURIDAD HTML
===================================================== */

function escaparHTML(
  valor
) {

  return String(
    valor ?? ''
  )
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

}


function escaparJS(
  valor
) {

  return String(
    valor ?? ''
  )
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");

}


/* Reasignación: conserva el código y requiere confirmación del servidor. */
async function abrirReasignacionOps(idCandidato) {
  const c = candidatosOperaciones.find(x => String(x.idCandidato) === String(idCandidato));
  if (!c) return alert('El candidato ya no está disponible en Operaciones.');
  if (document.getElementById('dialogReasignarOps')) return;
  if (solicitudesReasigOps.has(String(idCandidato))) return alert('Este candidato ya tiene una solicitud pendiente o en revisión.');
  const tokenSesion = sessionStorage.getItem('dimarzaSesionContratacion');
  if (!tokenSesion) {
    alert('Para reasignar, ingrese nuevamente a Contratación. Solo será necesario una vez por sesión.');
    sessionStorage.removeItem('dimarzaRolContratacion');
    location.href = 'contratacion.html';
    return;
  }
  const d = document.createElement('dialog');
  d.id = 'dialogReasignarOps';
  d.style.cssText = 'width:min(540px,92vw);max-height:90vh;overflow:auto;border:1px solid #cbd5e1;border-radius:12px;padding:24px;color:#172033';
  d.innerHTML = `<form id="formReasignarOps" style="display:grid;gap:12px">
    <h2 style="margin:0">Solicitar reasignación</h2>
    <strong id="nombreReasignarOps"></strong>
    <div id="origenReasignarOps"></div>
    <label>Nuevo requerimiento<select required id="destinoReasignarOps" style="display:block;width:100%;padding:9px" disabled><option value="">Cargando requerimientos...</option></select></label>
    <label>Motivo de reasignación<textarea required maxlength="500" id="motivoReasignarOps" style="display:block;width:100%;box-sizing:border-box;padding:9px" rows="3"></textarea></label>
    <label>Responsable<select required id="responsableReasignarOps" style="display:block;width:100%;box-sizing:border-box;padding:9px" disabled><option value="">Cargando responsables...</option></select></label>
    <small>El residente deberá aprobar la solicitud desde Visualización. Hasta entonces, el candidato y su agenda permanecerán en el requerimiento actual.</small>
    <div id="mensajeReasignarOps" role="status"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" id="cancelarReasignarOps" class="btn-agenda secundario">Cancelar</button><button type="submit" id="guardarReasignarOps" class="btn-agenda" disabled>Enviar solicitud</button></div>
    </form>`;
  document.body.appendChild(d);
  const el = id => d.querySelector('#' + id);
  const select = el('destinoReasignarOps'), guardar = el('guardarReasignarOps'), mensaje = el('mensajeReasignarOps');
  const responsable = el('responsableReasignarOps');
  const actualizarBoton = () => { guardar.disabled = ocupado || !select.value || !responsable.value; };
  let ocupado = false;
  d.addEventListener('close', () => d.remove(), {once:true});
  d.addEventListener('cancel', e => { if (ocupado) e.preventDefault(); });
  el('cancelarReasignarOps').onclick = () => { if (!ocupado) d.close(); };
  el('nombreReasignarOps').textContent = c.nombres + ' · ' + c.idCandidato;
  el('origenReasignarOps').textContent = 'Actual: ' + [c.unidad,c.cargo,c.tipoContrato,c.fechaObjetivo].filter(Boolean).join(' · ');
  d.showModal();
  try {
    const [r, rr] = await Promise.all([
      CN.fetch(API_CONTRATACION + '?accion=listarRequerimientos&t=' + Date.now()),
      CN.fetch(API_CONTRATACION + '?accion=listarResponsables&proceso=OPERACIONES&t=' + Date.now())
    ]);
    const [j, jr] = await Promise.all([r.json(), rr.json()]);
    if (!rr.ok || !jr.ok || !Array.isArray(jr.responsables)) throw Error(jr.mensaje || 'No se pudieron cargar los responsables.');
    const nombres = [...new Set(jr.responsables.map(n=>String(n || '').trim()).filter(Boolean))];
    responsable.replaceChildren(new Option(nombres.length ? 'Seleccione un responsable' : 'No hay responsables registrados para Operaciones', ''));
    for (const nombre of nombres) responsable.add(new Option(nombre,nombre));
    responsable.disabled = !nombres.length;
    responsable.onchange = actualizarBoton;
    if (!r.ok || !j.ok || !Array.isArray(j.requerimientos)) throw Error(j.mensaje || 'No se pudieron cargar los requerimientos.');
    const norm = v => String(v || '').trim().toUpperCase();
    const opciones = j.requerimientos.filter(x => x.idRequerimiento && String(x.idRequerimiento) !== String(c.idRequerimiento) && norm(x.estado) === 'ABIERTO' && norm(x.cargo) === norm(c.cargo));
    select.replaceChildren(new Option(opciones.length ? 'Seleccione un requerimiento' : 'No hay requerimientos abiertos para este cargo', ''));
    for (const x of opciones) select.add(new Option([x.unidad,x.cargo,x.tipoContrato,x.fechaObjetivo,x.idRequerimiento].filter(Boolean).join(' · '), x.idRequerimiento));
    select.disabled = !opciones.length;
    select.onchange = actualizarBoton;
    actualizarBoton();
  } catch(e) { mensaje.textContent = e.message; }
  el('formReasignarOps').onsubmit = async e => {
    e.preventDefault();
    if (ocupado || !select.value || !responsable.value) return;
    ocupado = true; guardar.disabled = true;
    el('cancelarReasignarOps').disabled = true;
    mensaje.textContent = 'Enviando solicitud al residente...';
    try {
      const payload = {accion:'solicitarReasignacion',idCandidato:c.idCandidato,idRequerimientoOrigen:c.idRequerimiento,idRequerimientoDestino:select.value,motivo:el('motivoReasignarOps').value.trim(),responsable:responsable.value,tokenSesion};
      const r = await CN.fetch(API_CONTRATACION,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
      const j = await r.json();
      if (!r.ok || j.ok !== true || !j.idSolicitud || j.estado !== 'PENDIENTE') throw Error(j.mensaje || 'El servidor no confirmó la solicitud.');
      solicitudesReasigOps.set(String(c.idCandidato),{estado:'PENDIENTE'});
      d.close();
      renderizarAgenda();
      alert(j.mensaje || 'Solicitud enviada al residente.');
    } catch(e) { mensaje.textContent = e.message; }
    finally { ocupado = false; actualizarBoton(); el('cancelarReasignarOps').disabled = false; }
  };
}


