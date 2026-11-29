
package com.proyecto.Biblioteca.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.model.MenusModel;
import com.proyecto.Biblioteca.model.RolesModel;
import com.proyecto.Biblioteca.repository.RolesRepo;
import com.proyecto.Biblioteca.repository.MenusRepo;
import com.proyecto.Biblioteca.dto.response.MenuDTO;
import com.proyecto.Biblioteca.dto.response.ProcesoDTO;
import com.proyecto.Biblioteca.model.ProcesosModel;


@RestController
public class MenusController {

    @Autowired
    private RolesRepo rolesRepo;

    @Autowired
    private MenusRepo menusRepo;


@GetMapping("/menus/rol/{nombre}")
public List<MenuDTO> menusPorRol(@PathVariable String nombre) {

    RolesModel rol = rolesRepo.findByNombre(nombre);

    List<MenuDTO> resultado = new ArrayList<>();

    if (rol == null || rol.getEstado() != 1) {
        return resultado;
    }

    for (MenusModel menu : rol.getMenus()) {

        if (menu.getEstado() == 1) {

            List<ProcesoDTO> procesos = new ArrayList<>();

            for (ProcesosModel proceso : menu.getProcesos()) {

                if (proceso.getEstado() == 1) {

                    ProcesoDTO procesoDTO = ProcesoDTO.builder()
                        .codp(proceso.getCodp())
                        .nombre(proceso.getNombre())
                        .enlace(proceso.getEnlace())
                        .build();

                    procesos.add(procesoDTO);
                }
            }

            MenuDTO menuDTO = MenuDTO.builder()
                .codm(menu.getCodm())
                .nombre(menu.getNombre())
                .procesos(procesos)
                .build();

            resultado.add(menuDTO);
        }
    }

    return resultado;
}

    
    @GetMapping("/menus/buscar")
    public List<MenusModel> buscar(
            @RequestParam(defaultValue = "") String filtro,
            @RequestParam(defaultValue = "-1") int estado) {

        if (estado == -1) {
            return menusRepo.findByNombreContainingIgnoreCase(filtro);
        }

        return menusRepo.findByEstadoAndNombreContainingIgnoreCase(estado, filtro);
    }

    
    @PostMapping("/menus")
    public MenusModel guardar(@RequestBody MenusModel menu) {

        int max = 0;

        for (MenusModel m : menusRepo.findAll()) {
            if (m.getCodm() > max) {
                max = m.getCodm();
            }
        }

        menu.setCodm(max + 1);
        menu.setEstado(1);

        return menusRepo.save(menu);
    }

    
    @PutMapping("/menus/{codm}")
    public MenusModel modificar(
            @PathVariable Integer codm,
            @RequestBody MenusModel menu) {

        MenusModel existente = menusRepo.findById(codm).orElse(null);

        if (existente == null) {
            return null;
        }

        existente.setNombre(menu.getNombre());

        return menusRepo.save(existente);
    }

    
    @DeleteMapping("/menus/{codm}")
    public void darDeBaja(@PathVariable Integer codm) {

        MenusModel menu = menusRepo.findById(codm).orElse(null);

        if (menu != null) {
            menu.setEstado(0);
            menusRepo.save(menu);
        }
    }

    
    @PutMapping("/menus/{codm}/habilitar")
    public void habilitar(@PathVariable Integer codm) {

        MenusModel menu = menusRepo.findById(codm).orElse(null);

        if (menu != null) {
            menu.setEstado(1);
            menusRepo.save(menu);
        }
    }

@GetMapping("/menus/usuario/{login}")
public List<MenuDTO> menusPorUsuario(@PathVariable String login) {

    List<MenusModel> menus = menusRepo.buscarMenusPorUsuario(login);

    List<MenuDTO> resultado = new ArrayList<>();

    for (MenusModel menu : menus) {

        List<ProcesoDTO> procesos = new ArrayList<>();

        for (ProcesosModel proceso : menu.getProcesos()) {

            if (proceso.getEstado() == 1) {

                ProcesoDTO procesoDTO = ProcesoDTO.builder()
                    .codp(proceso.getCodp())
                    .nombre(proceso.getNombre())
                    .enlace(proceso.getEnlace())
                    .build();

                procesos.add(procesoDTO);
            }
        }

        MenuDTO menuDTO = MenuDTO.builder()
            .codm(menu.getCodm())
            .nombre(menu.getNombre())
            .procesos(procesos)
            .build();

        resultado.add(menuDTO);
    }

    return resultado;
}

}
