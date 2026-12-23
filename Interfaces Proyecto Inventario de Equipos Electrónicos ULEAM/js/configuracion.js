// Lógica de configuración: perfil, contraseña y restablecer demo
if (Auth.requireSession()) {

  const sesion = Auth.getSession();

  // Contadores del sidebar
  document.getElementById('nav-prestamos').textContent = Store.getPrestamosActivos().length;
  document.getElementById('nav-mantenimiento').textContent =
    Store.getEquipos().filter(function (e) { return e.estado === 'mantenimiento'; }).length;

  // Datos del usuario en sesión (si existe en la colección de usuarios)
  const usuario = Store.getUsuarioByCorreo(sesion.correo);

  // Cargar datos en el formulario
  const nombreInicial = (usuario && usuario.nombre) || sesion.nombre || '';
  document.getElementById('cfg-nombre').value = nombreInicial;
  document.getElementById('cfg-correo').value = sesion.correo || '';
  document.getElementById('usuario-nombre').textContent = nombreInicial;

  // ---------- Guardar perfil ----------
  document.getElementById('btn-guardar-perfil').addEventListener('click', function () {
    const nombre = document.getElementById('cfg-nombre').value.trim();
    if (!nombre) {
      alert('El nombre no puede quedar vacío.');
      return;
    }
    if (usuario) {
      Store.updateUsuario(usuario.id, { nombre: nombre });
    }
    // reflejar en la sesión
    Auth.actualizarSesion({ nombre: nombre });
    document.getElementById('usuario-nombre').textContent = nombre;
    UI.toast('Perfil actualizado correctamente.');
  });

  // ---------- Cambiar contraseña ----------
  document.getElementById('btn-guardar-clave').addEventListener('click', async function () {
    const actual = document.getElementById('cfg-clave-actual').value;
    const nueva = document.getElementById('cfg-clave-nueva').value;
    const confirmar = document.getElementById('cfg-clave-confirmar').value;

    // Validaciones básicas
    if (!actual || !nueva || !confirmar) {
      alert('Completa los tres campos de contraseña.');
      return;
    }
    if (!usuario) {
      alert('No se encontró tu cuenta de usuario.');
      return;
    }
    const coincide = await Auth.verificarClave(usuario, actual);
    if (!coincide) {
      alert('La contraseña actual no coincide.');
      return;
    }
    if (nueva.length < 6) {
      alert('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (nueva !== confirmar) {
      alert('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    const sal = Auth.generarSal();
    Store.updateUsuario(usuario.id, { sal: sal, hashClave: await Auth.hashearClave(nueva, sal), clave: undefined });
    document.getElementById('cfg-clave-actual').value = '';
    document.getElementById('cfg-clave-nueva').value = '';
    document.getElementById('cfg-clave-confirmar').value = '';
    UI.toast('Contraseña actualizada correctamente.');
  });

  // ---------- Restablecer datos de demostración ----------
  document.getElementById('btn-reset').addEventListener('click', function () {
    const ok = confirm('¿Seguro que quieres restablecer todos los datos de demostración? Se borrarán equipos, préstamos, usuarios y solicitantes.');
    if (!ok) return;
    Store.resetDemo();
    window.location.href = 'index.html';
  });

  // ---------- Sesión y logout ----------
  document.getElementById('btn-salir').addEventListener('click', function () {
    Auth.logout();
    window.location.href = 'index.html';
  });
}
