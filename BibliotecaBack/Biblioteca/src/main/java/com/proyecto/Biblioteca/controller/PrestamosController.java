package com.proyecto.Biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.proyecto.Biblioteca.dto.request.NuevoPrestamoRequest;
import com.proyecto.Biblioteca.service.PrestamosService;

@RestController
@RequestMapping("/prestamos")
public class PrestamosController {

    private final PrestamosService prestamosService;

    public PrestamosController(PrestamosService prestamosService) {
        this.prestamosService = prestamosService;
    }

    @GetMapping("/estudiantes")
    public List<Map<String, Object>> estudiantes() {
        return prestamosService.listarEstudiantes();
    }

    @GetMapping("/libres")
    public List<Map<String, Object>> libres() {
        return prestamosService.listarLibres();
    }

    @GetMapping("/buscar")
    public List<Map<String, Object>> buscar(@RequestParam(defaultValue = "") String inicio,
                                            @RequestParam(defaultValue = "") String fin,
                                            @RequestParam(defaultValue = "") String estudiante,
                                            @RequestParam(defaultValue = "-1") int estado) {
        return prestamosService.buscar(inicio, fin, estudiante, estado);
    }

    @GetMapping("/{codp}")
    public Map<String, Object> detalle(@PathVariable int codp) {
        return prestamosService.buscarPrestamo(codp);
    }

    @PostMapping
    public ResponseEntity<?> guardar(@RequestBody NuevoPrestamoRequest datos) {
        Integer codp = prestamosService.registrar(datos);
        return ResponseEntity.ok(Map.of(
                "mensaje", "Préstamo guardado satisfactoriamente",
                "codp", codp));
    }

    @DeleteMapping("/{codp}")
    public ResponseEntity<?> eliminar(@PathVariable int codp) {
        prestamosService.eliminar(codp);
        return ResponseEntity.ok(Map.of("mensaje", "Préstamo eliminado"));
    }
}