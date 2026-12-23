// Store central con datos simulados en localStorage
const Store = (function () {
  const KEY_EQUIPOS = 'inv_equipos';
  const KEY_PRESTAMOS = 'inv_prestamos';
  const KEY_SOLICITANTES = 'inv_solicitantes';
  const KEY_USUARIOS = 'inv_usuarios';

  function daysFromNow(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function seedEquipos() {
    return [
      { id: 1, codigo: 'LAP-0248', nombre: 'Laptop Dell Latitude 5420', serie: 'DL5420-0248', categoria: 'Laptops', ubicacion: 'Lab 101', estado: 'prestado', observaciones: 'Equipo en buen estado · cargador incluido' },
      { id: 2, codigo: 'LAP-0316', nombre: 'Laptop Lenovo ThinkPad E14', serie: 'LN-E14-0316', categoria: 'Laptops', ubicacion: 'Lab 101', estado: 'disponible', observaciones: 'Equipo en buen estado' },
      { id: 3, codigo: 'PRO-0017', nombre: 'Proyector Epson PowerLite X49', serie: 'EP-X49-0017', categoria: 'Proyectores', ubicacion: 'Lab 202', estado: 'mantenimiento', observaciones: 'Lámpara con bajo rendimiento' },
      { id: 4, codigo: 'OSC-0063', nombre: 'Osciloscopio Rigol DS1054Z', serie: 'RG-1054-0063', categoria: 'Instrumentación', ubicacion: 'Lab Electrónica', estado: 'disponible', observaciones: 'Calibrado en marzo 2026' },
      { id: 5, codigo: 'ROB-0042', nombre: 'Kit de robótica Arduino Education', serie: 'ARD-EDU-0042', categoria: 'Robótica', ubicacion: 'Lab Mecatrónica', estado: 'disponible', observaciones: 'Kit completo con 12 sensores' },
      { id: 6, codigo: 'MAC-0009', nombre: 'MacBook Pro 14” M3', serie: 'C02ZQ8LQMD6T', categoria: 'Laptops', ubicacion: 'Lab 101', estado: 'prestado', observaciones: 'Equipo de edición multimedia' },
      { id: 7, codigo: 'CAM-0021', nombre: 'Cámara Canon EOS R50', serie: 'CN-R50-0021', categoria: 'Cámaras', ubicacion: 'Lab Multimedia', estado: 'prestado', observaciones: 'Incluye lente 18-45mm y tarjeta SD' },
      { id: 8, codigo: 'IMP-0088', nombre: 'Impresora HP LaserJet Pro M404', serie: 'HP-LJ-0088', categoria: 'Impresoras', ubicacion: 'Almacén', estado: 'disponible', observaciones: 'Tóner al 60%' },
      { id: 9, codigo: 'MON-0142', nombre: 'Monitor LG UltraGear 27”', serie: 'LG-UG27-0142', categoria: 'Monitores', ubicacion: 'Lab 101', estado: 'disponible', observaciones: 'Panel IPS 144Hz' },
      { id: 10, codigo: 'TAB-0055', nombre: 'Tablet Samsung Galaxy Tab S9', serie: 'SS-TABS9-0055', categoria: 'Tablets', ubicacion: 'Lab 202', estado: 'disponible', observaciones: 'Con funda y lápiz stylus' },
      { id: 11, codigo: 'FUN-0033', nombre: 'Fuente de poder Keithley 2231', serie: 'KE-2231-0033', categoria: 'Instrumentación', ubicacion: 'Lab Electrónica', estado: 'mantenimiento', observaciones: 'Canal 2 con falla intermitente' },
      { id: 12, codigo: 'MUL-0012', nombre: 'Multímetro Fluke 87V', serie: 'FL-87V-0012', categoria: 'Instrumentación', ubicacion: 'Lab Electrónica', estado: 'disponible', observaciones: 'Con puntas de prueba originales' },
      { id: 13, codigo: 'ROS-0007', nombre: 'Robot educativo mBot Neo', serie: 'MB-NEO-0007', categoria: 'Robótica', ubicacion: 'Lab Mecatrónica', estado: 'prestado', observaciones: 'Para taller de control' },
      { id: 14, codigo: 'PRO-0029', nombre: 'Proyector BenQ TH585', serie: 'BQ-TH585-0029', categoria: 'Proyectores', ubicacion: 'Lab 202', estado: 'disponible', observaciones: 'Buen estado de imagen' },
      { id: 15, codigo: 'LAP-0402', nombre: 'Laptop HP ProBook 440 G9', serie: 'HP-PB440-0402', categoria: 'Laptops', ubicacion: 'Lab 101', estado: 'disponible', observaciones: 'Equipo de préstamo docente' },
      { id: 16, codigo: 'CAM-0014', nombre: 'Webcam Logitech C920 HD', serie: 'LG-C920-0014', categoria: 'Cámaras', ubicacion: 'Almacén', estado: 'disponible', observaciones: 'Full HD 1080p' },
      { id: 17, codigo: 'TAB-0061', nombre: 'Tablet Lenovo Tab P11 Pro', serie: 'LN-P11-0061', categoria: 'Tablets', ubicacion: 'Lab 202', estado: 'mantenimiento', observaciones: 'Pantalla con falla de tactil' },
      { id: 18, codigo: 'AUR-0090', nombre: 'Audífonos Sony WH-1000XM5', serie: 'SN-XM5-0090', categoria: 'Accesorios', ubicacion: 'Almacén', estado: 'disponible', observaciones: 'Cancelación de ruido activa' }
    ];
  }

  function seedSolicitantes() {
    return [
      { id: 1, nombre: 'Valeria Mendoza', codigo: 'EST-20230931', rol: 'Estudiante · Electrónica' },
      { id: 2, nombre: 'Diego Cárdenas', codigo: 'EST-20224518', rol: 'Estudiante · Informática' },
      { id: 3, nombre: 'Sofía Andrade', codigo: 'EST-20241209', rol: 'Estudiante · Mecatrónica' },
      { id: 4, nombre: 'Carlos Mendoza', codigo: 'DOC-20150104', rol: 'Docente · Informática' },
      { id: 5, nombre: 'Lucía Fernández', codigo: 'EST-20231112', rol: 'Estudiante · Electrónica' },
      { id: 6, nombre: 'Javier Torres', codigo: 'DOC-20180233', rol: 'Docente · Física' }
    ];
  }

  function seedPrestamos() {
    return [
      { id: 1, equipoId: 6, solicitanteId: 1, fechaSalida: daysFromNow(-4), fechaPrevista: daysFromNow(3), fechaReal: null, estadoEquipo: null, observaciones: '', activo: true },
      { id: 2, equipoId: 7, solicitanteId: 2, fechaSalida: daysFromNow(-5), fechaPrevista: daysFromNow(2), fechaReal: null, estadoEquipo: null, observaciones: '', activo: true },
      { id: 3, equipoId: 1, solicitanteId: 4, fechaSalida: daysFromNow(-3), fechaPrevista: daysFromNow(4), fechaReal: null, estadoEquipo: null, observaciones: '', activo: true },
      { id: 4, equipoId: 13, solicitanteId: 5, fechaSalida: daysFromNow(-2), fechaPrevista: daysFromNow(5), fechaReal: null, estadoEquipo: null, observaciones: '', activo: true },
      { id: 5, equipoId: 9, solicitanteId: 6, fechaSalida: daysFromNow(-14), fechaPrevista: daysFromNow(-7), fechaReal: daysFromNow(-7), estadoEquipo: 'bueno', observaciones: 'Entrega sin novedades', activo: false },
      { id: 6, equipoId: 10, solicitanteId: 3, fechaSalida: daysFromNow(-20), fechaPrevista: daysFromNow(-13), fechaReal: daysFromNow(-12), estadoEquipo: 'mantenimiento', observaciones: 'Funda con rayones', activo: false }
    ];
  }

  // Cuentas semilla con sal + hash SHA-256(sal + '1234'); ninguna clave en claro
  function seedUsuarios() {
    return [
      { id: 1, nombre: 'Ruber Naranjo', correo: 'ruber.naranjo@universidad.edu', rol: 'administrador', activo: true, sal: '9f86d081884c7d65', hashClave: '6cc3663915258f6a3f4bed4f8748739cfec950fd9f5af8c8b752693edc34e3bd' },
      { id: 2, nombre: 'Ana Zambrano', correo: 'ana.zambrano@universidad.edu', rol: 'operador', activo: true, sal: 'a5f3c2e1d0b9a877', hashClave: '3d1ff904f725c21022cd22a599f734b3c8be36d47681d8ba045a23938701ef36' },
      { id: 3, nombre: 'Luis Ponce', correo: 'luis.ponce@universidad.edu', rol: 'consulta', activo: true, sal: '1122334455667788', hashClave: '3e64568521e9fd57d606486c345a439b52e399117fb6e032174d2149d5c8e747' },
      { id: 4, nombre: 'Marta Ruiz', correo: 'marta.ruiz@universidad.edu', rol: 'operador', activo: false, sal: 'ffee001122334455', hashClave: 'f072853cf391f66fdeb632079092a0629e1d3107ad1d3c5e4b14b073379690a7' }
    ];
  }

  function load(key, seedFn) {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    const data = seedFn();
    localStorage.setItem(key, JSON.stringify(data));
    return data;
  }

  function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function nextId(list) {
    return list.length ? Math.max.apply(null, list.map(function (x) { return x.id; })) + 1 : 1;
  }

  return {
    getEquipos: function () { return load(KEY_EQUIPOS, seedEquipos); },
    getEquiposDisponibles: function () { return this.getEquipos().filter(function (e) { return e.estado === 'disponible'; }); },
    getEquipo: function (id) { return this.getEquipos().find(function (e) { return e.id === Number(id); }); },
    getEquipoByCodigo: function (codigo) { return this.getEquipos().find(function (e) { return e.codigo === codigo; }); },
    addEquipo: function (equipo) {
      const equipos = this.getEquipos();
      equipo.id = nextId(equipos);
      equipos.push(equipo);
      save(KEY_EQUIPOS, equipos);
      return equipo;
    },
    updateEquipo: function (id, datos) {
      const equipos = this.getEquipos();
      const idx = equipos.findIndex(function (e) { return e.id === Number(id); });
      if (idx === -1) return null;
      equipos[idx] = Object.assign(equipos[idx], datos);
      save(KEY_EQUIPOS, equipos);
      return equipos[idx];
    },
    deleteEquipo: function (id) {
      const equipos = this.getEquipos().filter(function (e) { return e.id !== Number(id); });
      save(KEY_EQUIPOS, equipos);
    },
    moverEquipos: function (ids, nuevaUbicacion) {
      const equipos = this.getEquipos();
      equipos.forEach(function (e) {
        if (ids.indexOf(e.id) !== -1) e.ubicacion = nuevaUbicacion;
      });
      save(KEY_EQUIPOS, equipos);
    },
    getPrestamos: function () { return load(KEY_PRESTAMOS, seedPrestamos); },
    getPrestamosActivos: function () { return this.getPrestamos().filter(function (p) { return p.activo; }); },
    getHistorial: function () { return this.getPrestamos().filter(function (p) { return !p.activo; }); },
    addPrestamo: function (prestamo) {
      const prestamos = this.getPrestamos();
      prestamo.id = nextId(prestamos);
      prestamo.activo = true;
      prestamo.fechaReal = null;
      prestamo.estadoEquipo = null;
      prestamos.push(prestamo);
      save(KEY_PRESTAMOS, prestamos);
      this.updateEquipo(prestamo.equipoId, { estado: 'prestado' });
      return prestamo;
    },
    cerrarPrestamo: function (id, estadoEquipo, observaciones) {
      const prestamos = this.getPrestamos();
      const p = prestamos.find(function (x) { return x.id === Number(id); });
      if (!p) return null;
      p.activo = false;
      p.fechaReal = new Date().toISOString().slice(0, 10);
      p.estadoEquipo = estadoEquipo;
      p.observaciones = observaciones || '';
      save(KEY_PRESTAMOS, prestamos);
      this.updateEquipo(p.equipoId, { estado: estadoEquipo === 'mantenimiento' ? 'mantenimiento' : 'disponible' });
      return p;
    },
    getSolicitantes: function () { return load(KEY_SOLICITANTES, seedSolicitantes); },
    getSolicitante: function (id) { return this.getSolicitantes().find(function (s) { return s.id === Number(id); }); },
    addSolicitante: function (sol) {
      const lista = this.getSolicitantes();
      sol.id = nextId(lista);
      lista.push(sol);
      save(KEY_SOLICITANTES, lista);
      return sol;
    },
    updateSolicitante: function (id, datos) {
      const lista = this.getSolicitantes();
      const idx = lista.findIndex(function (s) { return s.id === Number(id); });
      if (idx === -1) return null;
      lista[idx] = Object.assign(lista[idx], datos);
      save(KEY_SOLICITANTES, lista);
      return lista[idx];
    },
    deleteSolicitante: function (id) {
      const lista = this.getSolicitantes().filter(function (s) { return s.id !== Number(id); });
      save(KEY_SOLICITANTES, lista);
    },
    tienePrestamosActivos: function (solicitanteId) {
      return this.getPrestamosActivos().some(function (p) { return p.solicitanteId === Number(solicitanteId); });
    },
    getUsuarios: function () { return load(KEY_USUARIOS, seedUsuarios); },
    getUsuario: function (id) { return this.getUsuarios().find(function (u) { return u.id === Number(id); }); },
    getUsuarioByCorreo: function (correo) {
      return this.getUsuarios().find(function (u) { return u.correo === correo; });
    },
    addUsuario: function (usuario) {
      const lista = this.getUsuarios();
      usuario.id = nextId(lista);
      lista.push(usuario);
      save(KEY_USUARIOS, lista);
      return usuario;
    },
    updateUsuario: function (id, datos) {
      const lista = this.getUsuarios();
      const idx = lista.findIndex(function (u) { return u.id === Number(id); });
      if (idx === -1) return null;
      lista[idx] = Object.assign(lista[idx], datos);
      save(KEY_USUARIOS, lista);
      return lista[idx];
    },
    deleteUsuario: function (id) {
      const lista = this.getUsuarios().filter(function (u) { return u.id !== Number(id); });
      save(KEY_USUARIOS, lista);
    },
    // Restablece los datos de demostración (borra todo el inventario simulado)
    resetDemo: function () {
      [KEY_EQUIPOS, KEY_PRESTAMOS, KEY_SOLICITANTES, KEY_USUARIOS, 'inv_session', 'inv_reset'].forEach(function (k) {
        localStorage.removeItem(k);
      });
      sessionStorage.removeItem('inv_session');
    },
    getCategorias: function () {
      const set = {};
      this.getEquipos().forEach(function (e) { set[e.categoria] = true; });
      return Object.keys(set).sort();
    },
    getUbicaciones: function () {
      const set = {};
      this.getEquipos().forEach(function (e) { set[e.ubicacion] = true; });
      return Object.keys(set).sort();
    },
    stats: function () {
      const equipos = this.getEquipos();
      const total = equipos.length;
      const disponibles = equipos.filter(function (e) { return e.estado === 'disponible'; }).length;
      const prestados = equipos.filter(function (e) { return e.estado === 'prestado'; }).length;
      const mantenimiento = equipos.filter(function (e) { return e.estado === 'mantenimiento'; }).length;
      return {
        total: total,
        disponibles: disponibles,
        prestados: prestados,
        mantenimiento: mantenimiento,
        pctDisponibles: total ? Math.round((disponibles / total) * 1000) / 10 : 0,
        pctPrestamos: total ? Math.round((prestados / total) * 1000) / 10 : 0,
        pctMantenimiento: total ? Math.round((mantenimiento / total) * 1000) / 10 : 0
      };
    }
  };
})();
