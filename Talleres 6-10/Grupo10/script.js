const boton = document.getElementById('btn-accion');
const mensaje = document.getElementById('mensaje');
let clics = 0;

boton.addEventListener('click', () => {
  clics++;
  boton.textContent = `Probar clic (${clics})`;
  mensaje.textContent = `¡Todo funciona correctamente! Has interactuado ${clics} ${clics === 1 ? 'vez' : 'veces'}.`;
});