/* La autorización final se comprueba en el servidor, no en sessionStorage. */
(function(){
  const b=document.body;
  const roles=String(b.dataset.permitidos||'').split(',').map(CN.norm).filter(Boolean);
  b.hidden=true;
  if(!CN.configured){
    b.hidden=false;
    const aviso=document.createElement('div');
    aviso.setAttribute('role','alert');
    aviso.style.cssText='padding:14px;background:#fff2d5;color:#6d4300;text-align:center;font:14px Arial';
    aviso.textContent='Versión de desarrollo: el nuevo API todavía no está configurado. No ingrese datos personales.';
    b.prepend(aviso);
    // Los intentos de usar el API son bloqueados por contratacion-api.js.
    return;
  }
  CN.requerir(roles,'contratacion').then(()=>{b.hidden=false;}).catch(e=>{
    alert(e.message);
    CN.limpiar();location.replace('contratacion.html');
  });
})();
