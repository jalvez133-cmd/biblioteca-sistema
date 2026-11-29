package com.proyecto.Biblioteca.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.model.TiposModel;
import com.proyecto.Biblioteca.repository.TiposRepo;

@RestController
@RequestMapping("/tipos")
public class TiposController {

    @Autowired
    TiposRepo tiposRepo;

    @GetMapping
    public List<TiposModel> listar() {
        return tiposRepo.findAll();
    }
    @GetMapping("/buscar")
    public List<TiposModel> buscar(@RequestParam(defaultValue = "") String filtro,
                                   @RequestParam(defaultValue = "-1") int estado) {
        if (estado == -1) {
            return tiposRepo.findByNombreContainingIgnoreCase(filtro);
        }
        return tiposRepo.findByEstadoAndNombreContainingIgnoreCase(estado, filtro);
    }

    @PostMapping
    public TiposModel guardar(@RequestBody TiposModel tipo) {
        int max = 0;
        for (TiposModel t : tiposRepo.findAll()) {
            if (t.getCodtipo() > max) {
                max = t.getCodtipo();
            }
        }
        tipo.setCodtipo(max + 1);
        tipo.setEstado(1);
        return tiposRepo.save(tipo);
    }

    @PutMapping("/{codtipo}")
    public TiposModel modificar(@PathVariable Integer codtipo, @RequestBody TiposModel tipo) {
        tipo.setCodtipo(codtipo);
        return tiposRepo.save(tipo);
    }

    @DeleteMapping("/{codtipo}")
    public void darDeBaja(@PathVariable Integer codtipo) {
        TiposModel tipo = tiposRepo.findById(codtipo).orElse(null);
        if (tipo != null) {
            tipo.setEstado(0);
            tiposRepo.save(tipo);
        }
    }

    @PutMapping("/{codtipo}/habilitar")
    public void habilitar(@PathVariable Integer codtipo) {
        TiposModel tipo = tiposRepo.findById(codtipo).orElse(null);
        if (tipo != null) {
            tipo.setEstado(1);
            tiposRepo.save(tipo);
        }
    }
}