// Lumina · admin panel · favoritos
// Renderiza los productos guardados como favoritos en la pestaña del panel
// y usa el mismo esqueleto de carga que la tienda.

(function () {
    "use strict";

    const CLAVE_FAVORITOS = "lumina-favoritos";
    const contenedor = document.getElementById("favoritos-items-container");

    if (!contenedor) {
        return;
    }

    function leerFavoritosGuardados() {
        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) || "[]");
            return Array.isArray(datos) ? datos : [];
        } catch (error) {
            console.warn("No se pudieron leer los favoritos guardados:", error);
            return [];
        }
    }

    function obtenerProductosFavoritos() {
        const productos = window.productos || [];
        return leerFavoritosGuardados()
            .filter((item) => productos.some((p) => p.id === Number(item.id)))
            .map((item) => {
                const producto = productos.find((p) => p.id === Number(item.id));
                return producto ? { ...producto, quantity: item.quantity } : null;
            })
            .filter(Boolean);
    }

    function estadoVacio() {
        const catalogoUrl = new URL("../tienda/catalogo/index.html", location.href).href;
        return `
            <article class="card cart-empty p-5 text-center">
                <i class="fa-solid fa-heart mb-3" aria-hidden="true"></i>
                <h2 class="product-title mb-2">Aún no tienes favoritos</h2>
                <p class="product-info mb-4">Guarda tus velas favoritas para encontrarlas aquí.</p>
                <a href="${catalogoUrl}" class="btn-checkout btn-catalogo">Ir al catálogo</a>
            </article>
        `;
    }

    function render() {
        const favoritos = obtenerProductosFavoritos();

        if (contenedor) {
            contenedor.innerHTML = favoritos.length
                ? favoritos.map(window.crearItemFavorito).join("")
                : estadoVacio();

            // Animación sutil de entrada
            if (favoritos.length) {
                const items = contenedor.querySelectorAll(".cart-item-card");
                items.forEach((item) => {
                    item.classList.add("fade-in");
                    setTimeout(() => item.classList.remove("fade-in"), 500);
                });
            }
        }

        // Los productos ya están pintados (o el estado vacío): retiramos el loader.
        if (window.LuminaLoader && typeof window.LuminaLoader.ocultar === "function") {
            window.LuminaLoader.ocultar(contenedor);
        }
    }

    // Espera a que el catálogo de productos esté disponible.
    if (window.productos && Array.isArray(window.productos)) {
        render();
    } else {
        window.addEventListener("productos-listadas", render, { once: true });
    }
})();
