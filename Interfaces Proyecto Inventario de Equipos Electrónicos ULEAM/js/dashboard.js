// Lógica del dashboard
if (Auth.requireSession()) {

  document.getElementById('fecha-hoy').textContent = UI.hoyLargo();

  // Contadores del sidebar
  document.getElementById('nav-prestamos').textContent = Store.getPrestamosActivos().length;
  document.getElementById('nav-mantenimiento').textContent =
    Store.getEquipos().filter(function (e) { return e.estado === 'mantenimiento'; }).length;

  // KPIs
  const stats = Store.stats();
  document.getElementById('kpi-total').textContent = stats.total.toLocaleString('es');
  document.getElementById('kpi-disponibles').textContent = stats.disponibles.toLocaleString('es');
  document.getElementById('kpi-prestamos').textContent = stats.prestados.toLocaleString('es');
  document.getElementById('kpi-mantenimiento').textContent = stats.mantenimiento.toLocaleString('es');
  document.getElementById('kpi-pct-disp').textContent = String(stats.pctDisponibles).replace('.', ',') + ' %';
  document.getElementById('kpi-pct-pres').textContent = String(stats.pctPrestamos).replace('.', ',') + ' %';
  document.getElementById('kpi-pct-mant').textContent = String(stats.pctMantenimiento).replace('.', ',') + ' %';

  // Tabla de préstamos recientes (los activos más recientes primero)
  const activos = Store.getPrestamosActivos()
    .sort(function (a, b) { return b.id - a.id; })
    .slice(0, 6);

  const tbody = document.getElementById('tabla-recientes');
  if (activos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5"><div class="vacio"><div class="titulo">No hay préstamos activos</div>Cuando se registre un préstamo aparecerá aquí.</div></td></tr>';
  } else {
    tbody.innerHTML = activos.map(function (p) {
      const equipo = Store.getEquipo(p.equipoId);
      const sol = Store.getSolicitante(p.solicitanteId);
      if (!equipo || !sol) return '';
      return '<tr>' +
        '<td><span class="codigo">' + UI.escapeHtml(equipo.codigo) + '</span></td>' +
        '<td><div class="principal">' + UI.escapeHtml(equipo.nombre) + '</div></td>' +
        '<td><div class="enlace">' + UI.escapeHtml(sol.nombre) + '</div><div class="secundario">' + UI.escapeHtml(sol.rol) + '</div></td>' +
        '<td>' + UI.formatDate(p.fechaPrevista) + '</td>' +
        '<td>' + UI.badgePrestamo(p.fechaPrevista) + '</td>' +
        '</tr>';
    }).join('');
  }

  // Sesión y logout
  const sesion = Auth.getSession();
  if (sesion && sesion.nombre) {
    document.getElementById('usuario-nombre').textContent = sesion.nombre;
  }
  document.getElementById('btn-salir').addEventListener('click', function () {
    Auth.logout();
    window.location.href = 'index.html';
  });
}
