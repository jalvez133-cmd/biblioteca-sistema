package com.proyecto.Biblioteca.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AsignarUsuarioRequest {

    private int codper;
    private String login;
    private String passwd;
}