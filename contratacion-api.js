/* DIMARZA — transporte de Contratación, versión segura (fase 4).
 * Desarrollo: conectado al nuevo backend de Contratación fase 5; no publicar sin pruebas.
 * Sin endpoint no se envían claves, tokens ni datos. No hay fallback al API anterior.
 */
(function (root) {
  'use strict';
  const ENDPOINT_SEGURO = 'https://script.google.com/macros/s/AKfycbyQBW_oE8s_e4xNLuX38VqC3fFKHOSKMeV5SDGWmFZeNhK8dpbWrxCiPj4JaCCQ6S5D/exec';
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(ENDPOINT_SEGURO);
  const endpoint = configured ? ENDPOINT_SEGURO : new URL('__contratacion_no_configurada__', root.location.href).href;
  const TOKEN='dimarzaSesionContratacion', ROL='dimarzaRolContratacion';
  const roles=['OPERACIONES','RESIDENTE','CALIDAD TECNICA','ADMINISTRADOR','ATH','LEGAL','GTH','DOTACION'];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();
  function modoActual(){
    const p=root.location.pathname.split('/').pop();
    const visual=['contratacion-andamios.html','contratacion-entrevista-editar.html'].includes(p);
    return visual&&new URLSearchParams(root.location.search).get('origen')!=='contratacion'?'visualizacion':'contratacion';
  }
  function sesion(modo=modoActual()){
    if(modo==='visualizacion')return {rol:norm(root.sessionStorage.getItem('dimarzaRolVisualizacion')),token:root.localStorage.getItem('dimarzaTokenVisualizacion')||'',modo};
    return {rol:norm(root.sessionStorage.getItem(ROL)),token:root.sessionStorage.getItem(TOKEN)||'',modo};
  }
  function limpiar(){root.sessionStorage.removeItem(TOKEN);root.sessionStorage.removeItem(ROL);root.sessionStorage.removeItem('dimarzaSesionContratacionOps');}
  function guardar(res){
    const rol=norm(res&&res.rol),t=String(res&&res.tokenSesion||'');
    if(!res.ok||!roles.includes(rol)||!/^[0-9a-f-]{72}$/i.test(t))throw Error('El servidor no emitió una sesión válida.');
    limpiar();root.sessionStorage.setItem(ROL,rol);root.sessionStorage.setItem(TOKEN,t);return rol;
  }
  async function enviar(d,modo=modoActual(),tokenExplicito){
    if(!configured)throw Error('Versión de desarrollo: falta configurar el nuevo API seguro de Contratación.');
    const a=String(d.accion||'');
    const payload={...d};delete payload.tokenSesion;delete payload.rol;delete payload.especialidadAutorizada;
    if(a!=='iniciarSesionContratacion'){
      const t=tokenExplicito||sesion(modo).token;
      if(!/^[0-9a-f-]{36}$|^[0-9a-f-]{72}$/i.test(t))throw Error('Ingrese nuevamente a Contratación.');
      payload.tokenSesion=t;
    }
    return root.fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  }
  // Adapter de las solicitudes históricas. Solo convierte el endpoint propio;
  // jamás adjunta una sesión a un enlace externo.
  async function apiFetch(input,init){
    const u=new URL(input,root.location.href), base=new URL(endpoint);
    if(u.origin!==base.origin||u.pathname!==base.pathname) return root.fetch(input,init);
    const method=String(init?.method||'GET').toUpperCase();
    let d;
    if(method==='GET'){d=Object.fromEntries(u.searchParams); delete d.t;}
    else if(method==='POST'){d=JSON.parse(init?.body||'{}');}
    else throw Error('Método de Contratación inválido.');
    return enviar(d);
  }
  async function call(accion,datos={},modo=modoActual()){
    const r=await enviar({...datos,accion},modo);
    const d=await r.json();
    if(!r.ok||!d.ok)throw Error(d.mensaje||'El servidor no confirmó la operación.');
    return d;
  }
  async function validar(modo=modoActual()){
    const s=sesion(modo);
    if(!s.token)throw Error('Ingrese nuevamente a Contratación.');
    const r=await call('validarSesionContratacion',{},modo);
    if(norm(r.rol)!==s.rol)throw Error('El perfil de la sesión cambió.');
    return r;
  }
  async function requerir(permitidos,modo=modoActual()){
    const r=await validar(modo);
    if(!permitidos.includes(norm(r.rol)))throw Error('No tiene autorización para esta sección.');
    return r;
  }
  async function cerrar(){
    const t=sesion('contratacion').token;
    try{if(t&&configured)await enviar({accion:'cerrarSesionContratacion'},'contratacion',t);}catch(e){/* la sesión local igualmente se elimina */}
    finally{limpiar();}
  }
  root.CN=Object.freeze({endpoint,configured,roles,norm,modoActual,sesion,guardar,limpiar,fetch:apiFetch,call,validar,requerir,cerrar});
})(window);
