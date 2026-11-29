package com.proyecto.Biblioteca.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.model.RolesModel;
import com.proyecto.Biblioteca.repository.RolesRepo;

@RestController
@RequestMapping("/roles")
public class RolesController {

    @Autowired
    RolesRepo rolesRepo;

    
    @GetMapping("/buscar")
    public List<RolesModel> buscar(@RequestParam(defaultValue = "") String filtro,
                                   @RequestParam(defaultValue = "-1") int estado) {
        if (estado == -1) {
            return rolesRepo.findByNombreContainingIgnoreCase(filtro);
        }
        return rolesRepo.findByEstadoAndNombreContainingIgnoreCase(estado, filtro);
    }

    @PostMapping
    public RolesModel guardar(@RequestBody RolesModel rol) {
        int max = 0;
        for (RolesModel r : rolesRepo.findAll()) {
            if (r.getCodr() > max) {
                max = r.getCodr();
            }
        }
        rol.setCodr(max + 1);
        rol.setEstado(1);
        return rolesRepo.save(rol);
    }

    
    @PutMapping("/{codr}")
    public RolesModel modificar(@PathVariable Integer codr, @RequestBody RolesModel rol) {
        RolesModel existente = rolesRepo.findById(codr).orElse(null);
        if (existente == null) {
            return null;
        }
        existente.setNombre(rol.getNombre());
        return rolesRepo.save(existente);
    }

    @DeleteMapping("/{codr}")
    public void darDeBaja(@PathVariable Integer codr) {
        RolesModel rol = rolesRepo.findById(codr).orElse(null);
        if (rol != null) {
            rol.setEstado(0);
            rolesRepo.save(rol);
        }
    }

    @PutMapping("/{codr}/habilitar")
    public void habilitar(@PathVariable Integer codr) {
        RolesModel rol = rolesRepo.findById(codr).orElse(null);
        if (rol != null) {
            rol.setEstado(1);
            rolesRepo.save(rol);
        }
    }
}