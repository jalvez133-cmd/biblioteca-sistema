package com.proyecto.Biblioteca.dto.request;

import java.util.List;

public record NuevoPrestamoRequest(
        String fecha,
        String fini,
        String ffin,
        Integer tipopres,
        String ci,
        String login,
        List<Integer> ejemplares) {
}