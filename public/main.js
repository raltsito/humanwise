(function () {
  var WHATSAPP = '528443320494';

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
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-motivo]');
    if (a && motivo) motivo.value = a.getAttribute('data-motivo');
  });

  // Diplomados abiertos, tal como los carga la administración en el sistema.
  // Si no hay ninguno o el sistema no responde, se quedan las tarjetas de index.html.
  var API = 'https://agenda.humanwise.space/api/academia/diplomados/';
  var caja = document.getElementById('diplomados');

  function el(tag, clase, texto) {
    var nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto) nodo.textContent = texto;
    return nodo;
  }

  function precio(f) {
    return f.numero_de_mensualidades
      ? f.numero_de_mensualidades + (f.numero_de_mensualidades === 1 ? ' mensualidad de' : ' mensualidades de')
      : f.concepto;
  }

  function tarjeta(d) {
    var card = el('article', 'card diplomado');
    if (d.imagen) {
      var img = el('img', 'diplomado-img');
      img.src = d.imagen; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', function () { img.remove(); });
      card.appendChild(img);
    }
    card.appendChild(el('span', 'small muted', d.tipo + ' · Modalidad ' + d.modalidad.toLowerCase()));
    card.appendChild(el('h3', 'title', d.nombre));
    if (d.descripcion) card.appendChild(el('p', 'muted', d.descripcion));

    var datos = el('dl', 'datos small');
    [['Inicia', d.inicia], ['Termina', d.termina], ['Horario', d.horario], ['Lugar', d.lugar],
     ['Imparte', d.docentes], ['Inscripciones hasta', d.inscripciones_hasta]].forEach(function (par) {
      if (!par[1]) return;
      datos.appendChild(el('dt', 'muted', par[0]));
      datos.appendChild(el('dd', '', par[1]));
    });
    if (datos.children.length) card.appendChild(datos);

    if (d.formas_de_pago.length) {
      var precios = el('ul', 'precios');
      d.formas_de_pago.forEach(function (f) {
        var li = el('li');
        li.appendChild(el('span', '', precio(f)));
        li.appendChild(el('strong', '', f.monto));
        precios.appendChild(li);
      });
      card.appendChild(precios);
    }

    [['Temario', d.temario], ['Más información', d.otros_datos]].forEach(function (par) {
      if (!par[1]) return;
      var det = el('details', 'small');
      det.appendChild(el('summary', '', par[0]));
      det.appendChild(el('p', 'texto muted', par[1]));
      card.appendChild(det);
    });

    var acciones = el('div', 'acciones foot');
    var pagos = d.formas_de_pago.filter(function (f) { return f.para_inscribirse && f.link_pago; });
    pagos.forEach(function (f, i) {
      var a = el('a', i ? 'ghost' : 'btn', pagos.length > 1 ? 'Pagar ' + f.concepto.toLowerCase().replace('pago ', '') : 'Inscríbete');
      a.href = f.link_pago; a.target = '_blank'; a.rel = 'noopener';
      acciones.appendChild(a);
    });
    var info = el('a', pagos.length ? 'arrow' : 'btn', 'Pide información');
    info.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hola, quiero información de: ' + d.nombre + '.');
    info.target = '_blank'; info.rel = 'noopener';
    acciones.appendChild(info);
    card.appendChild(acciones);
    return card;
  }

  if (caja && window.fetch) {
    fetch(API).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (res) {
      if (!res.diplomados.length) return;
      var tarjetas = res.diplomados.map(tarjeta);
      caja.className = 'grid-dip mt-64';
      caja.replaceChildren.apply(caja, tarjetas);
      document.getElementById('academia-estado').textContent = 'Academia · Inscripciones abiertas';
    }).catch(function () {});
  }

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
