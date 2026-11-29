package com.proyecto.Biblioteca.service;

import java.sql.Date;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.Biblioteca.dto.request.NuevoPrestamoRequest;
import com.proyecto.Biblioteca.exception.DatosInvalidosException;
import com.proyecto.Biblioteca.exception.NoSuchRegistroExistsException;

@Service
public class PrestamosService {

    private static final String NOMBRE_PERSONA =
            "TRIM(COALESCE(p.ap, '') || ' ' || COALESCE(p.am, '') || ' ' || p.nombre)";

    private final JdbcTemplate jdbc;
    private final SesionService sesionService;

    public PrestamosService(JdbcTemplate jdbc, SesionService sesionService) {
        this.jdbc = jdbc;
        this.sesionService = sesionService;
    }

    public List<Map<String, Object>> listarEstudiantes() {
        return jdbc.queryForList(
                "SELECT CAST(d.ci AS VARCHAR) AS ci, " + NOMBRE_PERSONA + " AS nombre "
                + "FROM datos d JOIN personas p ON p.codper = d.codper "
                + "WHERE p.estado = 1 AND p.tipoper = 'P' ORDER BY nombre");
    }

    public List<Map<String, Object>> listarLibres() {
        return jdbc.queryForList(
                "SELECT e.codinv, t.titulo FROM ejemplares e "
                + "JOIN textos t ON t.codt = e.codt "
                + "WHERE e.estado = 1 AND e.disponible = 1 AND t.estado = 1 "
                + "ORDER BY t.titulo, e.codinv");
    }

    public List<Map<String, Object>> buscar(String inicio, String fin, String estudiante, int estado) {
        StringBuilder sql = new StringBuilder(
                "SELECT m.codp, to_char(m.fecha, 'YYYY-MM-DD') AS fecha, "
                + "COALESCE(" + NOMBRE_PERSONA + ", m.ci) AS estudiante, "
                + "to_char(m.fini, 'YYYY-MM-DD') AS fini, to_char(m.ffin, 'YYYY-MM-DD') AS ffin, "
                + "m.tipopres, m.estado "
                + "FROM mprestamo m "
                + "LEFT JOIN datos d ON CAST(d.ci AS VARCHAR) = m.ci "
                + "LEFT JOIN personas p ON p.codper = d.codper "
                + "WHERE 1 = 1");
        List<Object> params = new ArrayList<>();

        try {
            if (inicio != null && !inicio.isBlank()) {
                sql.append(" AND m.fecha >= ?");
                params.add(Date.valueOf(LocalDate.parse(inicio)));
            }
            if (fin != null && !fin.isBlank()) {
                sql.append(" AND m.fecha <= ?");
                params.add(Date.valueOf(LocalDate.parse(fin)));
            }
        } catch (DateTimeParseException e) {
            throw new DatosInvalidosException("Las fechas del filtro no son válidas.");
        }

        if (estudiante != null && !estudiante.isBlank()) {
            sql.append(" AND LOWER(" + NOMBRE_PERSONA + ") LIKE ?");
            params.add("%" + estudiante.trim().toLowerCase() + "%");
        }
        if (estado != -1) {
            sql.append(" AND m.estado = ?");
            params.add(estado);
        }
        sql.append(" ORDER BY m.codp DESC");

        return jdbc.queryForList(sql.toString(), params.toArray());
    }

    public Map<String, Object> buscarPrestamo(int codp) {
        List<Map<String, Object>> filas = jdbc.queryForList(
                "SELECT m.codp, to_char(m.fecha, 'YYYY-MM-DD') AS fecha, "
                + "to_char(m.fini, 'YYYY-MM-DD') AS fini, to_char(m.ffin, 'YYYY-MM-DD') AS ffin, "
                + "m.tipopres, m.estado, m.ci, m.login, "
                + "COALESCE(" + NOMBRE_PERSONA + ", m.ci) AS estudiante "
                + "FROM mprestamo m "
                + "LEFT JOIN datos d ON CAST(d.ci AS VARCHAR) = m.ci "
                + "LEFT JOIN personas p ON p.codper = d.codper "
                + "WHERE m.codp = ?", codp);

        if (filas.isEmpty()) {
            throw new NoSuchRegistroExistsException("El préstamo no existe.");
        }

        Map<String, Object> prestamo = new LinkedHashMap<>(filas.get(0));
        prestamo.put("ejemplares", jdbc.queryForList(
                "SELECT d.codinv, t.titulo, d.estado FROM dprestamo d "
                + "JOIN ejemplares e ON e.codinv = d.codinv "
                + "JOIN textos t ON t.codt = e.codt "
                + "WHERE d.codp = ? ORDER BY d.codinv", codp));
        return prestamo;
    }

    @Transactional
    public Integer registrar(NuevoPrestamoRequest datos) {

        LocalDate fecha = leerFecha(datos.fecha(), "la fecha");
        LocalDate fini = leerFecha(datos.fini(), "la fecha de inicio");
        LocalDate ffin = leerFecha(datos.ffin(), "la fecha fin");

        if (ffin.isBefore(fini)) {
            throw new DatosInvalidosException("La fecha fin no puede ser anterior a la fecha de inicio.");
        }
        if (datos.tipopres() == null || (datos.tipopres() != 1 && datos.tipopres() != 2)) {
            throw new DatosInvalidosException("Seleccione el tipo de préstamo.");
        }
        if (datos.ci() == null || datos.ci().isBlank()) {
            throw new DatosInvalidosException("Seleccione un estudiante.");
        }

        Integer estudiante = jdbc.queryForObject(
                "SELECT COUNT(*) FROM datos d JOIN personas p ON p.codper = d.codper "
                + "WHERE CAST(d.ci AS VARCHAR) = ? AND p.estado = 1", Integer.class, datos.ci());
        if (estudiante == null || estudiante == 0) {
            throw new NoSuchRegistroExistsException("El estudiante seleccionado no existe o está dado de baja.");
        }

        String login = sesionService.resolverLogin(datos.login());

        LinkedHashSet<Integer> ejemplares = new LinkedHashSet<>();
        if (datos.ejemplares() != null) {
            for (Integer inv : datos.ejemplares()) {
                if (inv != null && inv > 0) {
                    ejemplares.add(inv);
                }
            }
        }
        if (ejemplares.isEmpty()) {
            throw new DatosInvalidosException("Debe seleccionar al menos un ejemplar.");
        }

        
        for (Integer inv : ejemplares) {
            List<Map<String, Object>> filas = jdbc.queryForList(
                    "SELECT disponible, estado FROM ejemplares WHERE codinv = ? FOR UPDATE", inv);
            if (filas.isEmpty()) {
                throw new NoSuchRegistroExistsException("El ejemplar " + inv + " no existe.");
            }
            int disponible = ((Number) filas.get(0).get("disponible")).intValue();
            int estado = ((Number) filas.get(0).get("estado")).intValue();
            if (estado != 1 || disponible != 1) {
                throw new DatosInvalidosException("El ejemplar " + inv + " ya no está libre.");
            }
        }

        jdbc.execute("LOCK TABLE mprestamo IN EXCLUSIVE MODE");
        Integer codp = jdbc.queryForObject(
                "SELECT COALESCE(MAX(codp), 0) + 1 FROM mprestamo", Integer.class);

        jdbc.update("INSERT INTO mprestamo (codp, fecha, fini, ffin, tipopres, estado, ci, login) "
                + "VALUES (?, ?, ?, ?, ?, 1, ?, ?)",
                codp, Date.valueOf(fecha), Date.valueOf(fini), Date.valueOf(ffin),
                datos.tipopres(), datos.ci(), login);

        for (Integer inv : ejemplares) {
            jdbc.update("INSERT INTO dprestamo (codp, codinv, estado) VALUES (?, ?, 1)", codp, inv);
            jdbc.update("UPDATE ejemplares SET disponible = 0 WHERE codinv = ?", inv);
        }

        return codp;
    }
    @Transactional
    public void eliminar(int codp) {
        List<Map<String, Object>> filas = jdbc.queryForList(
                "SELECT estado FROM mprestamo WHERE codp = ? FOR UPDATE", codp);

        if (filas.isEmpty()) {
            throw new NoSuchRegistroExistsException("El préstamo no existe.");
        }
        if (((Number) filas.get(0).get("estado")).intValue() == 0) {
            throw new DatosInvalidosException("El préstamo ya está dado de baja.");
        }

        Integer devueltos = jdbc.queryForObject(
                "SELECT COUNT(*) FROM dprestamo WHERE codp = ? AND estado = 0", Integer.class, codp);
        if (devueltos != null && devueltos > 0) {
            throw new DatosInvalidosException(
                    "El préstamo tiene devoluciones registradas. Anule primero las devoluciones (B-14).");
        }

        jdbc.update("UPDATE mprestamo SET estado = 0 WHERE codp = ?", codp);
        jdbc.update("UPDATE ejemplares SET disponible = 1 WHERE codinv IN "
                + "(SELECT codinv FROM dprestamo WHERE codp = ? AND estado = 1)", codp);
    }

    private LocalDate leerFecha(String valor, String nombre) {
        if (valor == null || valor.isBlank()) {
            throw new DatosInvalidosException("Ingrese " + nombre + ".");
        }
        try {
            return LocalDate.parse(valor);
        } catch (DateTimeParseException e) {
            throw new DatosInvalidosException("El valor de " + nombre + " no es una fecha válida.");
        }
    }
}