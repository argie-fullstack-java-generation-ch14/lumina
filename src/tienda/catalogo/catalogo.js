
/* Lumina - Catálogo de productos */

// Carpeta de este script: resuelve rutas correctamente
// en su propia página y cuando se inyecta en la home.
const CATALOGO_DIR = new URL(".", import.meta.url).href;
const PRODUCTO_URL = new URL("producto/", CATALOGO_DIR).href;

import {
    productos,
    obtenerClaseCategoria,
    obtenerLabelCategoria
} from "../../js/productos.js";

// El enlace "Explora todo el catálogo" solo tiene sentido cuando el catálogo
// se muestra desde el inicio; en esta misma página se oculta.
if (location.pathname.includes("catalogo")) {
    document.querySelector(".view-all-link")?.remove();
    document.getElementById("catalogo-completo")
        ?.classList.add("catalogo-margin");
}

// Datos de los productos del catálogo.
// Los productos son cargados por js/productos.js.


// Crear la tarjeta de un producto.
function crearVela(producto) {
    const claseCategoria = obtenerClaseCategoria(producto.category);

    return `
        <article class="candle-card">

            <a
                class="candle-link"
                href="${PRODUCTO_URL}?slug=${encodeURIComponent(producto.slug)}"
                aria-label="Ver detalles de ${producto.name}">

                <img
                    class="candle-image"
                    src="${producto.imageUrl}"
                    alt="Vela Lumina ${producto.name}"
                    loading="lazy"
                >

            </a>

            <button
                class="favorite-button"
                type="button"
                data-product-id="${producto.id}"
                aria-label="${esFavorito(producto.id)
                    ? `Quitar ${producto.name} de favoritos`
                    : `Agregar ${producto.name} a favoritos`}"
                aria-pressed="${esFavorito(producto.id)}">

                <i class="fa-${esFavorito(producto.id) ? "solid" : "regular"} fa-heart"
                   aria-hidden="true"></i>

            </button>

            <div class="candle-content">

                <div class="candle-heading">
                    <h3>${producto.name}</h3>

                    <span class="candle-category ${claseCategoria}">
                        ${obtenerLabelCategoria
                            ? obtenerLabelCategoria(producto.category)
                            : producto.category}
                    </span>
                </div>

                <div class="candle-details">

                    <span class="candle-scent">
                        <i class="fa-solid fa-bottle-droplet"
                           aria-hidden="true"></i>
                        ${producto.scent}
                    </span>

                    <span class="candle-weight">
                        ${producto.weightGrams}g
                    </span>

                </div>

                <p class="candle-description">
                    ${producto.description}
                </p>

                <div class="candle-purchase">
                    <p class="candle-price">
                        $ ${producto.price.toLocaleString("es-CO")}
                    </p>

                    <button
                        class="add-to-cart"
                        type="button"
                        data-product-id="${producto.id}"
                        aria-label="Agregar ${producto.name} al carrito">
                        Agregar al carrito
                    </button>
                </div>

            </div>

        </article>
    `;
}


// Referencias a los elementos del catálogo.
const contenedorCatalogo = document.getElementById(
    "catalog-container"
);

const contadorProductos = document.getElementById(
    "products-count"
);

const mensajeVacio = document.getElementById(
    "empty-results"
);

const botonLimpiar = document.getElementById(
    "clear-filters"
);

const selectorOrden = document.getElementById(
    "sort-products"
);


// Detectar si el catálogo está dentro de la página principal.
const esPaginaPrincipal =
    document.body.dataset.page === "home";


// Comparaciones sin tildes:
// "Intención" e "intencion" deben coincidir.
function normalizar(texto) {
    return (texto || "")
        .toString()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}


// Aplicar filtros y ordenamiento.
function actualizarCatalogo() {

    // Reintenta encontrar el contenedor por si el catálogo
    // fue inyectado dinámicamente en la página principal.
    const contenedor = contenedorCatalogo ||
        document.getElementById("catalog-container");

    if (!contenedor) {
        return;
    }

    // Mientras la API de productos no responda, dejamos el loader visible.
    if (window.productosCargando || !Array.isArray(window.productos)) {
        return;
    }

    const categoriasSeleccionadas = Array.from(
        document.querySelectorAll(
            'input[name="category"]:checked'
        )
    ).map(input => normalizar(input.value));

    const aromasSeleccionados = Array.from(
        document.querySelectorAll(
            'input[name="scent"]:checked'
        )
    ).map(input => normalizar(input.value));

    let productosFiltrados = productos.filter(producto => {

        const categoria = normalizar(producto.category);
        const aroma = normalizar(producto.scent);

        const coincideCategoria =
            categoriasSeleccionadas.length === 0 ||
            categoriasSeleccionadas.some(valor =>
                categoria.includes(valor)
            );

        const coincideAroma =
            aromasSeleccionados.length === 0 ||
            aromasSeleccionados.some(valor =>
                aroma.includes(valor)
            );

        return coincideCategoria && coincideAroma;
    });


    // Ordenamiento de productos.
    const orden = selectorOrden
        ? selectorOrden.value
        : "default";

    if (orden === "name-asc") {
        productosFiltrados.sort((a, b) =>
            a.name.localeCompare(b.name, "es")
        );

    } else if (orden === "name-desc") {
        productosFiltrados.sort((a, b) =>
            b.name.localeCompare(a.name, "es")
        );

    } else if (orden === "price-asc") {
        productosFiltrados.sort((a, b) =>
            a.price - b.price
        );

    } else if (orden === "price-desc") {
        productosFiltrados.sort((a, b) =>
            b.price - a.price
        );
    }


    // En la página principal mostrar solo 8 productos.
    // En las demás páginas mostrar todos los filtrados.
    const productosVisibles = esPaginaPrincipal
        ? productosFiltrados.slice(0, 8)
        : productosFiltrados;


    console.log(
        "Productos mostrados:",
        productosVisibles.map(producto => ({
            id: producto.id,
            nombre: producto.name,
            categoria: producto.category,
            precio: producto.price
        }))
    );


    // Mostrar productos en pantalla.
    contenedor.innerHTML = productosVisibles
        .map(crearVela)
        .join("");


    // Actualizar contador de productos.
    if (contadorProductos) {
        contadorProductos.textContent =
            `${productosVisibles.length} productos encontrados`;
    }


    // Mostrar mensaje cuando no hay resultados.
    if (mensajeVacio) {
        mensajeVacio.hidden =
            productosVisibles.length > 0;
    }

    // Los productos ya están pintados: retiramos el esqueleto de carga.
    if (window.LuminaLoader && typeof window.LuminaLoader.ocultar === "function") {
        window.LuminaLoader.ocultar(contenedor);
    }
}


// Mostrar productos al cargar la página.
actualizarCatalogo();


// Actualizar catálogo cuando los productos sean cargados.
window.addEventListener(
    "productos-listadas",
    actualizarCatalogo
);


/// Escuchar cambios en los filtros.
document.querySelectorAll(
    'input[name="category"], input[name="scent"]'
).forEach(input => {
    input.addEventListener(
        "change",
        actualizarCatalogo
    );
});

// Ordenar productos.
if (selectorOrden) {
    selectorOrden.addEventListener(
        "change",
        actualizarCatalogo
    );
}


// Limpiar filtros y restablecer orden.
if (botonLimpiar) {
    botonLimpiar.addEventListener("click", function () {

        document.querySelectorAll(
            'input[name="category"], input[name="scent"]'
        ).forEach(input => {
            input.checked = false;
        });

        if (selectorOrden) {
            selectorOrden.value = "default";
        }

        actualizarCatalogo();
    });
}


// El corazón de favoritos se maneja globalmente en js/favoritos.js
// (guarda los productos en "lumina-favoritos" y pinta el corazón).


// Agregar productos al carrito desde el catálogo.
document.addEventListener("click", function (evento) {

    const boton = evento.target.closest(
        "#catalog-container .add-to-cart"
    );

    if (!boton) {
        return;
    }

    const idProducto = boton.dataset.productId;

    if (typeof agregarAlCarrito === "function") {
        agregarAlCarrito(idProducto);
    }
});
