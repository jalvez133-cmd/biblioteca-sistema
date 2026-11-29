
package com.proyecto.Biblioteca.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class ProcesoDTO {

    private Integer codp;
    private String nombre;
    private String enlace;
}
