// Lumina · Módulo de productos
// ------------------------------------------------------------
// Carga los productos desde el JSON estático.
// Los expone para el catálogo, detalle, carrito y otros módulos.

export let productos = [];

export const CATEGORIAS = [
    { value: "bienestar", label: "Bienestar", clase: "category-bienestar" },
    { value: "descanso", label: "Descanso", clase: "category-descanso" },
    { value: "mindfulness", label: "Mindfulness", clase: "category-mindfulness" },
    { value: "intencion", label: "Intención", clase: "category-intencion" },
    { value: "amor-propio", label: "Amor propio", clase: "category-amor-propio" },
    { value: "halloween", label: "Halloween", clase: "category-halloween" },
    { value: "navidad", label: "Navidad", clase: "category-navidad" },
    { value: "rituales", label: "Rituales", clase: "category-rituales" },
];

export function obtenerLabelCategoria(value) {
    const encontrada = CATEGORIAS.find(
        categoria => categoria.value === value
    );

    return encontrada ? encontrada.label : value;
}

export function obtenerClaseCategoria(value) {
    const encontrada = CATEGORIAS.find(
        categoria => categoria.value === value
    );

    return encontrada ? encontrada.clase : "category-default";
}

// ------------------------------------------------------------
// Cargar productos desde el JSON estático
// ------------------------------------------------------------

async function cargarProductos() {
    window.productosCargando = true;

    try {
        const urlJSON = new URL("../data/productos.json", import.meta.url);
        const respuesta = await fetch(urlJSON);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        productos = await respuesta.json();

        if (!Array.isArray(productos)) {
            productos = [];
        }

        // Fusionar productos creados desde el panel de administración.
        try {
            const productosCreados = JSON.parse(
                localStorage.getItem("lumina-productos") || "[]"
            );

            if (
                Array.isArray(productosCreados) &&
                productosCreados.length > 0
            ) {
                const maxId = productos.reduce(
                    (max, producto) =>
                        Math.max(max, Number(producto.id) || 0),
                    0
                );

                productosCreados.forEach((producto, index) => {
                    if (
                        !producto.id ||
                        productos.some(p => p.id === producto.id)
                    ) {
                        producto.id = maxId + index + 1;
                    }
                });

                productos.push(...productosCreados);
            }
        } catch (error) {
            console.warn(
                "No se pudieron cargar los productos creados desde el admin:",
                error
            );
        }

        // Exponer datos y funciones globales.
        window.productos = productos;
        window.obtenerClaseCategoria = obtenerClaseCategoria;
        window.obtenerLabelCategoria = obtenerLabelCategoria;

    } catch (error) {
        console.error(
            "Error cargando productos desde el JSON:",
            error
        );

        productos = [];
        window.productos = productos;

    } finally {
        window.productosCargando = false;

        window.dispatchEvent(
            new CustomEvent("productos-listadas")
        );
    }
}

// Exponer funciones globales.
window.obtenerClaseCategoria = obtenerClaseCategoria;
window.obtenerLabelCategoria = obtenerLabelCategoria;

cargarProductos();