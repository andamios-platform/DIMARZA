/* DIMARZA — contrato de datos F12. No contiene datos personales ni credenciales.
 * Compatible con navegador y pruebas Node; la API deberá revalidar todos los campos.
 */
(function(root){
'use strict';
const CARGOS=Object.freeze({ANDAMIOS:Object.freeze(['OFICIAL ANDAMIERO','OPERARIO ANDAMIERO','LIDER ANDAMIERO','MECANICO ANDAMIERO','SUPERVISOR JUNIOR ANDAMIERO','SUPERVISOR ANDAMIERO']),SOLDADURA:Object.freeze(['SOLDADOR','TECNICO MECANICO SOLDADOR','MECANICO SOLDADOR','RIGGER SOLDADOR'])});
const PROCESOS=Object.freeze(['SMAW','GTAW','GMAW','FCAW','SAW','OFW','PAW']);
const POSICIONES=Object.freeze(['1G','2G','3G','4G','5G','6G']);
const TIPOS=Object.freeze(['ESTRUCTURAL','PROYECTOS','MANTENIMIENTO']);
const MINAS=Object.freeze(['ANTAPACCAY','HUDBAY','SMCV','SOUTHERN','QUELLAVECO','LAS BAMBAS','MARCOBRE','CHINALCO','ANTAMINA','SIERRA GORDA','CENTINELA','ESCONDIDA','SPENCE','LOS BRONCES']);
const EQUIPOS=Object.freeze(['CHANCADORA PRIMARIA','CHANCADORA SECUNDARIA','FAJAS TRANSPORTADORAS','HPGR','MOLINOS','MOLINOS VERTIMILL','NIDO DE CICLONES','ZARANDAS VIBRATORIAS','BOMBAS','CELDAS DE FLOTACIÓN','ESPESADORES','FILTROS DE COBRE','OTROS 1','OTROS 2']);
const PREGUNTAS=Object.freeze({
 SEG:Object.freeze(['¿Qué es Seguridad para ti?','¿Con qué Decreto Supremo se trabaja en la OM?','¿Qué documentos de gestión se trabaja en la OM?','¿Qué es un ATS y cuánto tiempo tiene su vigencia?','¿Qué es un PETS y para qué sirve?','¿Qué es un PETAR y qué trabajos involucra?','¿Qué es un peligro?','¿Qué es un riesgo?','¿Qué es un acto subestándar? Da un ejemplo.','¿Qué es una condición subestándar? Da un ejemplo.','¿Cuál sería tu aporte de Seguridad para la empresa?']),
 SOL:Object.freeze(['Da un concepto general: ¿qué es la soldadura?','¿Cuántos procesos de soldadura conoces y cuáles son?','¿Cuántas posiciones de soldadura conoces?','¿Qué es el WPS o procedimiento de soldadura?','¿Cuántos tipos de llamas hay en la soldadura oxiacetilénica?','Para reparar una cóncava, ¿qué tipo de material de aporte uso?','Para soldar una oreja de izaje, ¿qué tipo de electrodo uso?','Por clasificación del revestimiento, ¿cuántos tipos hay?','En polaridad directa, indica la posición del portaelectrodo y la tenaza a tierra.','¿Cuál es el procedimiento de encendido del equipo oxicorte?','¿Cuál es la nomenclatura del E-7018?','¿Conoces qué es el proceso Arcair?','¿Conoces qué es el proceso oxiflama o torcheo?']),
 MEC:Object.freeze(['En 1 pulgada, ¿cuántos milímetros hay?','En 3/4 de pulgada, ¿cuántos milímetros hay?','¿Cuántos tipos de dados conoces? Ejemplo.','¿Cuál sería la secuencia de torqueo de una brida?','¿Al torquímetro también se le conoce como llave dinamométrica?','¿Antes del uso de las herramientas qué realizas?','Para un perno Ø 5/8", ¿qué medida de llave se usa?','Para un perno Ø 3/4", ¿qué medida de llave se usa?','¿Cómo se llama al dispositivo de seguridad entre una pistola neumática y una conexión Chicago de manguera?'])
});
const normalizar=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase().replace(/\s+/g,' ');
function especialidadCargo(cargo){const c=normalizar(cargo);return Object.keys(CARGOS).find(e=>CARGOS[e].includes(c))||null;}
function totalExperiencia(exp){
 let total=0;for(const tipo of TIPOS){const x=(exp||{})[tipo]||{};const a=Number(x.anios??0),m=Number(x.meses??0);if(!Number.isSafeInteger(a)||a<0||!Number.isInteger(m)||m<0||m>11)throw Error('Experiencia inválida: '+tipo);total+=a*12+m;}
 if(!Number.isSafeInteger(total))throw Error('Experiencia fuera de rango');
 return {totalMeses:total,anios:Math.floor(total/12),meses:total%12};
}
function preguntas(){return Object.entries(PREGUNTAS).flatMap(([seccion,ps])=>ps.map((pregunta,i)=>({seccion,codigoPregunta:seccion+'-'+String(i+1).padStart(2,'0'),pregunta})));}
function validar(d){
 const errores=[];
 if(!d||typeof d!=='object')return ['Faltan datos de entrevista'];
 if(especialidadCargo(d.cargo)!=='SOLDADURA')errores.push('Cargo de Soldadura inválido.');
 if(d.puestoClasifica&&especialidadCargo(d.puestoClasifica)!=='SOLDADURA')errores.push('Puesto de clasificación inválido.');
 try{totalExperiencia(d.experiencia);}catch(e){errores.push(e.message);}
 if(!['SI','NO'].includes(d.accidente?.tuvo))errores.push('Indique si tuvo accidente laboral.');
 if(d.accidente?.tuvo==='SI'&&(!['LEVE','PERMANENTE'].includes(d.accidente.tipo)||!String(d.accidente.detalle||'').trim()))errores.push('Indique tipo y detalle del accidente.');
 for(const p of PROCESOS){const h=d.procesos?.[p]||{},pos=h.posiciones||[];if(!Array.isArray(pos)||pos.some(x=>!POSICIONES.includes(x)))errores.push('Posiciones inválidas: '+p);else if(pos.length&&!['SI','NO'].includes(h.homologado))errores.push('Indique homologación de '+p+'.');else if(!pos.length&&h.homologado)errores.push('Seleccione posiciones de '+p+'.');}
 for(const e of EQUIPOS)if(!['SI','NO'].includes(d.equipos?.[e]))errores.push('Indique conocimiento de '+e+'.');
 if(!['CUMPLE','NO CUMPLE'].includes(d.criterio))errores.push('Seleccione criterio de clasificación.');
 if(!['APTO','NO APTO'].includes(d.resultado))errores.push('Seleccione resultado.');
 return errores;
}
const api=Object.freeze({CARGOS,PROCESOS,POSICIONES,TIPOS,MINAS,EQUIPOS,PREGUNTAS,especialidadCargo,totalExperiencia,preguntas,validar});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DimarzaSoldadura=api;
})(typeof globalThis!=='undefined'?globalThis:this);
