package com.proyecto.Biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/asignaciones")
public class AsignacionesController {

    @Autowired
    JdbcTemplate jdbc;

    
    @GetMapping("/menus/{codm}/procesos")
    public List<Map<String, Object>> procesosDeMenu(@PathVariable Integer codm,
            @RequestParam(defaultValue = "") String filtro,
            @RequestParam(defaultValue = "todos") String modo) {
        return listar("procesos", "codp", "mepro", "codm", codm, filtro, modo);
    }

    @PostMapping("/menus/{codm}/procesos/{codp}")
    public void asignarProceso(@PathVariable Integer codm, @PathVariable Integer codp) {
        jdbc.update("INSERT INTO mepro (codm, codp) VALUES (?, ?) ON CONFLICT DO NOTHING", codm, codp);
    }

    @DeleteMapping("/menus/{codm}/procesos/{codp}")
    public void quitarProceso(@PathVariable Integer codm, @PathVariable Integer codp) {
        jdbc.update("DELETE FROM mepro WHERE codm = ? AND codp = ?", codm, codp);
    }

    
    @GetMapping("/roles/{codr}/menus")
    public List<Map<String, Object>> menusDeRol(@PathVariable Integer codr,
            @RequestParam(defaultValue = "") String filtro,
            @RequestParam(defaultValue = "todos") String modo) {
        return listar("menus", "codm", "rolme", "codr", codr, filtro, modo);
    }

    @PostMapping("/roles/{codr}/menus/{codm}")
    public void asignarMenu(@PathVariable Integer codr, @PathVariable Integer codm) {
        jdbc.update("INSERT INTO rolme (codr, codm) VALUES (?, ?) ON CONFLICT DO NOTHING", codr, codm);
    }

    @DeleteMapping("/roles/{codr}/menus/{codm}")
    public void quitarMenu(@PathVariable Integer codr, @PathVariable Integer codm) {
        jdbc.update("DELETE FROM rolme WHERE codr = ? AND codm = ?", codr, codm);
    }

    
    @GetMapping("/usuarios")
    public List<Map<String, Object>> usuarios(@RequestParam(defaultValue = "") String filtro) {
        String sql = "SELECT u.login AS login, "
                + "TRIM(COALESCE(p.ap, '') || ' ' || COALESCE(p.am, '') || ' ' || p.nombre) AS nombre "
                + "FROM usuarios u JOIN personas p ON p.codper = u.codper "
                + "WHERE u.estado = 1 AND LOWER(COALESCE(p.ap, '') || ' ' || COALESCE(p.am, '') || ' ' "
                + "|| p.nombre || ' ' || u.login) LIKE ? "
                + "ORDER BY nombre";
        return jdbc.queryForList(sql, "%" + filtro.toLowerCase() + "%");
    }

    @GetMapping("/usuarios/{login}/roles")
    public List<Map<String, Object>> rolesDeUsuario(@PathVariable String login,
            @RequestParam(defaultValue = "") String filtro,
            @RequestParam(defaultValue = "todos") String modo) {
        return listar("roles", "codr", "rolusu", "login", login, filtro, modo);
    }

    @PostMapping("/usuarios/{login}/roles/{codr}")
    public void asignarRol(@PathVariable String login, @PathVariable Integer codr) {
        jdbc.update("INSERT INTO rolusu (codr, login) VALUES (?, ?) ON CONFLICT DO NOTHING", codr, login);
    }

    @DeleteMapping("/usuarios/{login}/roles/{codr}")
    public void quitarRol(@PathVariable String login, @PathVariable Integer codr) {
        jdbc.update("DELETE FROM rolusu WHERE codr = ? AND login = ?", codr, login);
    }

    
    
    private List<Map<String, Object>> listar(String tablaItems, String colItem, String tablaRel,
            String colOwner, Object owner, String filtro, String modo) {

        String sql = "SELECT i." + colItem + " AS id, i.nombre AS nombre, "
                + "(r." + colOwner + " IS NOT NULL) AS asignado "
                + "FROM " + tablaItems + " i "
                + "LEFT JOIN " + tablaRel + " r ON r." + colItem + " = i." + colItem
                + " AND r." + colOwner + " = ? "
                + "WHERE i.estado = 1 AND LOWER(i.nombre) LIKE ?";

        if (modo.equals("si")) {
            sql += " AND r." + colOwner + " IS NOT NULL";
        } else if (modo.equals("no")) {
            sql += " AND r." + colOwner + " IS NULL";
        }
        sql += " ORDER BY i." + colItem;

        return jdbc.queryForList(sql, owner, "%" + filtro.toLowerCase() + "%");
    }
}