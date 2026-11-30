const ES_ENTORNO_LOCAL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const API_BASE_URL =
  window.LUMINA_API_URL ||
  (ES_ENTORNO_LOCAL
    ? "http://localhost:8080"
    : "https://lumina-backend-641dd.containers.snapdeploy.app");

async function request(url, options = {}) {
    try {
        const response = await fetch(`${BASE_URL}${url}`, {
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Recurso no encontrado.");
            }

            if (response.status === 401 || response.status === 403) {
                throw new Error("No tienes autorización para realizar esta acción.");
            }

            throw new Error(`Error HTTP: ${response.status}`);
        }

        if (response.status === 204) {
            return null;
        }

        return await response.json();

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error("No se pudo conectar con el servidor.");
        }

        throw error;
// Lumina · API Client
// ------------------------------------------------------------
// Cliente HTTP basado en fetch para consumir la API REST de Lumina.
// Backend: http://localhost:8080/api/...

import { mostrarSesionExpirada, resolverLoginDestino } from "./sessionExpired.js";

const API_BASE_URL = window.LUMINA_API_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ? "http://localhost:8080"
  : "https://lumina-backend-641dd.containers.snapdeploy.app";

function esRutaAutenticacion(path) {
  return path.includes("/api/login") || path.includes("/api/registro");
}

async function handleResponse(response, path = "") {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (response.status === 401 && !esRutaAutenticacion(path)) {
      const destino = resolverLoginDestino();
      localStorage.removeItem("token");
      localStorage.removeItem("usuarioActivo");
      mostrarSesionExpirada(destino);
    }

    const message = (data && typeof data === "object" && data.message) || "Error en la petición";
    const error = new Error(message);
    error.status = response.status;
    error.error = data && data.error;
    error.details = data && data.details;
    error.timestamp = data && data.timestamp;
    throw error;
  }

  return data;
}

function getAuthHeaders(token) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiGet(path, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "GET",
    headers: getAuthHeaders(token)
  });
  return handleResponse(response, path);
}

export async function apiPost(path, body, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: getAuthHeaders(token),
    body: JSON.stringify(body)
  });
  return handleResponse(response, path);
}

export async function apiPut(path, body, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PUT",
    headers: getAuthHeaders(token),
    body: JSON.stringify(body)
  });
  return handleResponse(response, path);
}

export async function apiDelete(path, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: getAuthHeaders(token)
  });
  return handleResponse(response, path);
}

export { API_BASE_URL };
