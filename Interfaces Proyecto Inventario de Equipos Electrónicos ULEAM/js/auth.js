// Autenticación con contraseñas protegidas (SHA-256 + sal) y sesión simulada en storage
const Auth = (function () {
  const KEY_SESSION = 'inv_session';

  const ETIQUETAS_ROL = {
    administrador: 'Administrador',
    operador: 'Operador',
    consulta: 'Consulta'
  };

  function aHex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function almacenSesion() {
    if (sessionStorage.getItem(KEY_SESSION)) return sessionStorage;
    if (localStorage.getItem(KEY_SESSION)) return localStorage;
    return null;
  }

  function inicialesDe(nombre) {
    const partes = String(nombre || '').trim().split(/\s+/);
    const primera = partes[0] ? partes[0].charAt(0) : '';
    const segunda = partes[1] ? partes[1].charAt(0) : '';
    return (primera + segunda).toUpperCase() || 'U';
  }

  return {
    generarSal: function () {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return aHex(bytes);
    },
    hashearClave: async function (clave, sal) {
      const datos = new TextEncoder().encode(String(sal || '') + String(clave));
      const digest = await crypto.subtle.digest('SHA-256', datos);
      return aHex(digest);
    },
    claveEsHash: function (valor) {
      return typeof valor === 'string' && /^[0-9a-f]{64}$/i.test(valor);
    },
    // Convierte claves en claro heredadas (datos previos) a sal + hash
    migrarClaves: async function () {
      const usuarios = Store.getUsuarios();
      let cambios = 0;
      for (let i = 0; i < usuarios.length; i++) {
        const u = usuarios[i];
        if (u.clave && !u.hashClave) {
          u.sal = this.generarSal();
          u.hashClave = await this.hashearClave(u.clave, u.sal);
          delete u.clave;
          cambios++;
        }
      }
      if (cambios) localStorage.setItem('inv_usuarios', JSON.stringify(usuarios));
    },
    // Verifica la clave de un usuario (soporta datos antiguos en claro)
    verificarClave: async function (usuario, clave) {
      if (usuario.hashClave) {
        return (await this.hashearClave(clave, usuario.sal || '')) === usuario.hashClave;
      }
      return usuario.clave === clave;
    },
    // Valida credenciales contra la colección de usuarios
    login: async function (correo, clave, recordarme) {
      const usuario = Store.getUsuarioByCorreo(correo);
      const coincide = usuario ? await this.verificarClave(usuario, clave) : false;
      if (!usuario || !coincide) {
        return { ok: false, error: 'Correo o contraseña incorrectos.' };
      }
      // Tras un login válido, se protege cualquier clave heredada en claro
      if (usuario.clave) {
        const sal = this.generarSal();
        Store.updateUsuario(usuario.id, { sal: sal, hashClave: await this.hashearClave(clave, sal), clave: undefined });
      }
      const sesion = {
        correo: usuario.correo,
        nombre: usuario.nombre,
        rol: ETIQUETAS_ROL[usuario.rol] || usuario.rol,
        iniciales: inicialesDe(usuario.nombre)
      };
      const destino = recordarme ? localStorage : sessionStorage;
      destino.setItem(KEY_SESSION, JSON.stringify(sesion));
      return { ok: true, sesion: sesion };
    },
    logout: function () {
      localStorage.removeItem(KEY_SESSION);
      sessionStorage.removeItem(KEY_SESSION);
    },
    getSession: function () {
      const almacen = almacenSesion();
      if (!almacen) return null;
      const raw = almacen.getItem(KEY_SESSION);
      return raw ? JSON.parse(raw) : null;
    },
    // Actualiza la sesión viviendo en el mismo almacenamiento donde se creó
    actualizarSesion: function (datos) {
      const almacen = almacenSesion();
      if (!almacen) return null;
      const sesion = Object.assign(JSON.parse(almacen.getItem(KEY_SESSION)), datos);
      if (sesion.nombre) sesion.iniciales = inicialesDe(sesion.nombre);
      almacen.setItem(KEY_SESSION, JSON.stringify(sesion));
      return sesion;
    },
    // Las páginas de app llaman esto y redirigen si no hay sesión
    requireSession: function () {
      if (!this.getSession()) {
        window.location.href = 'index.html';
        return false;
      }
      return true;
    }
  };
})();
