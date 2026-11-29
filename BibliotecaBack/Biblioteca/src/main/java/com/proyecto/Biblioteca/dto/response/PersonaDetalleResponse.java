package com.proyecto.Biblioteca.dto.response;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PersonaDetalleResponse {

    private int codper;
    private String cedula;
    private String nombre;
    private String ap;
    private String am;
    private String genero;
    private String tipoper;
    private String foto;
    private List<String> telefonos;
}