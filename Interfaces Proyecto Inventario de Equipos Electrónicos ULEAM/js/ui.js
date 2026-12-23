// Helpers de interfaz: modales, toasts, fechas, badges
const UI = (function () {

  function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto == null ? '' : String(texto);
    return div.innerHTML;
  }

  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function formatDate(iso) {
    if (!iso) return '—';
    const partes = iso.split('-');
    if (partes.length !== 3) return iso;
    return partes[2] + ' ' + MESES[Number(partes[1]) - 1] + ' ' + partes[0];
  }

  function hoyLargo() {
    const d = new Date();
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return dias[d.getDay()] + ', ' + d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear();
  }

  function diasEntre(iso1, iso2) {
    const a = new Date(iso1 + 'T00:00:00');
    const b = new Date(iso2 + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function hoyIso() {
    return new Date().toISOString().slice(0, 10);
  }

  // Badge de estado del equipo
  function badgeEstado(estado) {
    const mapa = {
      disponible: ['badge-verde', 'Disponible'],
      prestado: ['badge-azul', 'Prestado'],
      mantenimiento: ['badge-ambar', 'Mantenimiento']
    };
    const info = mapa[estado] || ['badge-gris', estado];
    return '<span class="badge ' + info[0] + '">' + info[1] + '</span>';
  }

  // Badge del estado del préstamo en el dashboard
  function badgePrestamo(fechaPrevista) {
    const dias = diasEntre(hoyIso(), fechaPrevista);
    if (dias < 0) return '<span class="badge badge-rojo">Vencido</span>';
    if (dias <= 3) return '<span class="badge badge-ambar">Por vencer</span>';
    return '<span class="badge badge-verde">Activo</span>';
  }

  // Modales: los IDs deben existir en el HTML
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('activo');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('activo');
      document.body.style.overflow = '';
    }
  }

  function cerrarTodos() {
    document.querySelectorAll('.modal.activo').forEach(function (m) {
      m.classList.remove('activo');
    });
    document.body.style.overflow = '';
  }

  // Toast de confirmación
  function toast(mensaje, tipo) {
    let cont = document.getElementById('toast-cont');
    if (!cont) {
      cont = document.createElement('div');
      cont.id = 'toast-cont';
      document.body.appendChild(cont);
    }
    const el = document.createElement('div');
    el.className = 'toast toast-' + (tipo || 'exito');
    el.textContent = mensaje;
    cont.appendChild(el);
    setTimeout(function () {
      el.classList.add('salir');
      setTimeout(function () { el.remove(); }, 300);
    }, 2800);
  }

  // Cerrar modales con clic en el fondo y tecla Escape
  document.addEventListener('click', function (e) {
    if (e.target.classList.contains('modal')) {
      e.target.classList.remove('activo');
      document.body.style.overflow = '';
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrarTodos();
  });

  // Campana de notificaciones: cuenta préstamos vencidos reales
  function initNotificaciones() {
    const btn = document.getElementById('btn-notificaciones');
    if (!btn || typeof Store === 'undefined') return;
    const vencidos = Store.getPrestamosActivos().filter(function (p) {
      return diasEntre(hoyIso(), p.fechaPrevista) < 0;
    }).length;
    let punto = btn.querySelector('.punto');
    if (vencidos > 0) {
      if (!punto) {
        punto = document.createElement('span');
        punto.className = 'punto';
        btn.appendChild(punto);
      }
      punto.textContent = vencidos;
      btn.title = vencidos + (vencidos === 1 ? ' préstamo vencido' : ' préstamos vencidos');
    } else {
      if (punto) punto.remove();
      btn.title = 'Sin notificaciones';
    }
  }

  // Clic en la campana → ir a préstamos
  document.addEventListener('click', function (e) {
    if (e.target.closest('#btn-notificaciones')) {
      window.location.href = 'prestamos.html';
    }
  });

  return {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    hoyLargo: hoyLargo,
    hoyIso: hoyIso,
    diasEntre: diasEntre,
    badgeEstado: badgeEstado,
    badgePrestamo: badgePrestamo,
    openModal: openModal,
    closeModal: closeModal,
    cerrarTodos: cerrarTodos,
    toast: toast,
    initNotificaciones: initNotificaciones
  };
})();

// Inicializar campana si la página la tiene
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function () { UI.initNotificaciones(); });
} else {
  UI.initNotificaciones();
}
