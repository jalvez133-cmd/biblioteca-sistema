
package com.proyecto.Biblioteca.dto.response;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class MenuDTO {

    private Integer codm;
    private String nombre;
    private List<ProcesoDTO> procesos;
}
