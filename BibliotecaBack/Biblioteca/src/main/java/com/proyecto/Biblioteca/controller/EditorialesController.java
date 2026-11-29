package com.proyecto.Biblioteca.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.model.EditorialesModel;
import com.proyecto.Biblioteca.repository.EditorialesRepo;

@RestController
@RequestMapping("/editoriales")
public class EditorialesController {

    @Autowired
    EditorialesRepo editorialesRepo;

    @GetMapping
    public List<EditorialesModel> listar() {
        return editorialesRepo.findAll();
    }

    @GetMapping("/buscar")
    public List<EditorialesModel> buscar(@RequestParam(defaultValue = "") String filtro,
                                         @RequestParam(defaultValue = "-1") int estado) {
        if (estado == -1) {
            return editorialesRepo.findByNombreContainingIgnoreCase(filtro);
        }
        return editorialesRepo.findByEstadoAndNombreContainingIgnoreCase(estado, filtro);
    }

    @PostMapping
    public EditorialesModel guardar(@RequestBody EditorialesModel editorial) {
        int max = 0;
        for (EditorialesModel e : editorialesRepo.findAll()) {
            if (e.getCode() > max) {
                max = e.getCode();
            }
        }
        editorial.setCode(max + 1);
        editorial.setEstado(1);
        return editorialesRepo.save(editorial);
    }

    @PutMapping("/{code}")
    public EditorialesModel modificar(@PathVariable Integer code, @RequestBody EditorialesModel editorial) {
        editorial.setCode(code);
        return editorialesRepo.save(editorial);
    }

    @DeleteMapping("/{code}")
    public void darDeBaja(@PathVariable Integer code) {
        EditorialesModel editorial = editorialesRepo.findById(code).orElse(null);
        if (editorial != null) {
            editorial.setEstado(0);
            editorialesRepo.save(editorial);
        }
    }

    @PutMapping("/{code}/habilitar")
    public void habilitar(@PathVariable Integer code) {
        EditorialesModel editorial = editorialesRepo.findById(code).orElse(null);
        if (editorial != null) {
            editorial.setEstado(1);
            editorialesRepo.save(editorial);
        }
    }
}