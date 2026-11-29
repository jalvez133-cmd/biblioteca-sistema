package com.proyecto.Biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ejemplares")
public class EjemplaresController {

    @Autowired
    JdbcTemplate jdbc;

    public record NuevoEjemplar(Integer codt, Integer codinv, String login) {
    }

    public record CambioInventario(Integer nuevo) {
    }

    
    @GetMapping("/texto/{codt}")
    public List<Map<String, Object>> listar(@PathVariable int codt,
                                            @RequestParam(defaultValue = "1") int estado) {
        return jdbc.queryForList(
                "SELECT codinv, disponible, estado FROM ejemplares "
                + "WHERE codt = ? AND estado = ? ORDER BY codinv", codt, estado);
    }

    
    @PostMapping
    public ResponseEntity<?> guardar(@RequestBody NuevoEjemplar datos) {
        if (datos.codt() == null || datos.codt() <= 0) {
            return malo("Debe seleccionar un texto");
        }
        if (datos.codinv() == null || datos.codinv() <= 0) {
            return malo("Debe ingresar un número de inventario válido");
        }

        Integer texto = jdbc.queryForObject(
                "SELECT COUNT(*) FROM textos WHERE codt = ? AND estado = 1", Integer.class, datos.codt());
        if (texto == null || texto == 0) {
            return malo("El texto no existe o está dado de baja");
        }

        if (existe(datos.codinv())) {
            return malo("El número de inventario " + datos.codinv() + " ya está registrado");
        }

        String login = resolverLogin(datos.login());
        if (login == null) {
            return malo("No se pudo identificar al usuario conectado");
        }

        jdbc.update("INSERT INTO ejemplares (codinv, disponible, estado, codt, per_resp, per_anula) "
                + "VALUES (?, 1, 1, ?, ?, NULL)", datos.codinv(), datos.codt(), login);

        return ResponseEntity.ok(Map.of("mensaje", "Ejemplar guardado satisfactoriamente"));
    }

    
    @PutMapping("/{codinv}")
    public ResponseEntity<?> modificar(@PathVariable int codinv, @RequestBody CambioInventario datos) {
        if (datos.nuevo() == null || datos.nuevo() <= 0) {
            return malo("Debe ingresar un número de inventario válido");
        }
        if (!existe(codinv)) {
            return ResponseEntity.status(404).body(Map.of("mensaje", "El ejemplar no existe"));
        }
        if (datos.nuevo() == codinv) {
            return malo("El número nuevo es igual al anterior");
        }
        if (existe(datos.nuevo())) {
            return malo("El número de inventario " + datos.nuevo() + " ya está registrado");
        }

        Integer usos = jdbc.queryForObject(
                "SELECT (SELECT COUNT(*) FROM dprestamo WHERE codinv = ?) "
                + "+ (SELECT COUNT(*) FROM ddevol WHERE codinv = ?)", Integer.class, codinv, codinv);
        if (usos != null && usos > 0) {
            return malo("No se puede modificar: el ejemplar ya tiene préstamos o devoluciones registrados");
        }

        jdbc.update("UPDATE ejemplares SET codinv = ? WHERE codinv = ?", datos.nuevo(), codinv);
        return ResponseEntity.ok(Map.of("mensaje", "Ejemplar modificado satisfactoriamente"));
    }

    
    @DeleteMapping("/{codinv}")
    public ResponseEntity<?> darDeBaja(@PathVariable int codinv,
                                       @RequestParam(defaultValue = "") String login) {
        List<Map<String, Object>> filas = jdbc.queryForList(
                "SELECT disponible FROM ejemplares WHERE codinv = ?", codinv);
        if (filas.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("mensaje", "El ejemplar no existe"));
        }
        if (((Number) filas.get(0).get("disponible")).intValue() == 0) {
            return malo("No se puede dar de baja: el ejemplar está prestado");
        }

        String quien = resolverLogin(login);
        if (quien == null) {
            return malo("No se pudo identificar al usuario conectado");
        }

        jdbc.update("UPDATE ejemplares SET estado = 0, per_anula = ? WHERE codinv = ?", quien, codinv);
        return ResponseEntity.ok(Map.of("mensaje", "Ejemplar dado de baja"));
    }

    
    @PutMapping("/{codinv}/habilitar")
    public ResponseEntity<?> habilitar(@PathVariable int codinv) {
        if (!existe(codinv)) {
            return ResponseEntity.status(404).body(Map.of("mensaje", "El ejemplar no existe"));
        }
        jdbc.update("UPDATE ejemplares SET estado = 1, per_anula = NULL WHERE codinv = ?", codinv);
        return ResponseEntity.ok(Map.of("mensaje", "Ejemplar habilitado"));
    }

    

    private ResponseEntity<?> malo(String mensaje) {
        return ResponseEntity.badRequest().body(Map.of("mensaje", mensaje));
    }

    private boolean existe(int codinv) {
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM ejemplares WHERE codinv = ?", Integer.class, codinv);
        return n != null && n > 0;
    }

    
    private String resolverLogin(String enviado) {
        String login = enviado;
        if (login == null || login.isBlank()) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
                login = auth.getName();
            }
        }
        if (login == null || login.isBlank()) {
            return null;
        }
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM usuarios WHERE login = ?", Integer.class, login);
        return (n != null && n > 0) ? login : null;
    }
}