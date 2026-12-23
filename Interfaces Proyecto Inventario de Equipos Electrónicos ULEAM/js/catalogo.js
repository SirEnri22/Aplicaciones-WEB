// Lógica del catálogo: filtros, CRUD y acción masiva
if (Auth.requireSession()) {

  // ---------- Estado local ----------
  let seleccion = []; // ids seleccionados
  let editandoId = null;
  let eliminandoId = null;

  // ---------- Referencias ----------
  const tbody = document.getElementById('tabla-equipos');
  const inputBusqueda = document.getElementById('filtro-busqueda');
  const selCategoria = document.getElementById('filtro-categoria');
  const selUbicacion = document.getElementById('filtro-ubicacion');
  const selEstado = document.getElementById('filtro-estado');
  const checkTodos = document.getElementById('check-todos');
  const barraSesion = document.getElementById('barra-sesion');

  // Contadores del sidebar
  document.getElementById('nav-prestamos').textContent = Store.getPrestamosActivos().length;
  document.getElementById('nav-mantenimiento').textContent =
    Store.getEquipos().filter(function (e) { return e.estado === 'mantenimiento'; }).length;

  // ---------- Filtros: poblar selects ----------
  function poblarFiltros() {
    const cats = Store.getCategorias();
    const ubs = Store.getUbicaciones();
    cats.forEach(function (c) {
      const opt = document.createElement('option');
      opt.textContent = c;
      selCategoria.appendChild(opt);
    });
    ubs.forEach(function (u) {
      const opt = document.createElement('option');
      opt.textContent = u;
      selUbicacion.appendChild(opt);
    });
  }

  function equiposFiltrados() {
    const q = inputBusqueda.value.trim().toLowerCase();
    const cat = selCategoria.value;
    const ubi = selUbicacion.value;
    const est = selEstado.value;
    return Store.getEquipos().filter(function (e) {
      if (cat && e.categoria !== cat) return false;
      if (ubi && e.ubicacion !== ubi) return false;
      if (est && e.estado !== est) return false;
      if (q) {
        const haystack = (e.codigo + ' ' + e.nombre + ' ' + e.serie).toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  // ---------- Render de la tabla ----------
  function render() {
    const equipos = equiposFiltrados();
    document.getElementById('contador').textContent = equipos.length;

    // limpiar selección de equipos que ya no existen
    const idsValidos = Store.getEquipos().map(function (e) { return e.id; });
    seleccion = seleccion.filter(function (id) { return idsValidos.indexOf(id) !== -1; });

    if (equipos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="vacio"><div class="titulo">No se encontraron equipos</div>Ajusta los filtros o registra un nuevo equipo.</div></td></tr>';
      actualizarBarra();
      return;
    }

    tbody.innerHTML = equipos.map(function (e) {
      const marcado = seleccion.indexOf(e.id) !== -1;
      return '<tr class="' + (marcado ? 'seleccionada' : '') + '">' +
        '<td class="col-check"><input type="checkbox" data-id="' + e.id + '" ' + (marcado ? 'checked' : '') + '></td>' +
        '<td><span class="codigo">' + UI.escapeHtml(e.codigo) + '</span></td>' +
        '<td><div class="principal">' + UI.escapeHtml(e.nombre) + '</div><div class="secundario">Serie: ' + UI.escapeHtml(e.serie) + '</div></td>' +
        '<td>' + UI.escapeHtml(e.categoria) + '</td>' +
        '<td>' + UI.badgeEstado(e.estado) + '</td>' +
        '<td>' + UI.escapeHtml(e.ubicacion) + '</td>' +
        '<td><div class="acciones-fila">' +
          '<button class="btn-icono" title="Ver detalle" data-accion="detalle" data-id="' + e.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>' +
          '</button>' +
          '<button class="btn-icono" title="Editar" data-accion="editar" data-id="' + e.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 014 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>' +
          '</button>' +
          '<button class="btn-icono peligro" title="Eliminar" data-accion="eliminar" data-id="' + e.id + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>' +
          '</button>' +
        '</div></td>' +
        '</tr>';
    }).join('');

    actualizarBarra();
  }

  // ---------- Selección masiva ----------
  function actualizarBarra() {
    const n = seleccion.length;
    barraSesion.classList.toggle('visible', n > 0);
    document.getElementById('seleccion-texto').textContent = n + (n === 1 ? ' equipo seleccionado' : ' equipos seleccionados');
    document.getElementById('masiva-cantidad').textContent = n + (n === 1 ? ' equipo seleccionado' : ' equipos seleccionados');
    document.getElementById('masiva-nota').textContent = 'La ubicación actual de los ' + n + ' equipos será reemplazada.';
    // estado del checkbox "todos"
    const filtrados = equiposFiltrados();
    const todosMarcados = filtrados.length > 0 && filtrados.every(function (e) { return seleccion.indexOf(e.id) !== -1; });
    checkTodos.checked = todosMarcados;
  }

  tbody.addEventListener('change', function (e) {
    if (e.target.matches('input[type="checkbox"][data-id]')) {
      const id = Number(e.target.dataset.id);
      if (e.target.checked) {
        if (seleccion.indexOf(id) === -1) seleccion.push(id);
      } else {
        seleccion = seleccion.filter(function (x) { return x !== id; });
      }
      render();
    }
  });

  checkTodos.addEventListener('change', function () {
    const filtrados = equiposFiltrados().map(function (e) { return e.id; });
    if (checkTodos.checked) {
      filtrados.forEach(function (id) {
        if (seleccion.indexOf(id) === -1) seleccion.push(id);
      });
    } else {
      seleccion = seleccion.filter(function (id) { return filtrados.indexOf(id) === -1; });
    }
    render();
  });

  document.getElementById('btn-limpiar-sesion').addEventListener('click', function () {
    seleccion = [];
    render();
  });

  document.getElementById('btn-accion-masiva').addEventListener('click', function () {
    if (seleccion.length === 0) return;
    UI.openModal('modal-masiva');
  });

  document.getElementById('btn-aplicar-masiva').addEventListener('click', function () {
    const nuevaUbi = document.getElementById('masiva-ubicacion').value;
    if (!nuevaUbi) {
      alert('Selecciona la nueva ubicación.');
      return;
    }
    Store.moverEquipos(seleccion, nuevaUbi);
    UI.toast('Se actualizó la ubicación de ' + seleccion.length + ' equipo(s).');
    seleccion = [];
    UI.cerrarTodos();
    render();
  });

  // ---------- Acciones de fila (delegación) ----------
  tbody.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-accion]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.accion === 'detalle') abrirDetalle(id);
    if (btn.dataset.accion === 'editar') abrirEditar(id);
    if (btn.dataset.accion === 'eliminar') abrirEliminar(id);
  });

  // ---------- Modal: detalle ----------
  function abrirDetalle(id) {
    const e = Store.getEquipo(id);
    if (!e) return;
    document.getElementById('detalle-nombre').textContent = e.nombre;
    document.getElementById('detalle-serie').textContent = 'Serie: ' + e.serie;
    document.getElementById('detalle-grid').innerHTML =
      '<div class="detalle-item"><div class="etiqueta">Código de activo</div><div class="valor">' + UI.escapeHtml(e.codigo) + '</div></div>' +
      '<div class="detalle-item"><div class="etiqueta">Estado</div><div class="valor">' + UI.badgeEstado(e.estado) + '</div></div>' +
      '<div class="detalle-item"><div class="etiqueta">Categoría</div><div class="valor">' + UI.escapeHtml(e.categoria) + '</div></div>' +
      '<div class="detalle-item"><div class="etiqueta">Ubicación</div><div class="valor">' + UI.escapeHtml(e.ubicacion) + '</div></div>' +
      '<div class="detalle-item completo"><div class="etiqueta">Observaciones</div><div class="valor" style="font-weight:400">' + UI.escapeHtml(e.observaciones || 'Sin observaciones') + '</div></div>';
    document.getElementById('detalle-editar').onclick = function () {
      UI.closeModal('modal-detalle');
      abrirEditar(id);
    };
    UI.openModal('modal-detalle');
  }

  // ---------- Modal: agregar ----------
  document.getElementById('btn-nuevo').addEventListener('click', function () {
    document.getElementById('form-agregar').reset();
    UI.openModal('modal-agregar');
  });

  // zona de archivo (básica)
  const zonaArchivo = document.getElementById('zona-archivo-agg');
  const inputArchivo = document.getElementById('archivo-agg');
  zonaArchivo.addEventListener('click', function () { inputArchivo.click(); });
  inputArchivo.addEventListener('change', function () {
    if (inputArchivo.files.length) {
      zonaArchivo.innerHTML = '<div class="archivo-elegido"><span>' + UI.escapeHtml(inputArchivo.files[0].name) + '</span><button type="button" id="quitar-archivo">Cambiar</button></div>';
      document.getElementById('quitar-archivo').addEventListener('click', function (ev) {
        ev.stopPropagation();
        inputArchivo.value = '';
        restaurarZona();
      });
    }
  });
  function restaurarZona() {
    zonaArchivo.innerHTML = '<div class="icono"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg></div>Arrastra tu archivo aquí o selecciona desde tu dispositivo<div class="ayuda">JPG, PNG o PDF · Máximo 10 MB</div>';
  }

  document.getElementById('btn-guardar-agregar').addEventListener('click', function () {
    const codigo = document.getElementById('agg-codigo').value.trim();
    const nombre = document.getElementById('agg-nombre').value.trim();
    const serie = document.getElementById('agg-serie').value.trim();
    const categoria = document.getElementById('agg-categoria').value;
    const ubicacion = document.getElementById('agg-ubicacion').value;
    const estado = document.querySelector('input[name="agg-estado"]:checked').value;

    // Validaciones básicas
    if (!codigo || !nombre || !serie) {
      alert('Completa los campos obligatorios: código, nombre y serie.');
      return;
    }
    if (!categoria || !ubicacion) {
      alert('Selecciona la categoría y la ubicación.');
      return;
    }
    if (Store.getEquipoByCodigo(codigo)) {
      alert('Ya existe un equipo con ese código de activo.');
      return;
    }

    Store.addEquipo({
      codigo: codigo,
      nombre: nombre,
      serie: serie,
      categoria: categoria,
      ubicacion: ubicacion,
      estado: estado,
      observaciones: ''
    });
    UI.toast('Equipo "' + nombre + '" registrado correctamente.');
    UI.closeModal('modal-agregar');
    render();
  });

  // ---------- Modal: editar ----------
  function abrirEditar(id) {
    const e = Store.getEquipo(id);
    if (!e) return;
    editandoId = id;
    document.getElementById('edt-codigo').value = e.codigo;
    document.getElementById('edt-nombre').value = e.nombre;
    document.getElementById('edt-serie').value = e.serie;
    document.getElementById('edt-categoria').value = e.categoria;
    document.getElementById('edt-ubicacion').value = e.ubicacion;
    document.getElementById('edt-obs').value = e.observaciones || '';
    // estado: disponible o mantenimiento (si está prestado, marcar disponible al editar)
    const estadoRadio = e.estado === 'mantenimiento'
      ? document.querySelector('input[name="edt-estado"][value="mantenimiento"]')
      : document.querySelector('input[name="edt-estado"][value="disponible"]');
    estadoRadio.checked = true;
    UI.openModal('modal-editar');
  }

  document.getElementById('btn-guardar-editar').addEventListener('click', function () {
    const nombre = document.getElementById('edt-nombre').value.trim();
    const serie = document.getElementById('edt-serie').value.trim();
    if (!nombre || !serie) {
      alert('El nombre y la serie no pueden quedar vacíos.');
      return;
    }
    // Si el equipo está prestado, no cambiar el estado desde aquí
    const actual = Store.getEquipo(editandoId);
    const nuevoEstado = actual.estado === 'prestado'
      ? 'prestado'
      : document.querySelector('input[name="edt-estado"]:checked').value;

    Store.updateEquipo(editandoId, {
      nombre: nombre,
      serie: serie,
      categoria: document.getElementById('edt-categoria').value,
      ubicacion: document.getElementById('edt-ubicacion').value,
      estado: nuevoEstado,
      observaciones: document.getElementById('edt-obs').value.trim()
    });
    UI.toast('Cambios guardados correctamente.');
    UI.closeModal('modal-editar');
    render();
  });

  // ---------- Modal: eliminar ----------
  function abrirEliminar(id) {
    const e = Store.getEquipo(id);
    if (!e) return;
    eliminandoId = id;
    document.getElementById('elim-nombre').textContent = e.nombre;
    document.getElementById('elim-detalle').textContent = 'Código ' + e.codigo + ' · Serie ' + e.serie;
    UI.openModal('modal-eliminar');
  }

  document.getElementById('btn-confirmar-eliminar').addEventListener('click', function () {
    const e = Store.getEquipo(eliminandoId);
    if (!e) return;
    if (e.estado === 'prestado') {
      alert('Este equipo tiene un préstamo activo. Registra la devolución antes de eliminarlo.');
      return;
    }
    Store.deleteEquipo(eliminandoId);
    UI.toast('El equipo fue eliminado del inventario.');
    UI.closeModal('modal-eliminar');
    render();
  });

  // ---------- Exportar CSV (básico) ----------
  document.getElementById('btn-exportar').addEventListener('click', function () {
    const equipos = equiposFiltrados();
    let csv = 'Codigo,Nombre,Serie,Categoria,Estado,Ubicacion\n';
    equipos.forEach(function (e) {
      csv += [e.codigo, e.nombre, e.serie, e.categoria, e.estado, e.ubicacion].join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'catalogo_inventario.csv';
    a.click();
    UI.toast('Catálogo exportado (' + equipos.length + ' equipos).');
  });

  // ---------- Filtros en vivo ----------
  [inputBusqueda, selCategoria, selUbicacion, selEstado].forEach(function (el) {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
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
  poblarFiltros();
  // Si llega el filtro por URL (ej. catalogo.html?estado=mantenimiento)
  const params = new URLSearchParams(window.location.search);
  const estadoUrl = params.get('estado');
  if (estadoUrl && ['disponible', 'prestado', 'mantenimiento'].indexOf(estadoUrl) !== -1) {
    selEstado.value = estadoUrl;
  }
  render();
}
