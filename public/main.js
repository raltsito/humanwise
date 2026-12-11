(function () {
  var WHATSAPP = '528444439987';

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Aparición suave al hacer scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Botones que preseleccionan el motivo del formulario
  var motivo = document.getElementById('motivo');
  document.querySelectorAll('[data-motivo]').forEach(function (a) {
    a.addEventListener('click', function () { if (motivo) motivo.value = a.getAttribute('data-motivo'); });
  });

  // Formulario: abre WhatsApp con el mensaje listo
  var form = document.getElementById('contact-form');
  if (!form) return;
  var nombre = document.getElementById('nombre');
  var err = document.getElementById('nombre-error');
  nombre.addEventListener('input', function () {
    nombre.removeAttribute('aria-invalid'); err.textContent = '';
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var n = nombre.value.trim();
    if (!n) {
      nombre.setAttribute('aria-invalid', 'true');
      err.textContent = 'Escribe tu nombre.';
      nombre.focus();
      return;
    }
    var m = document.getElementById('mensaje').value.trim();
    var text = 'Hola, soy ' + n + '. Motivo: ' + motivo.value + '.' + (m ? '\n\n' + m : '');
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
})();
