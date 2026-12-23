// Lógica de préstamos y devoluciones
if (Auth.requireSession()) {

  let prestarPendiente = null; // datos del préstamo a confirmar
  let devolverPendienteId = null; // id del préstamo a devolver

  const tbodyActivos = document.getElementById('tabla-activos');
  const tbodyHistorial = document.getElementById('tabla-historial');
  const formPrestamo = document.getElementById('form-prestamo');

  // Contadores del sidebar
  function refrescarContadores() {
    document.getElementById('nav-prestamos').textContent = Store.getPrestamosActivos().length;
    document.getElementById('nav-mantenimiento').textContent =
      Store.getEquipos().filter(function (e) { return e.estado === 'mantenimiento'; }).length;
    const n = Store.getPrestamosActivos().length;
    document.getElementById('pill-activos').textContent = n;
    document.getElementById('pill-activos-2').textContent = n;
  }

  // ---------- Pestañas ----------
  document.querySelectorAll('.pestana').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.pestana').forEach(function (t) { t.classList.remove('activa'); });
      tab.classList.add('activa');
      const esActivos = tab.dataset.pestana === 'activos';
      document.getElementById('pestana-activos').style.display = esActivos ? '' : 'none';
      document.getElementById('pestana-historial').style.display = esActivos ? 'none' : '';
    });
  });

  // ---------- Mostrar/ocultar formulario ----------
  function mostrarFormulario() {
    formPrestamo.style.display = 'block';
    poblarSelects();
    // fecha mínima: hoy
    document.getElementById('pre-fecha').min = UI.hoyIso();
    formPrestamo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.getElementById('btn-mostrar-form').addEventListener('click', mostrarFormulario);
  document.getElementById('btn-registrar-top').addEventListener('click', function (e) {
    e.preventDefault();
    mostrarFormulario();
  });

  // ---------- Poblar selects del formulario ----------
  function poblarSelects() {
    const selSol = document.getElementById('pre-solicitante');
    const selEq = document.getElementById('pre-equipo');

    selSol.innerHTML = '<option value="">Seleccionar por nombre o ID</option>';
    Store.getSolicitantes().forEach(function (s) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.nombre + ' (' + s.codigo + ')';
      selSol.appendChild(opt);
    });

    selEq.innerHTML = '<option value="">Seleccionar equipo</option>';
    Store.getEquiposDisponibles().forEach(function (e) {
      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = e.codigo + ' · ' + e.nombre;
      selEq.appendChild(opt);
    });
  }

  // ---------- Confirmar préstamo ----------
  document.getElementById('btn-confirmar-prestamo').addEventListener('click', function () {
    const solicitanteId = document.getElementById('pre-solicitante').value;
    const equipoId = document.getElementById('pre-equipo').value;
    const fecha = document.getElementById('pre-fecha').value;

    // Validaciones básicas
    if (!solicitanteId || !equipoId || !fecha) {
      alert('Completa todos los campos para registrar el préstamo.');
      return;
    }
    if (fecha < UI.hoyIso()) {
      alert('La fecha de devolución no puede ser anterior a hoy.');
      return;
    }

    const sol = Store.getSolicitante(solicitanteId);
    const eq = Store.getEquipo(equipoId);
    prestarPendiente = { solicitanteId: Number(solicitanteId), equipoId: Number(equipoId), fechaPrevista: fecha };

    document.getElementById('cfm-solicitante').textContent = sol.nombre + ' · ' + sol.codigo + ' (' + sol.rol + ')';
    document.getElementById('cfm-equipo').textContent = eq.nombre;
    document.getElementById('cfm-serie').textContent = eq.serie;
    document.getElementById('cfm-salida').textContent = UI.formatDate(UI.hoyIso());
    document.getElementById('cfm-devolucion').textContent = UI.formatDate(fecha);
    UI.openModal('modal-confirmar-prestamo');
  });

  document.getElementById('btn-guardar-prestamo').addEventListener('click', function () {
    if (!prestarPendiente) return;
    const p = Store.addPrestamo({
      equipoId: prestarPendiente.equipoId,
      solicitanteId: prestarPendiente.solicitanteId,
      fechaSalida: UI.hoyIso(),
      fechaPrevista: prestarPendiente.fechaPrevista,
      observaciones: ''
    });

    const sol = Store.getSolicitante(p.solicitanteId);
    const eq = Store.getEquipo(p.equipoId);
    document.getElementById('ok-prestamo-resumen').innerHTML =
      UI.escapeHtml(sol.nombre) + ' · ' + UI.escapeHtml(eq.nombre) +
      '<span>Devolución prevista: ' + UI.formatDate(p.fechaPrevista) + '</span>';

    UI.closeModal('modal-confirmar-prestamo');
    UI.openModal('modal-prestamo-ok');

    // limpiar formulario
    formPrestamo.reset();
    prestarPendiente = null;
    render();
  });

  // ---------- Tabla de activos ----------
  function render() {
    refrescarContadores();

    const activos = Store.getPrestamosActivos().sort(function (a, b) { return b.id - a.id; });
    if (activos.length === 0) {
      tbodyActivos.innerHTML = '<tr><td colspan="5"><div class="vacio"><div class="titulo">No hay préstamos activos</div>Registra un nuevo préstamo para comenzar.</div></td></tr>';
    } else {
      tbodyActivos.innerHTML = activos.map(function (p) {
        const eq = Store.getEquipo(p.equipoId);
        const sol = Store.getSolicitante(p.solicitanteId);
        if (!eq || !sol) return '';
        const vencido = UI.diasEntre(UI.hoyIso(), p.fechaPrevista) < 0;
        return '<tr>' +
          '<td><div class="principal">' + UI.escapeHtml(sol.nombre) + '</div><div class="secundario">' + UI.escapeHtml(sol.codigo) + '</div></td>' +
          '<td><div class="enlace">' + UI.escapeHtml(eq.nombre) + '</div><div class="secundario">' + UI.escapeHtml(eq.codigo) + '</div></td>' +
          '<td>' + UI.formatDate(p.fechaSalida) + '</td>' +
          '<td>' + UI.formatDate(p.fechaPrevista) + ' ' + UI.badgePrestamo(p.fechaPrevista) + '</td>' +
          '<td><button class="btn btn-secundario" data-devolver="' + p.id + '" style="color:' + (vencido ? 'var(--rojo)' : 'var(--verde-oscuro)') + '; border-color:' + (vencido ? '#fecaca' : 'var(--verde-claro)') + '">✓ Registrar Devolución</button></td>' +
          '</tr>';
      }).join('');
    }

    const historial = Store.getHistorial().sort(function (a, b) { return b.id - a.id; });
    if (historial.length === 0) {
      tbodyHistorial.innerHTML = '<tr><td colspan="5"><div class="vacio"><div class="titulo">Sin devoluciones registradas</div>Cuando se devuelva un equipo aparecerá aquí.</div></td></tr>';
    } else {
      tbodyHistorial.innerHTML = historial.map(function (p) {
        const eq = Store.getEquipo(p.equipoId);
        const sol = Store.getSolicitante(p.solicitanteId);
        if (!eq || !sol) return '';
        const estadoDev = p.estadoEquipo === 'mantenimiento'
          ? '<span class="badge badge-ambar">Mantenimiento</span>'
          : '<span class="badge badge-verde">Buen estado</span>';
        return '<tr>' +
          '<td><div class="principal">' + UI.escapeHtml(sol.nombre) + '</div><div class="secundario">' + UI.escapeHtml(sol.codigo) + '</div></td>' +
          '<td><div class="enlace">' + UI.escapeHtml(eq.nombre) + '</div><div class="secundario">' + UI.escapeHtml(eq.codigo) + '</div></td>' +
          '<td>' + UI.formatDate(p.fechaSalida) + '</td>' +
          '<td>' + UI.formatDate(p.fechaReal) + '</td>' +
          '<td>' + estadoDev + (p.observaciones ? '<div class="secundario">' + UI.escapeHtml(p.observaciones) + '</div>' : '') + '</td>' +
          '</tr>';
      }).join('');
    }
  }

  // ---------- Registrar devolución ----------
  tbodyActivos.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-devolver]');
    if (!btn) return;
    const id = Number(btn.dataset.devolver);
    const p = Store.getPrestamos().find(function (x) { return x.id === id; });
    if (!p) return;
    const eq = Store.getEquipo(p.equipoId);
    const sol = Store.getSolicitante(p.solicitanteId);
    devolverPendienteId = id;

    document.getElementById('dev-equipo').textContent = eq.nombre + ' · ' + eq.codigo;
    document.getElementById('dev-solicitante').textContent = sol.nombre;
    document.getElementById('dev-fecha').textContent = UI.formatDate(UI.hoyIso()) + ' (Hoy)';
    document.getElementById('dev-obs').value = '';
    document.querySelector('input[name="dev-estado"][value="bueno"]').checked = true;
    UI.openModal('modal-devolucion');
  });

  document.getElementById('btn-guardar-devolucion').addEventListener('click', function () {
    if (!devolverPendienteId) return;
    const estado = document.querySelector('input[name="dev-estado"]:checked').value;
    const obs = document.getElementById('dev-obs').value.trim();
    const p = Store.cerrarPrestamo(devolverPendienteId, estado, obs);

    const eq = Store.getEquipo(p.equipoId);
    const sol = Store.getSolicitante(p.solicitanteId);
    const estadoTxt = estado === 'mantenimiento' ? 'Mantenimiento' : 'Disponible';
    document.getElementById('ok-devolucion-resumen').innerHTML =
      UI.escapeHtml(eq.nombre) + ' · ' + UI.escapeHtml(eq.codigo) +
      '<span>Estado: ' + estadoTxt + ' · ' + UI.escapeHtml(sol.nombre) + '</span>';

    UI.closeModal('modal-devolucion');
    UI.openModal('modal-devolucion-ok');
    devolverPendienteId = null;
    render();
  });

  document.getElementById('btn-volver-prestamos').addEventListener('click', function () {
    UI.cerrarTodos();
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
  const sesion = Auth.getSession();
  if (sesion && sesion.nombre) {
    document.getElementById('usuario-nombre').textContent = sesion.nombre;
  }
  document.getElementById('btn-salir').addEventListener('click', function () {
    Auth.logout();
    window.location.href = 'index.html';
  });

  // ---------- Init ----------
  render();
}
