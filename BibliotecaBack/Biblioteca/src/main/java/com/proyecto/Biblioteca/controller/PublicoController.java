package com.proyecto.Biblioteca.controller;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/publico")
public class PublicoController {

    @Autowired
    JdbcTemplate jdbc;

    @Value("${app.documentos.textos.dir}")
    private String dirDocumentos;

    
    private static final String SELECT_BASE =
            "SELECT t.codt, t.titulo, "
            + "COALESCE((SELECT string_agg(TRIM(COALESCE(au.ap, '') || ' ' || COALESCE(au.am, '') "
            + "|| ' ' || au.nombre), ', ' ORDER BY au.coda) "
            + "FROM escriben es JOIN autores au ON au.coda = es.coda WHERE es.codt = t.codt), '') AS autores, "
            + "COALESCE(e.nombre, '') AS editorial, "
            + "to_char(t.fechapub, 'YYYY-MM-DD') AS fecha, "
            + "COALESCE(a.nombre, '') AS area, ti.nombre AS tipo, "
+ "EXISTS (SELECT 1 FROM tipotex td WHERE td.codt = t.codt AND td.docum IS NOT NULL AND td.docum <> '') AS \"documentoDigital\" "
+ "FROM textos t "
            + "JOIN tipotex tt ON tt.codt = t.codt "
            + "JOIN tipos ti ON ti.codtipo = tt.codtipo "
            + "LEFT JOIN areas a ON a.coda = t.coda "
            + "LEFT JOIN editoriales e ON e.code = t.code "
            + "WHERE t.estado = 1";

    
    @GetMapping("/combos")
    public Map<String, Object> combos() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("areas", jdbc.queryForList(
                "SELECT coda AS id, nombre FROM areas WHERE estado = 1 ORDER BY nombre"));
        m.put("editoriales", jdbc.queryForList(
                "SELECT code AS id, nombre FROM editoriales WHERE estado = 1 ORDER BY nombre"));
        m.put("tipos", jdbc.queryForList(
                "SELECT codtipo AS id, nombre FROM tipos WHERE estado = 1 ORDER BY codtipo"));
        return m;
    }

    
    @GetMapping("/buscar")
    public List<Map<String, Object>> buscar(@RequestParam(defaultValue = "") String titulo,
                                            @RequestParam(defaultValue = "") String autor,
                                            @RequestParam(defaultValue = "0") int coda,
                                            @RequestParam(defaultValue = "0") int code,
                                            @RequestParam(defaultValue = "0") int codtipo) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();

        if (!titulo.isBlank()) {
            sql.append(" AND LOWER(t.titulo) LIKE ?");
            params.add("%" + titulo.trim().toLowerCase() + "%");
        }
        if (!autor.isBlank()) {
            String like = "%" + autor.trim().toLowerCase() + "%";
            sql.append(" AND EXISTS (SELECT 1 FROM escriben s JOIN autores au2 ON au2.coda = s.coda "
                    + "WHERE s.codt = t.codt AND ("
                    + "LOWER(TRIM(COALESCE(au2.nombre, '') || ' ' || COALESCE(au2.ap, '') || ' ' || COALESCE(au2.am, ''))) LIKE ? "
                    + "OR LOWER(TRIM(COALESCE(au2.ap, '') || ' ' || COALESCE(au2.am, '') || ' ' || COALESCE(au2.nombre, ''))) LIKE ?))");
            params.add(like);
            params.add(like);
        }
        if (coda > 0) {
            sql.append(" AND t.coda = ?");
            params.add(coda);
        }
        if (code > 0) {
            sql.append(" AND t.code = ?");
            params.add(code);
        }
        if (codtipo > 0) {
            sql.append(" AND tt.codtipo = ?");
            params.add(codtipo);
        }

        sql.append(" ORDER BY t.titulo");
        return jdbc.queryForList(sql.toString(), params.toArray());
    }

    
    private static final String SELECT_DETALLE = """
            SELECT t.codt, t.titulo, t.resumen, t.isbn, t.edicion,
                   to_char(t.fechapub, 'YYYY-MM-DD') AS fecha,
                   COALESCE((SELECT string_agg(TRIM(COALESCE(au.ap, '') || ' ' || COALESCE(au.am, '')
                       || ' ' || au.nombre), ', ' ORDER BY au.coda)
                       FROM escriben es JOIN autores au ON au.coda = es.coda WHERE es.codt = t.codt), '') AS autores,
                   COALESCE(e.nombre, '') AS editorial,
                   COALESCE(a.nombre, '') AS area,
                   COALESCE((SELECT string_agg(ti.nombre, ', ' ORDER BY ti.nombre)
                       FROM tipotex tt JOIN tipos ti ON ti.codtipo = tt.codtipo WHERE tt.codt = t.codt), '') AS tipo,
                   COALESCE((SELECT COUNT(*) FROM ejemplares ej
                       WHERE ej.codt = t.codt AND ej.estado = 1 AND ej.disponible = 1), 0) AS disponibles,
                   EXISTS (SELECT 1 FROM tipotex tt WHERE tt.codt = t.codt AND tt.docum IS NOT NULL AND tt.docum <> '') AS "documentoDigital"
            FROM textos t
            LEFT JOIN areas a ON a.coda = t.coda
            LEFT JOIN editoriales e ON e.code = t.code
            WHERE t.estado = 1 AND t.codt = ?
            """;

    
    @GetMapping("/texto/{codt}")
    public ResponseEntity<?> detalle(@PathVariable int codt) {
        List<Map<String, Object>> filas = jdbc.queryForList(SELECT_DETALLE, codt);
        if (filas.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("mensaje", "El ejemplar no existe"));
        }
        return ResponseEntity.ok(filas.get(0));
    }

    
    @GetMapping("/texto/{codt}/archivo")
    public ResponseEntity<Resource> archivo(@PathVariable int codt) {
        List<String> docs = jdbc.queryForList(
                "SELECT tt.docum FROM tipotex tt JOIN textos t ON t.codt = tt.codt "
                + "WHERE t.codt = ? AND t.estado = 1 AND tt.docum IS NOT NULL AND tt.docum <> ''",
                String.class, codt);
        if (docs.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Path carpeta = Paths.get(dirDocumentos).toAbsolutePath().normalize();
        Path archivo = carpeta.resolve(docs.get(0)).normalize();

        if (!archivo.startsWith(carpeta) || !Files.isReadable(archivo)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + archivo.getFileName() + "\"")
                .body(new FileSystemResource(archivo));
    }
}