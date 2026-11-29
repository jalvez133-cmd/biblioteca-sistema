package com.proyecto.Biblioteca.dto.request;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UsuarioRequestDTO {

    private String login;
    private String passwd;
    private Integer estado;
    private Integer codper;
    private List<Integer> roles;
}