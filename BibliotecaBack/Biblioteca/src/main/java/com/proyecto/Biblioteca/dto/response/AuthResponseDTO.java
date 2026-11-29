package com.proyecto.Biblioteca.dto.response;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class AuthResponseDTO {

    private String username;
    private String message;
    private String token;
    private boolean status;
    private String usuario;
    private String fecha;
    private List<String> roles;
    private String nombreCompleto;
}