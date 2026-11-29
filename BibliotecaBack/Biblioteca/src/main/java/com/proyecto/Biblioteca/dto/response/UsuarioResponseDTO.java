package com.proyecto.Biblioteca.dto.response;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UsuarioResponseDTO {

    private String login;
    private Integer estado;
    private Integer codper;
    private String nombreCompleto;
    private String tipoper;
    private List<Integer> roles;
}