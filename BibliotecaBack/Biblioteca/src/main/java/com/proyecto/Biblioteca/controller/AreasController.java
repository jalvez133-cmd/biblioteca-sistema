package com.proyecto.Biblioteca.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;
import org.springframework.http.ResponseEntity;

import com.proyecto.Biblioteca.model.AreasModel;
import com.proyecto.Biblioteca.repository.AreasRepo;

@RestController
@RequestMapping("/areas")
public class AreasController {

    @Autowired
    AreasRepo areasRepository;
    
    @GetMapping
    public List<AreasModel> listar() {
        return areasRepository.findAll();
    }
    @GetMapping("/activas")
    public List<AreasModel> listarActivas() {
        return areasRepository.findByEstado(1);
    }
 @PostMapping
 public ResponseEntity<?> guardar(@RequestBody AreasModel area) {

     if (sinNombre(area)) {
         return ResponseEntity.badRequest()
                 .body(Map.of("mensaje", "Debe ingresar el nombre del área"));
     }

     int max = 0;

     for (AreasModel a : areasRepository.findAll()) {
         if (a.getCoda() > max) {
             max = a.getCoda();
         }
     }

     area.setCoda(max + 1);
     area.setEstado(1);

     AreasModel areaGuardada = areasRepository.save(area);

     return ResponseEntity.ok(
         Map.of(
             "mensaje", "Área guardada satisfactoriamente",
             "area", areaGuardada
         )
     );
 }

    @PutMapping("/{coda}")
    public ResponseEntity<?> modificar(@PathVariable Integer coda, @RequestBody AreasModel area) {
        if (sinNombre(area)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Debe ingresar el nombre del área"));
        }

        area.setCoda(coda);
        return ResponseEntity.ok(areasRepository.save(area));
    }

    private boolean sinNombre(AreasModel area) {
        return area.getNombre() == null || area.getNombre().isBlank();
    }

    @DeleteMapping("/{coda}")
    public void darDeBaja(@PathVariable Integer coda) {
        AreasModel area = areasRepository.findById(coda).orElse(null);
        if (area != null) {
            area.setEstado(0);
            areasRepository.save(area);
        }
    }

    @GetMapping("/buscar")
    public List<AreasModel> buscar(@RequestParam(defaultValue = "") String filtro,
                                   @RequestParam(defaultValue = "-1") int estado) {
        if (estado == -1) {
            return areasRepository.findByNombreContainingIgnoreCase(filtro);
        }
        return areasRepository.findByEstadoAndNombreContainingIgnoreCase(estado, filtro);
    }
    @PutMapping("/{coda}/habilitar")
    public void habilitar(@PathVariable Integer coda) {
        AreasModel area = areasRepository.findById(coda).orElse(null);
        if (area != null) {
            area.setEstado(1);
            areasRepository.save(area);
        }
    }
}
