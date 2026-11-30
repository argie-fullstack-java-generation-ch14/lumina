// Lumina · loader
// ------------------------------------------------------------
// Esqueletos de carga reutilizables para las vistas que dependen de la API.
// Uso declarativo:
//   <div id="contenedor" data-loader="catalogo" data-loader-count="6"></div>
// Uso desde JS:
//   LuminaLoader.mostrar("#contenedor", "lista", { cantidad: 3 });
//   LuminaLoader.ocultar("#contenedor");

(function () {
    "use strict";

    const MENSAJES = {
        catalogo: "Encendiendo el catálogo…",
        lista: "Preparando tu contenido…",
        resumen: "Calculando tu resumen…",
        aside: "Preparando tu experiencia…"
    };

    const CANTIDADES = {
        catalogo: 6,
        lista: 3,
        resumen: 1,
        aside: 1
    };

    function crearLinea(extra = "") {
        return `<span class="lumina-skel-block lumina-skel-line ${extra}"></span>`;
    }

    function crearCardCatalogo() {
        return `
            <article class="lumina-skel-card">
                <span class="lumina-skel-block lumina-skel-card__image"></span>

                <div class="lumina-skel-card__body">
                    <div class="lumina-skel-card__row">
                        ${crearLinea("lumina-skel-line--title")}
                        <span class="lumina-skel-block lumina-skel-pill"></span>
                    </div>

                    <div class="lumina-skel-card__row">
                        ${crearLinea("lumina-skel-line--sm")}
                        ${crearLinea("lumina-skel-line--xs")}
                    </div>

                    ${crearLinea("lumina-skel-line--desc")}
                    ${crearLinea("lumina-skel-line--desc2")}

                    <div class="lumina-skel-card__footer">
                        ${crearLinea("lumina-skel-line--price")}
                        <span class="lumina-skel-block lumina-skel-btn"></span>
                    </div>
                </div>
            </article>
        `;
    }

    function crearFila() {
        return `
            <article class="lumina-skel-row">
                <span class="lumina-skel-block lumina-skel-row__image"></span>

                <div class="lumina-skel-row__body">
                    ${crearLinea("lumina-skel-line--title")}
                    ${crearLinea("lumina-skel-line--sm")}
                    ${crearLinea("lumina-skel-line--desc2")}
                </div>

                <div class="lumina-skel-row__actions">
                    <span class="lumina-skel-block lumina-skel-row__qty"></span>
                    ${crearLinea("lumina-skel-line--price")}
                </div>
            </article>
        `;
    }

    function crearResumen() {
        return `
            <div class="lumina-loader__panel">
                ${crearLinea("lumina-skel-line--heading")}

                <div class="lumina-skel-summary-row">
                    ${crearLinea("")}
                    ${crearLinea("")}
                </div>

                <div class="lumina-skel-summary-row">
                    ${crearLinea("")}
                    ${crearLinea("")}
                </div>

                <div class="lumina-skel-summary-row">
                    ${crearLinea("lumina-skel-line--total")}
                    ${crearLinea("lumina-skel-line--total")}
                </div>

                <span class="lumina-skel-block lumina-skel-line--button"></span>
            </div>
        `;
    }

    function crearAside() {
        return `
            <div class="lumina-skel-aside">
                <span class="lumina-skel-block lumina-skel-aside__image"></span>
                ${crearLinea("lumina-skel-line--aside-title")}
                ${crearLinea("lumina-skel-line--desc")}
                ${crearLinea("lumina-skel-line--desc2")}
            </div>
        `;
    }

    function crearLoader(variante, cantidad, mensaje) {
        const estado = `
            <p class="lumina-loader__status">
                <span class="lumina-loader__flame" aria-hidden="true"></span>
                <span class="lumina-loader__msg">${mensaje}</span>
            </p>
        `;

        let contenido;

        if (variante === "catalogo") {
            contenido = `
                <div class="lumina-loader__grid">
                    ${Array.from({ length: cantidad }, crearCardCatalogo).join("")}
                </div>
            `;
        } else if (variante === "lista") {
            contenido = `
                <div class="lumina-loader__list">
                    ${Array.from({ length: cantidad }, crearFila).join("")}
                </div>
            `;
        } else if (variante === "resumen") {
            contenido = crearResumen();
        } else {
            contenido = crearAside();
        }

        return `
            <div class="lumina-loader lumina-loader--${variante}"
                role="status"
                aria-live="polite"
                aria-label="${mensaje}">
                ${estado}
                ${contenido}
            </div>
        `;
    }

    function inyectar(elemento) {
        const variante = elemento.dataset.loader;

        if (!variante || elemento.dataset.loaderReady === "true") {
            return;
        }

        const cantidad = Math.max(
            1,
            Number(elemento.dataset.loaderCount) || CANTIDADES[variante] || 1
        );

        const mensaje = elemento.dataset.loaderMsg ||
            MENSAJES[variante] ||
            "Cargando…";

        elemento.innerHTML = crearLoader(variante, cantidad, mensaje);
        elemento.setAttribute("aria-busy", "true");
        elemento.dataset.loaderReady = "true";
    }

    function resolver(target) {
        if (!target) {
            return null;
        }

        if (typeof target === "string") {
            return document.querySelector(target);
        }

        return target;
    }

    function init(raiz = document) {
        if (!raiz || typeof raiz.querySelectorAll !== "function") {
            return;
        }

        raiz.querySelectorAll("[data-loader]").forEach(inyectar);
    }

    function mostrar(target, variante, opciones = {}) {
        const elemento = resolver(target);

        if (!elemento) {
            return;
        }

        elemento.dataset.loader = variante || "lista";
        elemento.dataset.loaderReady = "false";

        if (opciones.cantidad != null) {
            elemento.dataset.loaderCount = String(opciones.cantidad);
        }

        if (opciones.mensaje) {
            elemento.dataset.loaderMsg = opciones.mensaje;
        }

        inyectar(elemento);
    }

    function ocultar(target) {
        const elemento = resolver(target);

        if (!elemento) {
            return;
        }

        elemento.removeAttribute("aria-busy");
        elemento.removeAttribute("data-loader");
        delete elemento.dataset.loaderReady;
    }

    window.LuminaLoader = { init, mostrar, ocultar };

    // El script se carga al final del body, cuando los contenedores ya existen.
    // El respaldo en DOMContentLoaded permite moverlo al head sin romper nada.
    init();

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init(), {
            once: true
        });
    }
})();
