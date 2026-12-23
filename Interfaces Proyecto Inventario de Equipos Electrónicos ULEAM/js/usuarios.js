// Lógica del módulo de usuarios y solicitantes
if (Auth.requireSession()) {

  let pestanaActual = 'sistema';
  let editandoUsuarioId = null;
  let eliminandoUsuarioId = null;
  let editandoSolicitanteId = null;
  let eliminandoSolicitanteId = null;

  const tbodyUsuarios = document.getElementById('tabla-usuarios');
  const tbodySolicitantes = document.getElementById('tabla-solicitantes');
  const sesion = Auth.getSession();

  const ROLES = {
    administrador: ['Administrador', 'badge-verde'],
    operador: ['Operador', 'badge-azul'],
    consulta: ['Consulta', 'badge-gris']
  };

  // Contadores del sidebar
  document.getElementById('nav-prestamos').textContent = Store.getPrestamosActivos().length;
  document.getElementById('nav-mantenimiento').textContent =
    Store.getEquipos().filter(function (e) { return e.estado === 'mantenimiento'; }).length;

  // ---------- Pestañas ----------
  document.querySelectorAll('.pestana').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.pestana').forEach(function (t) { t.classList.remove('activa'); });
      tab.classList.add('activa');
      pestanaActual = tab.dataset.pestana;
      const esSistema = pestanaActual === 'sistema';
      document.getElementById('pestana-sistema').style.display = esSistema ? '' : 'none';
      document.getElementById('pestana-solicitantes').style.display = esSistema ? 'none' : '';
      document.getElementById('btn-nuevo-texto').textContent = esSistema ? 'Nuevo Usuario' : 'Nuevo Solicitante';
    });
  });

  document.getElementById('btn-nuevo').addEventListener('click', function () {
    if (pestanaActual === 'sistema') abrirUsuario(null);
    else abrirSolicitante(null);
  });

  // ---------- Tabla de usuarios ----------
  function renderUsuarios() {
    const usuarios = Store.getUsuarios();
    if (usuarios.length === 0) {
      tbodyUsuarios.innerHTML = '<tr><td colspan="5"><div class="vacio"><div class="titulo">No hay usuarios registrados</div>Agrega un usuario para comenzar.</div></td></tr>';
      return;
    }
    tbodyUsuarios.innerHTML = usuarios.map(function (u) {
      const rol = ROLES[u.rol] || [u.rol, 'badge-gris'];
      const estado = u.activo
        ? '<span class="badge badge-verde">Activo</span>'
        : '<span class="badge badge-gris">Inactivo</span>';
      const esYo = sesion && u.correo === sesion.correo;
      return '<tr>' +
        '<td><div class="principal">' + UI.escapeHtml(u.nombre) + (esYo ? ' <span class="badge badge-azul" style="margin-left:6px">Tú</span>' : '') + '</div></td>' +
        '<td>' + UI.escapeHtml(u.correo) + '</td>' +
        '<td><span class="badge ' + rol[1] + '">' + rol[0] + '</span></td>' +
        '<td>' + estado + '</td>' +
        '<td><div class="acciones-fila">' +
          '<button class="btn-icono" title="Editar" data-accion="editar-usuario" data-id="' + u.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 014 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>' +
          '</button>' +
          '<button class="btn-icono peligro" title="Eliminar" data-accion="eliminar-usuario" data-id="' + u.id + '"' + (esYo ? ' disabled style="opacity:0.4;cursor:not-allowed"' : '') + '>' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>' +
          '</button>' +
        '</div></td>' +
        '</tr>';
    }).join('');
  }

  // ---------- Tabla de solicitantes ----------
  function renderSolicitantes() {
    const solicitantes = Store.getSolicitantes();
    if (solicitantes.length === 0) {
      tbodySolicitantes.innerHTML = '<tr><td colspan="4"><div class="vacio"><div class="titulo">No hay solicitantes registrados</div>Agrega a quienes podrán solicitar equipos.</div></td></tr>';
      return;
    }
    tbodySolicitantes.innerHTML = solicitantes.map(function (s) {
      return '<tr>' +
        '<td><div class="principal">' + UI.escapeHtml(s.nombre) + '</div></td>' +
        '<td><span class="codigo">' + UI.escapeHtml(s.codigo) + '</span></td>' +
        '<td>' + UI.escapeHtml(s.rol) + '</td>' +
        '<td><div class="acciones-fila">' +
          '<button class="btn-icono" title="Editar" data-accion="editar-solicitante" data-id="' + s.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 014 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>' +
          '</button>' +
          '<button class="btn-icono peligro" title="Eliminar" data-accion="eliminar-solicitante" data-id="' + s.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>' +
          '</button>' +
        '</div></td>' +
        '</tr>';
    }).join('');
  }

  // ---------- Acciones de fila (delegación) ----------
  tbodyUsuarios.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.accion === 'editar-usuario') abrirUsuario(id);
    if (btn.dataset.accion === 'eliminar-usuario') abrirEliminarUsuario(id);
  });

  tbodySolicitantes.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-accion]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.accion === 'editar-solicitante') abrirSolicitante(id);
    if (btn.dataset.accion === 'eliminar-solicitante') abrirEliminarSolicitante(id);
  });

  // ---------- Modal usuario (agregar/editar) ----------
  function abrirUsuario(id) {
    editandoUsuarioId = id;
    const lblClave = document.getElementById('lbl-usr-clave');
    const lblConfirmar = document.getElementById('lbl-usr-clave-confirmar');
    const inputClave = document.getElementById('usr-clave');
    const inputConfirmar = document.getElementById('usr-clave-confirmar');
    if (id) {
      const u = Store.getUsuario(id);
      if (!u) return;
      document.getElementById('usr-eyebrow').textContent = 'Usuarios · Editar';
      document.getElementById('usr-titulo').textContent = 'Editar usuario';
      document.getElementById('usr-sub').textContent = 'Actualiza los datos del acceso al sistema.';
      document.getElementById('usr-nombre').value = u.nombre;
      document.getElementById('usr-correo').value = u.correo;
      document.getElementById('usr-rol').value = u.rol;
      document.querySelector('input[name="usr-estado"][value="' + u.activo + '"]').checked = true;
      lblClave.textContent = 'Nueva contraseña (opcional)';
      lblConfirmar.textContent = 'Confirmar nueva contraseña';
      inputClave.placeholder = 'Dejar vacío para mantener la actual';
      inputConfirmar.placeholder = 'Repite la nueva contraseña';
      inputClave.value = '';
      inputConfirmar.value = '';
    } else {
      document.getElementById('usr-eyebrow').textContent = 'Usuarios · Nuevo';
      document.getElementById('usr-titulo').textContent = 'Agregar usuario';
      document.getElementById('usr-sub').textContent = 'Registra un nuevo acceso al sistema.';
      document.getElementById('usr-nombre').value = '';
      document.getElementById('usr-correo').value = '';
      document.getElementById('usr-rol').value = 'operador';
      document.querySelector('input[name="usr-estado"][value="true"]').checked = true;
      lblClave.textContent = 'Contraseña';
      lblConfirmar.textContent = 'Confirmar contraseña';
      inputClave.placeholder = 'Mínimo 6 caracteres';
      inputConfirmar.placeholder = 'Repite la contraseña';
      inputClave.value = '';
      inputConfirmar.value = '';
    }
    UI.openModal('modal-usuario');
  }

  document.getElementById('btn-guardar-usuario').addEventListener('click', async function () {
    const nombre = document.getElementById('usr-nombre').value.trim();
    const correo = document.getElementById('usr-correo').value.trim();
    const rol = document.getElementById('usr-rol').value;
    const activo = document.querySelector('input[name="usr-estado"]:checked').value === 'true';
    const clave = document.getElementById('usr-clave').value;
    const confirmar = document.getElementById('usr-clave-confirmar').value;

    // Validaciones básicas
    if (!nombre || !correo) {
      alert('Completa el nombre y el correo institucional.');
      return;
    }
    if (correo.indexOf('@') === -1) {
      alert('Ingresa un correo institucional válido.');
      return;
    }
    const existente = Store.getUsuarioByCorreo(correo);
    if (existente && existente.id !== editandoUsuarioId) {
      alert('Ya existe un usuario con ese correo.');
      return;
    }

    if (editandoUsuarioId) {
      const datos = { nombre: nombre, correo: correo, rol: rol, activo: activo };
      // La contraseña solo se cambia si se escribe algo en los campos
      if (clave || confirmar) {
        if (clave.length < 6) {
          alert('La nueva contraseña debe tener al menos 6 caracteres.');
          return;
        }
        if (clave !== confirmar) {
          alert('La confirmación no coincide con la nueva contraseña.');
          return;
        }
        const sal = Auth.generarSal();
        datos.sal = sal;
        datos.hashClave = await Auth.hashearClave(clave, sal);
        datos.clave = undefined;
      }
      Store.updateUsuario(editandoUsuarioId, datos);
      // si es el usuario en sesión, actualizar la sesión
      if (sesion && sesion.correo === correo) {
        Auth.actualizarSesion({ correo: correo, nombre: nombre });
      }
      UI.toast('Usuario actualizado correctamente.');
    } else {
      if (!clave) {
        alert('Ingresa una contraseña para el nuevo usuario.');
        return;
      }
      if (clave.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (clave !== confirmar) {
        alert('La confirmación no coincide con la contraseña.');
        return;
      }
      const sal = Auth.generarSal();
      Store.addUsuario({
        nombre: nombre, correo: correo, rol: rol, activo: activo,
        sal: sal, hashClave: await Auth.hashearClave(clave, sal)
      });
      UI.toast('Usuario "' + nombre + '" registrado correctamente.');
    }
    UI.closeModal('modal-usuario');
    renderUsuarios();
  });

  // ---------- Modal eliminar usuario ----------
  function abrirEliminarUsuario(id) {
    const u = Store.getUsuario(id);
    if (!u) return;
    if (sesion && u.correo === sesion.correo) {
      alert('No puedes eliminar tu propio usuario.');
      return;
    }
    eliminandoUsuarioId = id;
    document.getElementById('usr-elim-nombre').textContent = u.nombre;
    document.getElementById('usr-elim-detalle').textContent = u.correo;
    UI.openModal('modal-usuario-eliminar');
  }

  document.getElementById('btn-confirmar-eliminar-usuario').addEventListener('click', function () {
    Store.deleteUsuario(eliminandoUsuarioId);
    UI.toast('El usuario fue eliminado.');
    UI.closeModal('modal-usuario-eliminar');
    renderUsuarios();
  });

  // ---------- Modal solicitante (agregar/editar) ----------
  function abrirSolicitante(id) {
    editandoSolicitanteId = id;
    if (id) {
      const s = Store.getSolicitante(id);
      if (!s) return;
      document.getElementById('sol-eyebrow').textContent = 'Solicitantes · Editar';
      document.getElementById('sol-titulo').textContent = 'Editar solicitante';
      document.getElementById('sol-sub').textContent = 'Actualiza los datos del solicitante.';
      document.getElementById('sol-nombre').value = s.nombre;
      document.getElementById('sol-codigo').value = s.codigo;
      document.getElementById('sol-rol').value = s.rol;
    } else {
      document.getElementById('sol-eyebrow').textContent = 'Solicitantes · Nuevo';
      document.getElementById('sol-titulo').textContent = 'Agregar solicitante';
      document.getElementById('sol-sub').textContent = 'Registra a quien podrá solicitar equipos en préstamo.';
      document.getElementById('sol-nombre').value = '';
      document.getElementById('sol-codigo').value = '';
      document.getElementById('sol-rol').value = '';
    }
    UI.openModal('modal-solicitante');
  }

  document.getElementById('btn-guardar-solicitante').addEventListener('click', function () {
    const nombre = document.getElementById('sol-nombre').value.trim();
    const codigo = document.getElementById('sol-codigo').value.trim();
    const rol = document.getElementById('sol-rol').value.trim();

    // Validaciones básicas
    if (!nombre || !codigo || !rol) {
      alert('Completa todos los campos del solicitante.');
      return;
    }

    if (editandoSolicitanteId) {
      Store.updateSolicitante(editandoSolicitanteId, { nombre: nombre, codigo: codigo, rol: rol });
      UI.toast('Solicitante actualizado correctamente.');
    } else {
      Store.addSolicitante({ nombre: nombre, codigo: codigo, rol: rol });
      UI.toast('Solicitante "' + nombre + '" registrado correctamente.');
    }
    UI.closeModal('modal-solicitante');
    renderSolicitantes();
  });

  // ---------- Modal eliminar solicitante ----------
  function abrirEliminarSolicitante(id) {
    const s = Store.getSolicitante(id);
    if (!s) return;
    eliminandoSolicitanteId = id;
    document.getElementById('sol-elim-nombre').textContent = s.nombre;
    document.getElementById('sol-elim-detalle').textContent = s.codigo + ' · ' + s.rol;
    const aviso = document.getElementById('sol-elim-aviso');
    if (Store.tienePrestamosActivos(id)) {
      aviso.textContent = 'Este solicitante tiene préstamos activos. El historial se conservará, pero registra la devolución antes de eliminarlo.';
      aviso.style.color = 'var(--rojo)';
      document.getElementById('btn-confirmar-eliminar-solicitante').disabled = true;
    } else {
      aviso.textContent = 'El historial de sus préstamos se conservará.';
      aviso.style.color = '';
      document.getElementById('btn-confirmar-eliminar-solicitante').disabled = false;
    }
    UI.openModal('modal-solicitante-eliminar');
  }

  document.getElementById('btn-confirmar-eliminar-solicitante').addEventListener('click', function () {
    Store.deleteSolicitante(eliminandoSolicitanteId);
    UI.toast('El solicitante fue eliminado.');
    UI.closeModal('modal-solicitante-eliminar');
    renderSolicitantes();
  });

  // ---------- Botones cerrar modales ----------
  document.querySelectorAll('[data-cerrar]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modal = btn.closest('.modal');
      if (modal) {
        modal.classList.remove('activo');
        document.body.style.overflow = '';
      }
    });
  });

  // ---------- Sesión y logout ----------
  if (sesion && sesion.nombre) {
    document.getElementById('usuario-nombre').textContent = sesion.nombre;
  }
  document.getElementById('btn-salir').addEventListener('click', function () {
    Auth.logout();
    window.location.href = 'index.html';
  });

  // ---------- Init ----------
  renderUsuarios();
  renderSolicitantes();
}
