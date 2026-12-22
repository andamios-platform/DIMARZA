/* DIMARZA - complemento de entrevistas no realizadas (usa la API de agenda existente). */
let idNoRealizadaOps = null;
function leerNoRealizadaOps(agenda) {
  const marca = '[[DIMARZA_ENTREVISTA_NO_REALIZADA_V1]]';
  const texto = String(agenda?.observacion || '');
  if (!texto.startsWith(marca)) return null;
  const fin = texto.indexOf('\n');
  if (fin < 0) return null;
  try {
    const datos = JSON.parse(texto.slice(marca.length, fin));
    if (!datos || !String(datos.motivo || '').trim()) return null;
    return { motivo: String(datos.motivo).trim(), fecha: datos.fecha || '', previa: texto.slice(fin + 1) };
  } catch (_) { return null; }
}

function estadoEntrevistaOps(id, agenda, esRealizada) {
  if (esRealizada) return 'REALIZADAS';
  const estado = String(agenda?.estadoCita || '').toUpperCase().trim();
  if (leerNoRealizadaOps(agenda) || ['NO REALIZADA','NO_REALIZADA','OBSERVADO','OBSERVADA'].includes(estado)) return 'OBSERVADOS';
  return 'PENDIENTES';
}

function prepararVistaObservadosOps() {
  if (!document.getElementById('cssObservadosOperaciones')) {
    const estilo = document.createElement('style');
    estilo.id = 'cssObservadosOperaciones';
    estilo.textContent = `
      #tabEntrevistas .subtabs-entrevistas { grid-template-columns:repeat(3,minmax(0,1fr)); }
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] { min-width:1280px !important; }
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="candidato"] {width:15.64%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="dni"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="telefono"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="cargo"] {width:8.28%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="unidad"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="fecha"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="hora"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] [data-columna-ops="registro"] {display:none !important;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="entrevistador"] {width:11.04%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="estado"] {width:8.28%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] [data-columna-ops="motivo"] {display:none !important;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="cv"] {width:5.52%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="PENDIENTES"] th[data-columna-ops="accion"] {width:9.20%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] { min-width:1340px !important; }
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="candidato"] {width:13.80%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="dni"] {width:5.52%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="telefono"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="cargo"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="unidad"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="fecha"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="hora"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="registro"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="entrevistador"] {width:10.12%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="estado"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] [data-columna-ops="motivo"] {display:none !important;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="cv"] {width:5.52%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="REALIZADAS"] th[data-columna-ops="accion"] {width:9.20%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] { min-width:1340px !important; }
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="candidato"] {width:12.88%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="dni"] {width:5.52%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="telefono"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="cargo"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="unidad"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="fecha"] {width:7.36%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="hora"] {width:6.44%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] [data-columna-ops="registro"] {display:none !important;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="entrevistador"] {width:9.20%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="estado"] {width:8.28%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="motivo"] {width:8.28%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="cv"] {width:5.52%;}
      #tabEntrevistas .tabla-operaciones[data-vista-entrevistas-ops="OBSERVADOS"] th[data-columna-ops="accion"] {width:8.28%;}
      #tabEntrevistas .tabla-operaciones th[data-columna-ops="ingreso"] {width:8%;}
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="ingreso"] {white-space:nowrap;font-variant-numeric:tabular-nums;}
      #tabEntrevistas .orden-fecha-ops {display:block;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;padding:0;cursor:pointer;line-height:inherit;}
      #tabEntrevistas th[aria-sort="descending"] .orden-fecha-ops::after {content:" ↓";color:#2563eb;}
      #tabEntrevistas th[aria-sort="ascending"] .orden-fecha-ops::after {content:" ↑";color:#2563eb;}
      #tabEntrevistas th[aria-sort="none"] .orden-fecha-ops::after {content:" ↕";color:#64748b;}
      #tabEntrevistas .orden-fecha-ops:focus-visible {outline:2px solid #2563eb;outline-offset:2px;}
      #tabEntrevistas .tabla-operaciones th {overflow-wrap:normal;word-break:normal;}
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="dni"],
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="telefono"],
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="fecha"],
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="hora"],
      #tabEntrevistas .tabla-operaciones td[data-columna-ops="registro"] {white-space:nowrap;overflow-wrap:normal;font-variant-numeric:tabular-nums;}
      #tabEntrevistas .tabla-operaciones .estado-agenda {max-width:100%;box-sizing:border-box;font-size:10px;padding:5px 6px;white-space:normal;overflow-wrap:normal;word-break:normal;text-align:center;}
      #tabEntrevistas .tabla-operaciones .btn-reprogramar-observada {white-space:nowrap;overflow-wrap:normal;word-break:normal;}
      #tabEntrevistas .acciones-pendientes-ops {display:flex;flex-direction:column;gap:6px}
      #tabEntrevistas .btn-no-realizada-ops, #tabEntrevistas .btn-reprogramar-observada {
        display:block;box-sizing:border-box;width:100%;border-radius:7px;padding:7px 4px;
        border:1px solid #d97706;background:#fffbeb;color:#92400e;font-weight:700;
        font-size:11px;line-height:1.25;white-space:normal;cursor:pointer;
      }
      #tabEntrevistas .btn-no-realizada-ops:hover, #tabEntrevistas .btn-reprogramar-observada:hover {background:#fde68a}
      #tabEntrevistas .estado-observada-ops {background:#fef3c7;color:#92400e;border:1px solid #fbbf24}
      #tabEntrevistas .texto-motivo-ops {display:block;font-size:12px;line-height:1.35;overflow-wrap:anywhere;max-height:4.05em;overflow:hidden}
      #modalNoRealizadaOps {display:none;position:fixed;inset:0;z-index:20000;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.55);box-sizing:border-box}
      #modalNoRealizadaOps.visible {display:flex}
      #modalNoRealizadaOps .contenido-no-realizada {background:#fff;border-radius:12px;padding:24px;max-width:480px;width:100%;box-sizing:border-box;box-shadow:0 12px 46px rgba(0,0,0,.25)}
      #modalNoRealizadaOps h2 {margin:0 0 8px;font-size:20px}
      #modalNoRealizadaOps p {margin:0 0 14px;color:#475569;font-size:13px}
      #modalNoRealizadaOps label {display:block;font-weight:700;font-size:13px;margin-bottom:6px}
      #modalNoRealizadaOps textarea {box-sizing:border-box;display:block;width:100%;min-height:110px;border:1px solid #cbd5e1;border-radius:8px;padding:10px;font:inherit;font-size:14px;resize:vertical}
      #modalNoRealizadaOps .pie-no-realizada {display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:16px}
      #modalNoRealizadaOps button {padding:10px 14px;border:0;border-radius:7px;font-weight:700;cursor:pointer}
      #modalNoRealizadaOps button:disabled {opacity:.55;cursor:wait}
      #modalNoRealizadaOps .cancelar-no-realizada {background:#e2e8f0;color:#334155}
      #modalNoRealizadaOps .guardar-no-realizada {background:#b45309;color:#fff}
      @media(max-width:650px) {#tabEntrevistas .subtab-entrevista {padding:11px 4px;font-size:11px}}
    `;
    document.head.appendChild(estilo);
  }
  if (!document.getElementById('modalNoRealizadaOps')) {
    const modal = document.createElement('div');
    modal.id = 'modalNoRealizadaOps';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','tituloNoRealizadaOps');
    modal.innerHTML = `
      <div class="contenido-no-realizada">
        <h2 id="tituloNoRealizadaOps">Entrevista no realizada</h2>
        <p id="nombreNoRealizadaOps"></p>
        <form onsubmit="guardarNoRealizadaOps(event)">
          <label for="motivoNoRealizadaOps">Motivo por el que no se realizó la entrevista *</label>
          <textarea id="motivoNoRealizadaOps" maxlength="1500" required placeholder="Ej.: No se presentó; no contestó las llamadas; solicitó reprogramación."></textarea>
          <div class="pie-no-realizada">
            <button type="button" class="cancelar-no-realizada" onclick="cerrarNoRealizadaOps()">Cancelar</button>
            <button type="submit" class="guardar-no-realizada" id="btnGuardarNoRealizadaOps">Guardar motivo</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => {if(e.target===modal) cerrarNoRealizadaOps();});
    document.addEventListener('keydown', e => {if(e.key==='Escape' && modal.classList.contains('visible')) cerrarNoRealizadaOps();});
  }
}

function abrirNoRealizadaOps(idCandidato) {
  const agenda = agendaEntrevistas.find(a => String(a.idCandidato) === String(idCandidato));
  const candidato = todosCandidatos.find(c => String(c.idCandidato) === String(idCandidato));
  const realizada = entrevistasRealizadas.some(e => String(e.idCandidato) === String(idCandidato));
  if (!agenda || !candidato || realizada) {
    alert('Esta opción requiere una entrevista programada que todavía no se haya realizado.');
    return;
  }
  prepararVistaObservadosOps();
  idNoRealizadaOps = idCandidato;
  document.getElementById('nombreNoRealizadaOps').textContent = candidato.nombres + ' — ' + (agenda.fechaProgramada || '');
  document.getElementById('motivoNoRealizadaOps').value = leerNoRealizadaOps(agenda)?.motivo || '';
  document.getElementById('modalNoRealizadaOps').classList.add('visible');
  document.getElementById('motivoNoRealizadaOps').focus();
}

function cerrarNoRealizadaOps() {
  if (document.getElementById('btnGuardarNoRealizadaOps')?.disabled) return;
  document.getElementById('modalNoRealizadaOps')?.classList.remove('visible');
  idNoRealizadaOps = null;
}

async function guardarNoRealizadaOps(event) {
  event.preventDefault();
  const agenda = agendaEntrevistas.find(a => String(a.idCandidato) === String(idNoRealizadaOps));
  const candidato = todosCandidatos.find(c => String(c.idCandidato) === String(idNoRealizadaOps));
  const motivo = document.getElementById('motivoNoRealizadaOps').value.trim();
  if (!agenda || !candidato || !motivo) {
    alert('No se pudo identificar la entrevista o falta el motivo.');
    return;
  }
  const antes = leerNoRealizadaOps(agenda);
  const observacionPrevia = antes ? antes.previa : String(agenda.observacion || '');
  const observacion = '[[DIMARZA_ENTREVISTA_NO_REALIZADA_V1]]' +
    JSON.stringify({motivo, fecha:new Date().toISOString()}) + '\n' + observacionPrevia;
  const boton = document.getElementById('btnGuardarNoRealizadaOps');
  boton.disabled = true;
  boton.textContent = 'Guardando...';
  try {
    const respuesta = await CN.fetch(API_CONTRATACION, {
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({
        accion:'guardarAgendaEntrevista',
        idCandidato:candidato.idCandidato,
        idRequerimiento:candidato.idRequerimiento || agenda.idRequerimiento || '',
        fechaProgramada:convertirFechaInput(agenda.fechaProgramada),
        horaProgramada:agenda.horaProgramada || '',
        modalidad:agenda.modalidad || '',
        lugarEnlace:agenda.lugarEnlace || '',
        entrevistador:agenda.entrevistador || '',
        observacion,
        estadoCita:'NO REALIZADA'
      })
    });
    const resultado = await respuesta.json();
    if (!resultado.ok) throw new Error(resultado.mensaje || 'El servidor rechazó el registro.');
    document.getElementById('modalNoRealizadaOps').classList.remove('visible');
    idNoRealizadaOps = null;
    vistaEntrevistasActual = 'OBSERVADOS';
    await cargarOperaciones();
    const confirmado = agendaEntrevistas.find(a => String(a.idCandidato) === String(candidato.idCandidato));
    if (!leerNoRealizadaOps(confirmado)) alert('El servidor respondió correctamente, pero no se pudo verificar el motivo al recargar. Comprueba el registro.');
  } catch (error) {
    alert('No se pudo guardar el motivo: ' + error.message);
  } finally {
    boton.disabled = false;
    boton.textContent = 'Guardar motivo';
  }
}

// La fecha de registro del sistema es independiente de la fecha de la agenda y de la ficha.
function fechaRealizadaEntrevistaOps(valor) {
  const texto = String(valor ?? '').trim();
  if (!texto || texto === '-') return '';
  const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*|\s.*)?$/);
  if (iso) return iso[3] + '/' + iso[2] + '/' + iso[1];
  const local = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s.*)?$/);
  if (local) return local[1].padStart(2,'0') + '/' + local[2].padStart(2,'0') + '/' + local[3];
  return '';
}

function agregarFechaRealizadaOps(tabla) {
  const encabezado = tabla.querySelector('thead tr');
  if (!encabezado || encabezado.querySelector('.col-fecha-realizada-ops')) return;
  const columnas = Array.from(encabezado.cells);
  const fecha = columnas.find(c => c.textContent.trim() === 'Fecha');
  const hora = columnas.find(c => c.textContent.trim() === 'Hora');
  const entrevistador = columnas.find(c => c.textContent.trim() === 'Entrevistador');
  if (!fecha || !hora || !entrevistador) return;
  const indice = columnas.indexOf(entrevistador);
  fecha.textContent = 'Fecha programada';
  hora.textContent = 'Hora programada';
  const th = document.createElement('th');
  th.className = 'col-fecha-realizada-ops';
  th.textContent = 'Fecha de registro';
  th.title = 'Fecha en que se guardó la entrevista en el sistema, no la fecha programada ni la declarada en la ficha';
  encabezado.insertBefore(th, entrevistador);
  const porCandidato = new Map();
  for (const entrevista of entrevistasRealizadas) {
    const id = String(entrevista.idCandidato);
    if (!porCandidato.has(id)) porCandidato.set(id, entrevista);
  }
  tabla.querySelectorAll('tbody tr').forEach(fila => {
    if (fila.cells.length < 2) {
      if (fila.cells[0]?.hasAttribute('colspan')) fila.cells[0].colSpan = encabezado.cells.length;
      return;
    }
    const id = fila.querySelector('.dato-secundario')?.textContent.trim() || '';
    const realizada = fila.dataset.estadoEntrevista === 'REALIZADA';
    const registro = realizada ? porCandidato.get(id)?.fechaRegistro : '';
    const fechaGuardada = fechaRealizadaEntrevistaOps(registro);
    const td = document.createElement('td');
    td.className = 'col-fecha-realizada-ops';
    td.textContent = fechaGuardada || '—';
    if (fechaGuardada) td.title = 'Registro en el sistema: ' + String(registro);
    else if (realizada) td.title = 'No hay fecha de registro disponible';
    fila.insertBefore(td, fila.cells[indice] || null);
  });
}

function agregarObservadosOps() {
  prepararVistaObservadosOps();
  const contenedor = document.getElementById('contenidoEntrevistas');
  if (!contenedor) return;
  const subtabs = contenedor.querySelector('.subtabs-entrevistas');
  if (!subtabs) return;
  if (!document.getElementById('subtabObservados')) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'subtab-entrevista';
    boton.id = 'subtabObservados';
    boton.setAttribute('aria-pressed','false');
    boton.innerHTML = 'Observados <span id="totalEntrevistasObservados" class="contador-entrevistas">0</span>';
    boton.addEventListener('click', () => cambiarVistaEntrevistas('OBSERVADOS'));
    subtabs.appendChild(boton);
  }
  const tabla = contenedor.querySelector('table.tabla-operaciones');
  if (!tabla) return;
  agregarFechaRealizadaOps(tabla);
  const encabezado = tabla.querySelector('thead tr');
  if (encabezado && !encabezado.querySelector('.col-motivo-observado')) {
    const col = document.createElement('th');
    col.className = 'col-motivo-observado';
    col.textContent = 'Motivo';
    encabezado.insertBefore(col, encabezado.lastElementChild);
  }
  tabla.querySelectorAll('tbody tr').forEach(fila => {
    if (fila.dataset.motivoAplicadoOps === '1') return;
    if (fila.cells.length < 2) {
      if (fila.cells[0]?.hasAttribute('colspan')) fila.cells[0].colSpan = encabezado?.cells.length || 11;
      return;
    }
    const id = fila.querySelector('.dato-secundario')?.textContent.trim() || '';
    const agenda = agendaEntrevistas.find(a => String(a.idCandidato) === id);
    const metadata = leerNoRealizadaOps(agenda);
    const realizada = fila.dataset.estadoEntrevista === 'REALIZADA';
    const estadoOriginal = String(agenda?.estadoCita || '').toUpperCase();
    const observada = !realizada && (metadata || ['NO REALIZADA','NO_REALIZADA','OBSERVADA','OBSERVADO'].includes(estadoOriginal));
    if (observada) {
      fila.dataset.estadoEntrevista = 'OBSERVADOS';
      const badge = fila.querySelector('.estado-agenda');
      if (badge) {
        badge.textContent = 'NO REALIZADA';
        badge.className = 'estado-agenda estado-observada-ops';
      }
    }
    const motivo = document.createElement('td');
    const valor = metadata?.motivo || (observada ? String(agenda?.observacion || '') : '');
    if (valor) {
      const texto = document.createElement('span');
      texto.className = 'texto-motivo-ops';
      texto.title = valor;
      texto.textContent = valor;
      motivo.appendChild(texto);
      if (metadata?.fecha) {
        const fecha = new Date(metadata.fecha);
        if (!Number.isNaN(fecha.getTime())) {
          const nota = document.createElement('small');
          nota.className = 'dato-secundario';
          nota.textContent = 'Registrado: ' + fecha.toLocaleString('es-PE');
          motivo.appendChild(nota);
        }
      }
    } else {
      motivo.textContent = '—';
    }
    const celdaAccion = fila.lastElementChild;
    fila.insertBefore(motivo, celdaAccion);
    if (observada) {
      celdaAccion.innerHTML = '';
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'btn-reprogramar-observada';
      boton.textContent = 'Reprogramar';
      boton.addEventListener('click', () => abrirAgenda(id));
      celdaAccion.appendChild(boton);
    } else if (!realizada && agenda) {
      const original = celdaAccion.querySelector('.btn-iniciar-entrevista');
      if (original) {
        const grupo = document.createElement('div');
        grupo.className = 'acciones-pendientes-ops';
        original.parentNode.replaceChild(grupo, original);
        grupo.appendChild(original);
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'btn-no-realizada-ops';
        boton.textContent = 'No se realizó';
        boton.addEventListener('click', () => abrirNoRealizadaOps(id));
        grupo.appendChild(boton);
      }
    }
    fila.dataset.motivoAplicadoOps = '1';
  });
}

// Las columnas conservan sus datos y acciones; solo cambia su visibilidad por pestaña.
function ajustarColumnasEntrevistasOps(tabla) {
  if (!tabla) return;
  const encabezado = tabla.querySelector('thead tr');
  if (!encabezado) return;
  const nombres = {
    'Candidato':'candidato','DNI':'dni','Teléfono':'telefono','Cargo':'cargo',
    'Unidad':'unidad','Ingreso a Operaciones':'ingreso','Fecha':'fecha','Fecha programada':'fecha',
    'Hora':'hora','Hora programada':'hora','Fecha de registro':'registro',
    'Entrevistador':'entrevistador','Estado':'estado','Motivo':'motivo','CV':'cv','Acción':'accion'
  };
  const vista = ['PENDIENTES','REALIZADAS','OBSERVADOS'].includes(vistaEntrevistasActual)
    ? vistaEntrevistasActual : 'PENDIENTES';
  tabla.dataset.vistaEntrevistasOps = vista;
  const columnas = Array.from(encabezado.cells).map(celda => {
    const clave = nombres[celda.textContent.trim()] || '';
    celda.dataset.columnaOps = clave;
    return clave;
  });
  const visible = clave => (clave !== 'registro' || vista === 'REALIZADAS')
    && (clave !== 'motivo' || vista === 'OBSERVADOS');
  const total = columnas.filter(visible).length;
  tabla.querySelectorAll('tbody tr').forEach(fila => {
    if (fila.cells.length === 1 && fila.cells[0].hasAttribute('colspan')) {
      fila.cells[0].colSpan = total;
      return;
    }
    Array.from(fila.cells).forEach((celda,i) => {
      celda.dataset.columnaOps = columnas[i] || '';
    });
  });
}

// Cada pestaña conserva su propio orden; Entrevistados mantiene el orden previo por registro.
const ordenFechasPorVistaOps = {
  PENDIENTES:{clave:'ingreso',direccion:'desc'},
  REALIZADAS:{clave:'registro',direccion:'desc'},
  OBSERVADOS:{clave:'ingreso',direccion:'desc'}
};

function compararFechasOps(a,b,direccion) {
  const va = a === '' || a == null ? NaN : Number(a);
  const vb = b === '' || b == null ? NaN : Number(b);
  const validoA = Number.isFinite(va), validoB = Number.isFinite(vb);
  if (!validoA || !validoB) return validoA ? -1 : validoB ? 1 : 0;
  return direccion === 'asc' ? va-vb : vb-va;
}

function ordenarTablaFechasOps(tabla) {
  if (!tabla) return;
  const orden = ordenFechasPorVistaOps[vistaEntrevistasActual] || ordenFechasPorVistaOps.PENDIENTES;
  const claves = {ingreso:'ordenIngreso',fecha:'ordenProgramada',registro:'ordenRegistro'};
  const encabezado = tabla.querySelector('thead tr');
  if (!encabezado) return;
  for (const th of encabezado.cells) {
    const clave = th.dataset.columnaOps;
    if (!claves[clave]) continue;
    if (!th.querySelector('.orden-fecha-ops')) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'orden-fecha-ops';
      boton.textContent = th.textContent.trim();
      boton.addEventListener('click', () => {
        const actual = ordenFechasPorVistaOps[vistaEntrevistasActual];
        if (!actual) return;
        actual.direccion = actual.clave === clave && actual.direccion === 'desc' ? 'asc' : 'desc';
        actual.clave = clave;
        ordenarTablaFechasOps(tabla);
      });
      th.replaceChildren(boton);
    }
    th.setAttribute('aria-sort', orden.clave === clave ? (orden.direccion === 'asc' ? 'ascending' : 'descending') : 'none');
    th.querySelector('button').title = 'Ordenar por ' + th.textContent.trim() + (orden.clave === clave && orden.direccion === 'desc' ? ' (más antiguos primero)' : ' (más recientes primero)');
  }
  const tbody = tabla.tBodies[0];
  if (!tbody) return;
  const filas = Array.from(tbody.rows).filter(f => f.hasAttribute('data-entrevistador'));
  const campo = claves[orden.clave];
  const ordenadas = filas.slice().sort((a,b) => compararFechasOps(a.dataset[campo],b.dataset[campo],orden.direccion));
  if (ordenadas.some((f,i) => f !== filas[i])) {
    const final = Array.from(tbody.rows).find(f => !f.hasAttribute('data-entrevistador'));
    for (const fila of ordenadas) tbody.insertBefore(fila,final || null);
  }
}

function filtrarConObservadosOps() {
  filtroEntrevistadorSeleccionado = document.getElementById('filtroEntrevistador')?.value || '';
  const filas = [...document.querySelectorAll('#tabEntrevistas tbody tr[data-entrevistador]')];
  const conteo = {PENDIENTES:0,REALIZADAS:0,OBSERVADOS:0};
  let visibles = 0;
  for (const fila of filas) {
    const estado = fila.dataset.estadoEntrevista === 'OBSERVADOS' ? 'OBSERVADOS'
      : fila.dataset.estadoEntrevista === 'REALIZADA' ? 'REALIZADAS' : 'PENDIENTES';
    const coincide = !filtroEntrevistadorSeleccionado || fila.dataset.entrevistador === filtroEntrevistadorSeleccionado;
    if (coincide) conteo[estado]++;
    const mostrar = coincide && estado === vistaEntrevistasActual;
    fila.style.display = mostrar ? '' : 'none';
    if (mostrar) visibles++;
  }
  [['PENDIENTES','totalEntrevistasPendientes'],['REALIZADAS','totalEntrevistasRealizadas'],['OBSERVADOS','totalEntrevistasObservados']].forEach(([estado,id]) => {
    const nodo = document.getElementById(id);
    if (nodo) nodo.textContent = String(conteo[estado]);
  });
  const descripcion = document.getElementById('descripcionVistaEntrevistas');
  if (descripcion) descripcion.textContent = {
    PENDIENTES:'Candidatos sin entrevista realizada, incluidos los que todavía no tienen fecha programada. Haz clic en una fecha para ordenar.',
    REALIZADAS:'Entrevistas completadas, independientemente del resultado. Haz clic en una fecha para ordenar.',
    OBSERVADOS:'Entrevistas no realizadas: consulta el motivo registrado y reprograma cuando corresponda. Haz clic en una fecha para ordenar.'
  }[vistaEntrevistasActual] || '';
  if (descripcion && typeof historialIngresosCargando !== 'undefined' && historialIngresosCargando) descripcion.textContent += ' Cargando fechas de ingreso históricas…';
  else if (descripcion && !historialIngresosDisponible) descripcion.textContent += ' Historial de derivaciones no disponible; las fechas no verificables se muestran con —.';
  [['PENDIENTES','subtabPendientes'],['REALIZADAS','subtabRealizadas'],['OBSERVADOS','subtabObservados']].forEach(([estado,id]) => {
    const boton = document.getElementById(id);
    if (boton) {
      boton.classList.toggle('activa', vistaEntrevistasActual === estado);
      boton.setAttribute('aria-pressed', String(vistaEntrevistasActual === estado));
    }
  });
  let vacia = document.getElementById('sinEntrevistasFiltradas');
  if (!vacia && filas.length) {
    const tbody = document.querySelector('#tabEntrevistas table.tabla-operaciones tbody');
    if (tbody) {
      vacia = document.createElement('tr');
      vacia.id = 'sinEntrevistasFiltradas';
      const td = document.createElement('td');
      td.colSpan = document.querySelector('#tabEntrevistas table.tabla-operaciones thead tr')?.cells.length || 13;
      td.className = 'sin-registros';
      vacia.appendChild(td);
      tbody.appendChild(vacia);
    }
  }
  if (vacia) {
    vacia.style.display = visibles ? 'none' : '';
    const td = vacia.querySelector('td');
    if (td) {
      td.colSpan = document.querySelector('#tabEntrevistas table.tabla-operaciones thead tr')?.cells.length || 13;
      td.textContent = 'No hay entrevistas ' +
        ({PENDIENTES:'pendientes',REALIZADAS:'realizadas',OBSERVADOS:'observadas'}[vistaEntrevistasActual]) +
        (filtroEntrevistadorSeleccionado ? ' para este entrevistador.' : '.');
    }
  }
  const tabla = document.querySelector('#tabEntrevistas table.tabla-operaciones');
  ajustarColumnasEntrevistasOps(tabla);
  ordenarTablaFechasOps(tabla);
}

function marcarAgendaObservadosOps() {
  const tbody = document.querySelector('#tabAgenda table.tabla-operaciones tbody');
  if (!tbody) return;
  let marcados = 0;
  tbody.querySelectorAll('tr').forEach(fila => {
    const id = fila.querySelector('.dato-secundario')?.textContent.trim() || '';
    const agenda = agendaEntrevistas.find(a => String(a.idCandidato) === id);
    if (!agenda || !leerNoRealizadaOps(agenda)) return;
    if (['PROGRAMADA','REPROGRAMADA'].includes(String(agenda.estadoCita || '').toUpperCase())) marcados++;
    const estado = fila.querySelector('.estado-agenda');
    if (estado) {
      estado.className = 'estado-agenda estado-observada-ops';
      estado.textContent = 'NO REALIZADA';
    }
  });
  const tarjetas = document.querySelectorAll('#tabAgenda .kpi-operaciones .kpi-operaciones');
  if (tarjetas.length > 1 && marcados) {
    const programadas = tarjetas[1].querySelector('strong');
    if (programadas) programadas.textContent = String(Math.max(0, Number(programadas.textContent || 0) - marcados));
  }
}

function activarObservadosOperaciones() {
  const previoRenderEntrevistas = renderizarEntrevistas;
  renderizarEntrevistas = function () {
    previoRenderEntrevistas.apply(this,arguments);
    agregarObservadosOps();
    filtrarConObservadosOps();
  };
  cambiarVistaEntrevistas = function(vista) {
    if (!['PENDIENTES','REALIZADAS','OBSERVADOS'].includes(vista)) return;
    vistaEntrevistasActual = vista;
    filtrarConObservadosOps();
  };
  filtrarEntrevistas = filtrarConObservadosOps;
  const previoAbrirAgenda = abrirAgenda;
  abrirAgenda = function(id) {
    previoAbrirAgenda.apply(this,arguments);
    const agenda = agendaEntrevistas.find(a => String(a.idCandidato) === String(id));
    const original = leerNoRealizadaOps(agenda);
    if (original) {
      const textarea = document.getElementById('observacionAgenda');
      if (textarea) textarea.value = original.previa;
    }
  };
  const previoRenderAgenda = renderizarAgenda;
  renderizarAgenda = function() {
    previoRenderAgenda.apply(this,arguments);
    marcarAgendaObservadosOps();
  };
  document.addEventListener('DOMContentLoaded', prepararVistaObservadosOps);
}

activarObservadosOperaciones();

