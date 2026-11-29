package com.proyecto.Biblioteca.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.model.AutoresModel;
import com.proyecto.Biblioteca.repository.AutoresRepo;
import java.util.Map;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/autores")
public class AutoresController {

    @Autowired
    AutoresRepo autoresRepo;

    @GetMapping
    public List<AutoresModel> listar() {
        return autoresRepo.findAll();
    }

    @GetMapping("/buscar")
    public List<AutoresModel> buscar(@RequestParam(defaultValue = "") String filtro,
                                     @RequestParam(defaultValue = "-1") int estado) {
        List<AutoresModel> base;
        if (estado == -1) {
            base = autoresRepo.findAll();
        } else {
            base = autoresRepo.findByEstado(estado);
        }

        List<AutoresModel> resultado = new ArrayList<>();
        String buscado = filtro.toLowerCase();

        for (AutoresModel a : base) {
            String ap = a.getAp() == null ? "" : a.getAp();
            String am = a.getAm() == null ? "" : a.getAm();
            String texto = (ap + " " + am + " " + a.getNombre()).toLowerCase();
            if (texto.contains(buscado)) {
                resultado.add(a);
            }
        }
        return resultado;
    }

    @PostMapping
    public ResponseEntity<?> guardar(@RequestBody AutoresModel autor) {
        if (sinApellidos(autor)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Debe ingresar al menos un apellido (paterno o materno)"));
        }

        int max = 0;
        for (AutoresModel a : autoresRepo.findAll()) {
            if (a.getCoda() > max) {
                max = a.getCoda();
            }
        }
        autor.setCoda(max + 1);
        autor.setEstado(1);
        return ResponseEntity.ok(autoresRepo.save(autor));
    }

    @PutMapping("/{coda}")
    public ResponseEntity<?> modificar(@PathVariable Integer coda, @RequestBody AutoresModel autor) {
        if (sinApellidos(autor)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Debe ingresar al menos un apellido (paterno o materno)"));
        }

        autor.setCoda(coda);
        return ResponseEntity.ok(autoresRepo.save(autor));
    }

    private boolean sinApellidos(AutoresModel autor) {
        boolean sinAp = autor.getAp() == null || autor.getAp().isBlank();
        boolean sinAm = autor.getAm() == null || autor.getAm().isBlank();
        return sinAp && sinAm;
    }

    @DeleteMapping("/{coda}")
    public void darDeBaja(@PathVariable Integer coda) {
        AutoresModel autor = autoresRepo.findById(coda).orElse(null);
        if (autor != null) {
            autor.setEstado(0);
            autoresRepo.save(autor);
        }
    }

    @PutMapping("/{coda}/habilitar")
    public void habilitar(@PathVariable Integer coda) {
        AutoresModel autor = autoresRepo.findById(coda).orElse(null);
        if (autor != null) {
            autor.setEstado(1);
            autoresRepo.save(autor);
        }
    }
}