/* =========================================================
   Dulce Real - Lógica de la tienda (JavaScript puro)
   Los productos viven en este arreglo; no hay backend.
   ========================================================= */

(function () {
  "use strict";

  const PRODUCTOS = [
    {
      id: "dulce-obscura",
      nombre: "Dulce Obscura",
      descripcion: "Cacao intenso, crema de avellanas y un brillo dorado.",
      precio: 42,
      categoria: "Chocolate",
      imagen: "img/pastel-chocolate.svg",
      alt: "Pastel de chocolate con cobertura y detalles dorados"
    },
    {
      id: "tarta-frutos-rojos",
      nombre: "Tarta de Frutos Rojos",
      descripcion: "Base crujiente, crema ligera y frutos frescos de temporada.",
      precio: 39,
      categoria: "Frutas",
      imagen: "img/tarta-frutos.svg",
      alt: "Tarta decorada con frutos rojos y detalles dorados"
    },
    {
      id: "tres-leches-clasico",
      nombre: "Tres Leches Clásico",
      descripcion: "Esponjoso, húmedo y cubierto con crema batida artesanal.",
      precio: 36,
      categoria: "Tres leches",
      imagen: "img/tres-leches.svg",
      alt: "Pastel de tres leches con capas claras y decoración dorada"
    },
    {
      id: "cumpleanos-real",
      nombre: "Cumpleaños Real",
      descripcion: "Pastel festivo con velas doradas y mensaje personalizado.",
      precio: 48,
      categoria: "Cumpleaños",
      imagen: "img/cumpleanos.svg",
      alt: "Pastel de cumpleaños con velas doradas"
    },
    {
      id: "selva-negra",
      nombre: "Selva Negra",
      descripcion: "Bizcocho de cacao, crema y cerezas en almíbar suave.",
      precio: 45,
      categoria: "Chocolate",
      imagen: "img/selva-negra.svg",
      alt: "Pastel Selva Negra con cobertura dorada y frutos oscuros"
    },
    {
      id: "limon-miel",
      nombre: "Limón & Miel",
      descripcion: "Acidez fresca de limón balanceada con miel dorada.",
      precio: 38,
      categoria: "Frutas",
      imagen: "img/limon-miel.svg",
      alt: "Tarta de limón con glaseado dorado"
    },
    {
      id: "tres-leches-cafe",
      nombre: "Tres Leches de Café",
      descripcion: "La textura clásica con un toque de café y espiral de crema.",
      precio: 41,
      categoria: "Tres leches",
      imagen: "img/tres-leches-cafe.svg",
      alt: "Pastel de tres leches de café con espiral dorada"
    },
    {
      id: "minicake-sorpresa",
      nombre: "Minicake Sorpresa",
      descripcion: "Un pastel individual perfecto para detalles inesperados.",
      precio: 28,
      categoria: "Cumpleaños",
      imagen: "img/minicake.svg",
      alt: "Minicake con vela dorada sobre un plato dorado"
    },
    {
      id: "mousse-cacao",
      nombre: "Mousse de Cacao",
      descripcion: "Espuma sedosa de chocolate con finish de crema dorada.",
      precio: 44,
      categoria: "Chocolate",
      imagen: "img/mousse-cacao.svg",
      alt: "Mousse de cacao con decoración dorada"
    }
  ];

  const TODOS = "Todos";
  const CLAVE_CARRITO = "dulce-real-carrito-v1";
  const COSTE_ENVIO = 5;
  const UMBRAL_ENVIO_GRATIS = 60;

  let observer = null;
  let temporizadorToast = null;
  let elementos = {};
  let estado = {
    categoria: TODOS,
    busqueda: "",
    carrito: []
  };

  /* ---------- Utilidades ---------- */

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, function (caracter) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[caracter];
    });
  }

  function normalizar(valor) {
    return String(valor)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function formatearPrecio(valor) {
    return Number(valor).toLocaleString("es-US", {
      style: "currency",
      currency: "USD"
    });
  }

  function formatearFecha(valor) {
    const partes = String(valor).split("-").map(Number);
    const fecha = new Date(partes[0], partes[1] - 1, partes[2]);
    return fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  }

  function obtenerProducto(id) {
    return PRODUCTOS.find(function (producto) {
      return producto.id === id;
    });
  }

  /* ---------- Persistencia del carrito ---------- */

  function cargarCarrito() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
      if (!Array.isArray(datos)) return [];

      return datos
        .filter(function (item) {
          const cantidad = Number(item && item.cantidad);
          return item && obtenerProducto(item.id) && Number.isFinite(cantidad) && cantidad > 0;
        })
        .map(function (item) {
          return { id: item.id, cantidad: Math.floor(Number(item.cantidad)) };
        });
    } catch (error) {
      return [];
    }
  }

  function guardarCarrito() {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(estado.carrito));
    } catch (error) {
      /* localStorage puede estar bloqueado; la tienda sigue funcionando */
    }
  }

  /* ---------- Catálogo, filtros y búsqueda ---------- */

  function renderFiltros() {
    const categorias = [TODOS].concat(
      PRODUCTOS.map(function (producto) {
        return producto.categoria;
      }).filter(function (categoria, indice, arreglo) {
        return arreglo.indexOf(categoria) === indice;
      })
    );

    elementos.filters.innerHTML = categorias
      .map(function (categoria) {
        const activa = categoria === estado.categoria;
        return (
          '<button type="button" class="filter-btn' +
          (activa ? " is-active" : "") +
          '" data-categoria="' +
          escapar(categoria) +
          '" aria-pressed="' +
          activa +
          '">' +
          escapar(categoria) +
          "</button>"
        );
      })
      .join("");
  }

  function productosFiltrados() {
    const termino = normalizar(estado.busqueda.trim());

    return PRODUCTOS.filter(function (producto) {
      const coincideCategoria =
        estado.categoria === TODOS || producto.categoria === estado.categoria;
      const coincideNombre = termino === "" || normalizar(producto.nombre).includes(termino);
      return coincideCategoria && coincideNombre;
    });
  }

  function renderCatalogo() {
    const lista = productosFiltrados();

    elementos.grid.innerHTML = lista
      .map(function (producto) {
        return (
          '<article class="product-card reveal">' +
          '<div class="product-card__media">' +
          '<img src="' +
          escapar(producto.imagen) +
          '" alt="' +
          escapar(producto.alt) +
          '" loading="lazy" width="800" height="600">' +
          '<span class="product-card__badge">' +
          escapar(producto.categoria) +
          "</span>" +
          "</div>" +
          '<div class="product-card__body">' +
          '<span class="product-card__category">' +
          escapar(producto.categoria) +
          "</span>" +
          '<h3 class="product-card__title">' +
          escapar(producto.nombre) +
          "</h3>" +
          '<p class="product-card__description">' +
          escapar(producto.descripcion) +
          "</p>" +
          '<div class="product-card__footer">' +
          '<span class="price">' +
          formatearPrecio(producto.precio) +
          "</span>" +
          '<button class="btn btn--gold btn--small" type="button" data-agregar="' +
          escapar(producto.id) +
          '" aria-label="Agregar ' +
          escapar(producto.nombre) +
          ' al carrito">Agregar al carrito</button>' +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    elementos.emptyState.hidden = lista.length > 0;
    elementos.results.textContent =
      "Mostrando " + lista.length + " de " + PRODUCTOS.length + " pasteles";
    observarReveals(elementos.grid);
  }

  /* ---------- Carrito ---------- */

  function obtenerTotales() {
    const subtotal = estado.carrito.reduce(function (suma, item) {
      const producto = obtenerProducto(item.id);
      return producto ? suma + producto.precio * item.cantidad : suma;
    }, 0);

    const envio = subtotal === 0 || subtotal >= UMBRAL_ENVIO_GRATIS ? 0 : COSTE_ENVIO;
    return { subtotal: subtotal, envio: envio, total: subtotal + envio };
  }

  function renderCarrito() {
    const cantidadTotal = estado.carrito.reduce(function (suma, item) {
      return suma + item.cantidad;
    }, 0);

    elementos.cartItems.innerHTML = estado.carrito
      .map(function (item) {
        const producto = obtenerProducto(item.id);
        if (!producto) return "";

        return (
          '<div class="cart-item">' +
          '<img src="' +
          escapar(producto.imagen) +
          '" alt="' +
          escapar(producto.alt) +
          '" loading="lazy" width="64" height="64">' +
          "<div>" +
          '<h3 class="cart-item__title">' +
          escapar(producto.nombre) +
          "</h3>" +
          '<p class="cart-item__price">' +
          formatearPrecio(producto.precio) +
          " c/u</p>" +
          '<div class="cart-item__controls">' +
          '<div class="qty">' +
          '<button type="button" data-accion="restar" data-id="' +
          escapar(item.id) +
          '" aria-label="Quitar una unidad de ' +
          escapar(producto.nombre) +
          '"' +
          (item.cantidad <= 1 ? " disabled" : "") +
          ">−</button>" +
          '<span aria-label="Cantidad">' +
          item.cantidad +
          "</span>" +
          '<button type="button" data-accion="sumar" data-id="' +
          escapar(item.id) +
          '" aria-label="Agregar una unidad de ' +
          escapar(producto.nombre) +
          '">+</button>' +
          "</div>" +
          '<button class="remove-btn" type="button" data-accion="eliminar" data-id="' +
          escapar(item.id) +
          '">Eliminar</button>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    elementos.cartEmpty.hidden = estado.carrito.length > 0;

    const totales = obtenerTotales();
    elementos.subtotal.textContent = formatearPrecio(totales.subtotal);
    elementos.shipping.textContent =
      totales.envio === 0 ? "Gratis" : formatearPrecio(totales.envio);
    elementos.total.textContent = formatearPrecio(totales.total);
    elementos.cartCount.textContent = String(cantidadTotal);
    elementos.cartToggle.setAttribute(
      "aria-label",
      cantidadTotal === 0 ? "Abrir carrito" : "Abrir carrito, " + cantidadTotal + " productos"
    );
    elementos.checkoutBtn.disabled = cantidadTotal === 0;
  }

  function agregarAlCarrito(id) {
    const producto = obtenerProducto(id);
    if (!producto) return;

    const existente = estado.carrito.find(function (item) {
      return item.id === id;
    });

    if (existente) {
      existente.cantidad += 1;
    } else {
      estado.carrito.push({ id: id, cantidad: 1 });
    }

    guardarCarrito();
    renderCarrito();
    mostrarToast("Agregado al carrito: " + producto.nombre);
  }

  function cambiarCantidad(id, incremento) {
    const item = estado.carrito.find(function (entrada) {
      return entrada.id === id;
    });
    if (!item) return;

    item.cantidad += incremento;
    if (item.cantidad <= 0) {
      estado.carrito = estado.carrito.filter(function (entrada) {
        return entrada.id !== id;
      });
    }

    guardarCarrito();
    renderCarrito();
  }

  function eliminarDelCarrito(id) {
    estado.carrito = estado.carrito.filter(function (item) {
      return item.id !== id;
    });
    guardarCarrito();
    renderCarrito();
  }

  function mostrarToast(mensaje) {
    elementos.toast.textContent = mensaje;
    elementos.toast.classList.add("is-visible");
    window.clearTimeout(temporizadorToast);
    temporizadorToast = window.setTimeout(function () {
      elementos.toast.classList.remove("is-visible");
    }, 2600);
  }

  /* ---------- Menú, carrito lateral y modal ---------- */

  function cerrarMenu() {
    elementos.nav.classList.remove("is-open");
    elementos.menuToggle.classList.remove("is-active");
    elementos.menuToggle.setAttribute("aria-expanded", "false");
    elementos.menuToggle.setAttribute("aria-label", "Abrir menú");
  }

  function alternarMenu() {
    const abierto = elementos.nav.classList.toggle("is-open");
    elementos.menuToggle.classList.toggle("is-active", abierto);
    elementos.menuToggle.setAttribute("aria-expanded", String(abierto));
    elementos.menuToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  }

  function abrirCarrito() {
    cerrarMenu();
    elementos.overlay.hidden = false;
    elementos.drawer.setAttribute("aria-hidden", "false");
    elementos.drawer.classList.add("is-open");
    elementos.cartToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    elementos.cartClose.focus();
  }

  function cerrarCarrito() {
    if (!elementos.drawer.classList.contains("is-open")) return;

    elementos.drawer.classList.remove("is-open");
    elementos.drawer.setAttribute("aria-hidden", "true");
    elementos.overlay.hidden = true;
    elementos.cartToggle.setAttribute("aria-expanded", "false");

    if (elementos.modal.hidden) {
      document.body.classList.remove("no-scroll");
      elementos.cartToggle.focus();
    }
  }

  function abrirCheckout() {
    if (estado.carrito.length === 0) return;

    configurarFechaMinima();
    limpiarErrores(elementos.checkoutForm);
    elementos.checkoutStatus.textContent = "";
    elementos.modal.hidden = false;
    document.body.classList.add("no-scroll");
    document.getElementById("checkout-nombre").focus();
  }

  function cerrarCheckout() {
    elementos.modal.hidden = true;
    limpiarErrores(elementos.checkoutForm);
    elementos.checkoutStatus.textContent = "";

    if (!elementos.drawer.classList.contains("is-open")) {
      document.body.classList.remove("no-scroll");
    }

    if (!elementos.checkoutBtn.disabled) {
      elementos.checkoutBtn.focus();
    } else {
      elementos.cartToggle.focus();
    }
  }

  function mantenerFoco(evento, contenedor) {
    const focuseables = contenedor.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focuseables.length) return;

    const primero = focuseables[0];
    const ultimo = focuseables[focuseables.length - 1];

    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  /* ---------- Formularios ---------- */

  function configurarFechaMinima() {
    const campoFecha = document.getElementById("checkout-fecha");
    if (!campoFecha) return;

    const ahora = new Date();
    const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
    campoFecha.min = local.toISOString().slice(0, 10);
  }

  function limpiarErrores(formulario) {
    formulario.querySelectorAll("[data-error-for]").forEach(function (mensaje) {
      mensaje.textContent = "";
    });
    formulario.querySelectorAll('[aria-invalid="true"]').forEach(function (campo) {
      campo.setAttribute("aria-invalid", "false");
    });
  }

  function validarCampo(campo, esValido, mensaje) {
    const error = document.getElementById("error-" + campo.id);

    if (esValido) {
      campo.setAttribute("aria-invalid", "false");
      if (error) error.textContent = "";
      return true;
    }

    campo.setAttribute("aria-invalid", "true");
    if (error) error.textContent = mensaje;
    return false;
  }

  function validarContacto(evento) {
    evento.preventDefault();
    limpiarErrores(elementos.contactForm);

    const nombre = document.getElementById("contacto-nombre");
    const correo = document.getElementById("contacto-correo");
    const mensaje = document.getElementById("contacto-mensaje");
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let valido = true;
    valido = validarCampo(nombre, nombre.value.trim().length >= 2, "Escribe al menos 2 caracteres.") && valido;
    valido = validarCampo(correo, correoValido.test(correo.value.trim()), "Escribe un correo válido.") && valido;
    valido = validarCampo(mensaje, mensaje.value.trim().length >= 10, "El mensaje debe tener al menos 10 caracteres.") && valido;

    if (!valido) {
      elementos.contactStatus.textContent = "Revisa los campos marcados antes de enviar.";
      return;
    }

    elementos.contactStatus.textContent = "¡Gracias! Tu mensaje fue registrado. Te responderemos pronto.";
    elementos.contactForm.reset();
  }

  function validarCheckout(evento) {
    evento.preventDefault();
    limpiarErrores(elementos.checkoutForm);

    const nombre = document.getElementById("checkout-nombre");
    const telefono = document.getElementById("checkout-telefono");
    const direccion = document.getElementById("checkout-direccion");
    const fecha = document.getElementById("checkout-fecha");
    const telefonoValido = /^[0-9()\s+-]{7,15}$/;
    configurarFechaMinima();
    const fechaMinima = fecha.min;

    let valido = true;
    valido = validarCampo(nombre, nombre.value.trim().length >= 2, "Escribe tu nombre completo.") && valido;
    valido = validarCampo(telefono, telefonoValido.test(telefono.value.trim()), "Usa de 7 a 15 dígitos y signos permitidos.") && valido;
    valido = validarCampo(direccion, direccion.value.trim().length >= 5, "Escribe una dirección completa.") && valido;
    valido = validarCampo(fecha, Boolean(fecha.value) && fecha.value >= fechaMinima, "Elige una fecha de entrega válida.") && valido;

    if (!valido) {
      elementos.checkoutStatus.textContent = "Revisa los datos de entrega.";
      return;
    }

    const nombreCliente = nombre.value.trim();
    const fechaEntrega = formatearFecha(fecha.value);

    elementos.checkoutStatus.textContent =
      "¡Pedido confirmado, " +
      nombreCliente +
      "! Tu pastel estará listo para el " +
      fechaEntrega +
      ". Este es un mensaje simulado.";
    elementos.checkoutForm.reset();

    estado.carrito = [];
    guardarCarrito();
    renderCarrito();
    cerrarCarrito();
    elementos.checkoutStatus.focus();
  }

  /* ---------- Interacción general ---------- */

  function actualizarHeader() {
    elementos.header.classList.toggle("is-scrolled", window.scrollY > 20);
  }

  function configurarReveals() {
    if (!("IntersectionObserver" in window)) return;

    observer = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("is-visible");
            observer.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }

  function observarReveals(raiz) {
    const nodos = raiz.querySelectorAll(".reveal:not(.is-visible)");

    if (!observer) {
      nodos.forEach(function (nodo) {
        nodo.classList.add("is-visible");
      });
      return;
    }

    nodos.forEach(function (nodo) {
      observer.observe(nodo);
    });
  }

  function manejarTeclado(evento) {
    if (evento.key === "Escape") {
      if (!elementos.modal.hidden) {
        cerrarCheckout();
      } else if (elementos.drawer.classList.contains("is-open")) {
        cerrarCarrito();
      } else if (elementos.nav.classList.contains("is-open")) {
        cerrarMenu();
      }
      return;
    }

    if (evento.key === "Tab") {
      if (!elementos.modal.hidden) {
        mantenerFoco(evento, elementos.modal);
      } else if (elementos.drawer.classList.contains("is-open")) {
        mantenerFoco(evento, elementos.drawer);
      }
    }
  }

  function enlazarEventos() {
    elementos.menuToggle.addEventListener("click", alternarMenu);
    elementos.cartToggle.addEventListener("click", abrirCarrito);
    elementos.cartClose.addEventListener("click", cerrarCarrito);
    elementos.overlay.addEventListener("click", cerrarCarrito);
    elementos.checkoutBtn.addEventListener("click", abrirCheckout);

    elementos.filters.addEventListener("click", function (evento) {
      const boton = evento.target.closest("[data-categoria]");
      if (!boton) return;
      estado.categoria = boton.dataset.categoria;
      renderFiltros();
      renderCatalogo();
    });

    elementos.search.addEventListener("input", function (evento) {
      estado.busqueda = evento.target.value;
      renderCatalogo();
    });

    elementos.grid.addEventListener("click", function (evento) {
      const boton = evento.target.closest("[data-agregar]");
      if (boton) agregarAlCarrito(boton.dataset.agregar);
    });

    elementos.cartItems.addEventListener("click", function (evento) {
      const boton = evento.target.closest("[data-accion]");
      if (!boton) return;

      const id = boton.dataset.id;
      if (boton.dataset.accion === "sumar") cambiarCantidad(id, 1);
      if (boton.dataset.accion === "restar") cambiarCantidad(id, -1);
      if (boton.dataset.accion === "eliminar") eliminarDelCarrito(id);
    });

    document.querySelectorAll("[data-close-modal]").forEach(function (boton) {
      boton.addEventListener("click", cerrarCheckout);
    });

    elementos.checkoutForm.addEventListener("submit", validarCheckout);
    elementos.contactForm.addEventListener("submit", validarContacto);

    document.addEventListener("click", function (evento) {
      if (elementos.nav.classList.contains("is-open") && !elementos.header.contains(evento.target)) {
        cerrarMenu();
      }
    });

    document.addEventListener("keydown", manejarTeclado);
    window.addEventListener("scroll", actualizarHeader, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
      enlace.addEventListener("click", function (evento) {
        const href = enlace.getAttribute("href");
        if (!href || href === "#") return;

        const destino = document.getElementById(href.slice(1));
        if (!destino) return;

        evento.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        destino.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        cerrarMenu();

        try {
          history.replaceState(null, "", href);
        } catch (error) {
          /* Algunos navegadores limitan la historia con archivos locales */
        }
      });
    });
  }

  /* ---------- Inicio ---------- */

  function init() {
    elementos = {
      header: document.getElementById("header"),
      nav: document.getElementById("nav-menu"),
      menuToggle: document.getElementById("menu-toggle"),
      cartToggle: document.getElementById("cart-toggle"),
      cartCount: document.getElementById("cart-count"),
      filters: document.getElementById("filters"),
      search: document.getElementById("search"),
      results: document.getElementById("results"),
      grid: document.getElementById("product-grid"),
      emptyState: document.getElementById("empty-state"),
      overlay: document.getElementById("drawer-overlay"),
      drawer: document.getElementById("cart-drawer"),
      cartClose: document.getElementById("cart-close"),
      cartItems: document.getElementById("cart-items"),
      cartEmpty: document.getElementById("cart-empty"),
      subtotal: document.getElementById("cart-subtotal"),
      shipping: document.getElementById("cart-shipping"),
      total: document.getElementById("cart-total"),
      checkoutBtn: document.getElementById("checkout-btn"),
      modal: document.getElementById("checkout-modal"),
      checkoutForm: document.getElementById("checkout-form"),
      checkoutStatus: document.getElementById("checkout-status"),
      contactForm: document.getElementById("contact-form"),
      contactStatus: document.getElementById("contact-status"),
      toast: document.getElementById("toast"),
      year: document.getElementById("year")
    };

    estado.carrito = cargarCarrito();
    elementos.year.textContent = String(new Date().getFullYear());

    configurarFechaMinima();
    configurarReveals();
    observarReveals(document);
    renderFiltros();
    renderCatalogo();
    renderCarrito();
    enlazarEventos();
    actualizarHeader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
