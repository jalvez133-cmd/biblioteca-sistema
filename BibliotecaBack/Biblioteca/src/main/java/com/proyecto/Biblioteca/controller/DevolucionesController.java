
package com.proyecto.Biblioteca.controller;

import java.sql.Date;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/devoluciones")
public class DevolucionesController {

    @Autowired
    JdbcTemplate jdbc;

    public record NuevaDevolucion(
            Integer codp,
            String login,
            List<Integer> ejemplares) {
    }

    private static final String NOMBRE_PERSONA =
            "TRIM(COALESCE(p.ap, '') || ' ' || COALESCE(p.am, '') || ' ' || p.nombre)";

    
    
    
    
    

    @GetMapping("/prestamos")
    public ResponseEntity<?> buscar(
            @RequestParam(defaultValue = "") String inicio,
            @RequestParam(defaultValue = "") String fin,
            @RequestParam(defaultValue = "") String estudiante,
            @RequestParam(defaultValue = "") String inventario,
            @RequestParam(defaultValue = "prestados") String modo) {

        StringBuilder sql = new StringBuilder(
                "SELECT m.codp, to_char(m.fecha, 'YYYY-MM-DD') AS fecha, "
                + "COALESCE(" + NOMBRE_PERSONA + ", m.ci) AS estudiante, "
                + "to_char(m.fini, 'YYYY-MM-DD') AS fini, "
                + "to_char(m.ffin, 'YYYY-MM-DD') AS ffin, "
                + "m.tipopres, m.estado "
                + "FROM mprestamo m "
                + "LEFT JOIN datos d ON CAST(d.ci AS VARCHAR) = m.ci "
                + "LEFT JOIN personas p ON p.codper = d.codper "
                + "WHERE m.estado = 1");

        List<Object> params = new ArrayList<>();

        if ("devueltos".equals(modo)) {
            sql.append(" AND NOT EXISTS "
                    + "(SELECT 1 FROM dprestamo x "
                    + "WHERE x.codp = m.codp AND x.estado = 1)");
        } else {
            sql.append(" AND EXISTS "
                    + "(SELECT 1 FROM dprestamo x "
                    + "WHERE x.codp = m.codp AND x.estado = 1)");
        }

        try {
            if (!inicio.isBlank()) {
                sql.append(" AND m.fecha >= ?");
                params.add(Date.valueOf(LocalDate.parse(inicio)));
            }

            if (!fin.isBlank()) {
                sql.append(" AND m.fecha <= ?");
                params.add(Date.valueOf(LocalDate.parse(fin)));
            }

        } catch (DateTimeParseException e) {
            return malo("Las fechas del filtro no son válidas");
        }

        if (!estudiante.isBlank()) {
            sql.append(" AND LOWER(" + NOMBRE_PERSONA + ") LIKE ?");
            params.add("%" + estudiante.trim().toLowerCase() + "%");
        }

        if (!inventario.isBlank()) {
            int inv;

            try {
                inv = Integer.parseInt(inventario.trim());
            } catch (NumberFormatException e) {
                return malo("El número de inventario debe ser un número entero");
            }

            sql.append(" AND EXISTS "
                    + "(SELECT 1 FROM dprestamo y "
                    + "WHERE y.codp = m.codp AND y.codinv = ?)");
            params.add(inv);
        }

        sql.append(" ORDER BY m.codp DESC");

        return ResponseEntity.ok(
                jdbc.queryForList(sql.toString(), params.toArray()));
    }

    
    
    
    

    @PostMapping
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> guardar(@RequestBody NuevaDevolucion datos) {

        if (datos.codp() == null || datos.codp() <= 0) {
            return malo("Debe seleccionar un préstamo");
        }

        String login = resolverLogin(datos.login());

        if (login == null) {
            return malo("No se pudo identificar al usuario conectado");
        }

        LinkedHashSet<Integer> ejemplares = new LinkedHashSet<>();

        if (datos.ejemplares() != null) {
            for (Integer inv : datos.ejemplares()) {
                if (inv != null && inv > 0) {
                    ejemplares.add(inv);
                }
            }
        }

        if (ejemplares.isEmpty()) {
            return malo("Debe marcar al menos un ejemplar devuelto");
        }

        List<Map<String, Object>> prestamo = jdbc.queryForList(
                "SELECT estado FROM mprestamo WHERE codp = ? FOR UPDATE",
                datos.codp());

        if (prestamo.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(Map.of("mensaje", "El préstamo no existe"));
        }

        if (((Number) prestamo.get(0).get("estado")).intValue() != 1) {
            return malo("El préstamo está dado de baja");
        }

        

        for (Integer inv : ejemplares) {

            List<Map<String, Object>> filas = jdbc.queryForList(
                    "SELECT estado FROM dprestamo "
                    + "WHERE codp = ? AND codinv = ? FOR UPDATE",
                    datos.codp(), inv);

            if (filas.isEmpty()) {
                return malo("El ejemplar " + inv + " no pertenece a este préstamo");
            }

            if (((Number) filas.get(0).get("estado")).intValue() != 1) {
                return malo("El ejemplar " + inv + " ya fue devuelto");
            }
        }

        jdbc.execute("LOCK TABLE mdevol IN EXCLUSIVE MODE");

        Integer codd = jdbc.queryForObject(
                "SELECT COALESCE(MAX(codd), 0) + 1 FROM mdevol",
                Integer.class);

        jdbc.update(
                "INSERT INTO mdevol (codd, fecha, estado, login, codp) "
                + "VALUES (?, ?, 1, ?, ?)",
                codd,
                Date.valueOf(LocalDate.now()),
                login,
                datos.codp());

        for (Integer inv : ejemplares) {

            jdbc.update(
                    "INSERT INTO ddevol (codd, codinv) VALUES (?, ?)",
                    codd, inv);

            jdbc.update(
                    "UPDATE dprestamo SET estado = 0 "
                    + "WHERE codp = ? AND codinv = ?",
                    datos.codp(), inv);

            jdbc.update(
                    "UPDATE ejemplares SET disponible = 1 WHERE codinv = ?",
                    inv);
        }

        return ResponseEntity.ok(
                Map.of(
                        "mensaje", "Devolución guardada satisfactoriamente",
                        "codd", codd));
    }

    
    
    
    

    @GetMapping("/buscar")
    public ResponseEntity<?> buscarDevoluciones(
            @RequestParam(defaultValue = "") String inicio,
            @RequestParam(defaultValue = "") String fin,
            @RequestParam(defaultValue = "") String estudiante,
            @RequestParam(defaultValue = "1") int estado) {

        StringBuilder sql = new StringBuilder(
                "SELECT md.codd, "
                + "to_char(md.fecha, 'YYYY-MM-DD') AS fecha, "
                + "COALESCE(" + NOMBRE_PERSONA + ", m.ci) AS estudiante, "
                + "md.codp, md.estado "
                + "FROM mdevol md "
                + "JOIN mprestamo m ON m.codp = md.codp "
                + "LEFT JOIN datos d ON CAST(d.ci AS VARCHAR) = m.ci "
                + "LEFT JOIN personas p ON p.codper = d.codper "
                + "WHERE 1 = 1");

        List<Object> params = new ArrayList<>();

        try {
            if (!inicio.isBlank()) {
                sql.append(" AND md.fecha >= ?");
                params.add(Date.valueOf(LocalDate.parse(inicio)));
            }

            if (!fin.isBlank()) {
                sql.append(" AND md.fecha <= ?");
                params.add(Date.valueOf(LocalDate.parse(fin)));
            }

        } catch (DateTimeParseException e) {
            return malo("Las fechas del filtro no son válidas");
        }

        if (!estudiante.isBlank()) {
            sql.append(" AND LOWER(" + NOMBRE_PERSONA + ") LIKE ?");
            params.add("%" + estudiante.trim().toLowerCase() + "%");
        }

        if (estado != -1) {
            sql.append(" AND md.estado = ?");
            params.add(estado);
        }

        sql.append(" ORDER BY md.codd DESC");

        return ResponseEntity.ok(
                jdbc.queryForList(sql.toString(), params.toArray()));
    }

    
    
    

    @GetMapping("/{codd}/detalle")
    public List<Map<String, Object>> detalleDevolucion(
            @PathVariable int codd) {

        return jdbc.queryForList(
                "SELECT dd.codinv, t.titulo "
                + "FROM ddevol dd "
                + "JOIN ejemplares e ON e.codinv = dd.codinv "
                + "JOIN textos t ON t.codt = e.codt "
                + "WHERE dd.codd = ? "
                + "ORDER BY dd.codinv",
                codd);
    }

    
    
    
    

    @DeleteMapping("/{codd}")
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> anular(@PathVariable int codd) {

        List<Map<String, Object>> dev = jdbc.queryForList(
                "SELECT estado, codp FROM mdevol "
                + "WHERE codd = ? FOR UPDATE",
                codd);

        if (dev.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(Map.of("mensaje", "La devolución no existe"));
        }

        if (((Number) dev.get(0).get("estado")).intValue() == 0) {
            return malo("La devolución ya está anulada");
        }

        int codp = ((Number) dev.get(0).get("codp")).intValue();

        List<Map<String, Object>> prestamo = jdbc.queryForList(
                "SELECT estado FROM mprestamo "
                + "WHERE codp = ? FOR UPDATE",
                codp);

        if (prestamo.isEmpty()
                || ((Number) prestamo.get(0).get("estado")).intValue() != 1) {
            return malo("El préstamo de esta devolución está dado de baja");
        }

        List<Integer> ejemplares = jdbc.queryForList(
                "SELECT codinv FROM ddevol "
                + "WHERE codd = ? ORDER BY codinv",
                Integer.class,
                codd);

        

        for (Integer inv : ejemplares) {

            List<Map<String, Object>> filas = jdbc.queryForList(
                    "SELECT disponible, estado FROM ejemplares "
                    + "WHERE codinv = ? FOR UPDATE",
                    inv);

            if (filas.isEmpty()) {
                return malo("El ejemplar " + inv + " no existe");
            }

            if (((Number) filas.get(0).get("estado")).intValue() != 1) {
                return malo(
                        "El ejemplar " + inv
                        + " está dado de baja; habilítelo en Ejemplares antes de anular");
            }

            if (((Number) filas.get(0).get("disponible")).intValue() != 1) {
                return malo(
                        "El ejemplar " + inv
                        + " ya fue prestado nuevamente; no se puede anular la devolución");
            }
        }

        jdbc.update(
                "UPDATE mdevol SET estado = 0 WHERE codd = ?",
                codd);

        for (Integer inv : ejemplares) {

            jdbc.update(
                    "UPDATE dprestamo SET estado = 1 "
                    + "WHERE codp = ? AND codinv = ?",
                    codp, inv);

            jdbc.update(
                    "UPDATE ejemplares SET disponible = 0 "
                    + "WHERE codinv = ?",
                    inv);
        }

        return ResponseEntity.ok(
                Map.of("mensaje", "Devolución anulada"));
    }

    
    
    

    private ResponseEntity<?> malo(String mensaje) {
        return ResponseEntity.badRequest()
                .body(Map.of("mensaje", mensaje));
    }

    private String resolverLogin(String enviado) {

        String login = enviado;

        if (login == null || login.isBlank()) {

            Authentication auth = SecurityContextHolder
                    .getContext()
                    .getAuthentication();

            if (auth != null
                    && auth.isAuthenticated()
                    && !"anonymousUser".equals(auth.getName())) {

                login = auth.getName();
            }
        }

        if (login == null || login.isBlank()) {
            return null;
        }

        Integer n = jdbc.queryForObject(
                "SELECT COUNT(*) FROM usuarios WHERE login = ?",
                Integer.class,
                login);

        return (n != null && n > 0) ? login : null;
    }
}
