// Lumina · Módulo de productos
// ------------------------------------------------------------
// Carga los productos desde la API del backend y los expone
// para el catálogo, detalle, carrito y otros módulos.
// Reutiliza src/api/services/productos.service.js (Rol B).
// Si la API no responde, hace fallback al JSON estático.

import { obtenerTodas } from "../api/services/productos.service.js";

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

// Ruta del JSON estático de fallback (relativo a src/js/).
const PRODUCTOS_JSON_URL = new URL(
    "../data/productos.json",
    import.meta.url
).href;

// Tiempo máximo de espera para la API antes de activar el fallback (ms).
const API_TIMEOUT_MS = 10000;

/**
 * Retrasa la promesa dada el tiempo indicado sin cancelarla.
 * Sirve para activar el fallback si el backend tarda demasiado.
 */
function conTimeout(promise, ms) {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => {
            reject(new Error(`Tiempo de espera agotado (${ms} ms)`));
        }, ms);
    });

    return Promise.race([promise, timeoutPromise]).finally(() => {
        clearTimeout(timer);
    });
}

/**
 * Lógica común tras obtener productos (ya sea de la API o del fallback).
 * Normaliza, fusiona productos creados desde el admin, expone globales
 * y notifica a los módulos dependientes.
 */
function finalizarCarga(productosRecibidos) {
    productos = Array.isArray(productosRecibidos) ? productosRecibidos : [];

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

    // Exponer productos y funciones globales utilizadas por otros módulos.
    window.productos = productos;
    window.obtenerClaseCategoria = obtenerClaseCategoria;
    window.obtenerLabelCategoria = obtenerLabelCategoria;

    // Notificar que los productos ya están disponibles.
    window.productosCargando = false;

    window.dispatchEvent(
        new CustomEvent("productos-listadas")
    );
}

// Cargar productos desde el backend con fallback al JSON estático.
async function cargarProductos() {
    window.productosCargando = true;

    try {
        productos = await conTimeout(obtenerTodas(), API_TIMEOUT_MS);
    } catch (error) {
        console.error(
            "Error cargando productos desde la API:",
            error
        );

        // Fallback: cargar productos desde el JSON estático.
        try {
            const respuesta = await fetch(PRODUCTOS_JSON_URL);
            if (!respuesta.ok) {
                throw new Error(
                    `Error ${respuesta.status} al cargar productos estáticos`
                );
            }
            const productosEstaticos = await respuesta.json();
            console.info(
                "Productos cargados desde el JSON estático de fallback."
            );
            finalizarCarga(productosEstaticos);
            return;
        } catch (errorFallback) {
            console.error(
                "Error cargando productos estáticos de fallback:",
                errorFallback
            );
            finalizarCarga([]);
            return;
        }
    }

    finalizarCarga(productos);
}

// Exponer funciones globales utilizadas por otros módulos.
window.obtenerClaseCategoria = obtenerClaseCategoria;
window.obtenerLabelCategoria = obtenerLabelCategoria;

cargarProductos();
