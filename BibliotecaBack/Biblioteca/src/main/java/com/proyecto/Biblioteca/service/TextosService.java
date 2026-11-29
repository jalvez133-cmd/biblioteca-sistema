
package com.proyecto.Biblioteca.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.Biblioteca.dto.request.TextoRequest;

@Service
public class TextosService {

    private final JdbcTemplate jdbc;

    @Value("${app.documentos.textos.dir}")
    private String directorioDocumentos;

    public TextosService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    
    @Transactional
    public Integer registrarTexto(TextoRequest texto, MultipartFile archivo) {

        if (texto.getTitulo() == null || texto.getTitulo().isBlank()) {
            throw new RuntimeException("El título es obligatorio");
        }

        if (texto.getCodtipo() == null) {
            throw new RuntimeException("Debe seleccionar un tipo");
        }

        List<Integer> resultados = jdbc.queryForList(
                "SELECT sw FROM tipos WHERE codtipo = ? AND estado = 1",
                Integer.class,
                texto.getCodtipo()
        );

        if (resultados.isEmpty()) {
            throw new RuntimeException("El tipo seleccionado no existe o está inactivo");
        }

        Integer sw = resultados.get(0);

        if (sw == 1) {
            validarPDF(archivo);
        }

        jdbc.execute("LOCK TABLE textos IN EXCLUSIVE MODE");

        Integer codt = jdbc.queryForObject(
                "SELECT COALESCE(MAX(codt), 0) + 1 FROM textos",
                Integer.class
        );

        String sql = """
                INSERT INTO textos
                (codt, titulo, resumen, isbn, edicion, fechapub, coda, code, estado)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
                """;

        jdbc.update(sql,
                codt,
                texto.getTitulo(),
                texto.getResumen(),
                texto.getIsbn(),
                texto.getEdicion(),
                texto.getFechapub(),
                texto.getCoda(),
                texto.getCode()
        );

        
        if (texto.getAutores() != null) {
            for (Integer coda : texto.getAutores()) {
                jdbc.update(
                        "INSERT INTO escriben (coda, codt) VALUES (?, ?)",
                        coda,
                        codt
                );
            }
        }

        String nombreDocumento = null;

        if (sw == 1) {
            nombreDocumento = guardarPDF(
                    codt,
                    texto.getTitulo(),
                    archivo
            );
        }

        
        jdbc.update(
                "INSERT INTO tipotex (codt, codtipo, docum) VALUES (?, ?, ?)",
                codt,
                texto.getCodtipo(),
                nombreDocumento
        );

        return codt;
    }

    
    public List<Map<String, Object>> listarTextos(
            String filtro,
            String modo,
            Integer editorial,
            Integer area,
            Integer tipo) {

        StringBuilder sql = new StringBuilder("""
                SELECT
                    t.codt,
                    t.titulo,
                    t.resumen,
                    t.isbn,
                    t.edicion,
                    t.fechapub,
                    t.coda,
                    a.nombre AS area,
                    t.code,
                    e.nombre AS editorial,
                    (
                        SELECT STRING_AGG(tp.nombre, ', ')
                        FROM tipotex tt
                        INNER JOIN tipos tp ON tp.codtipo = tt.codtipo
                        WHERE tt.codt = t.codt
                    ) AS tipos,
                    (
                        SELECT STRING_AGG(
                            CONCAT_WS(' ', au.nombre, au.ap, au.am),
                            ', '
                        )
                        FROM escriben es
                        INNER JOIN autores au ON au.coda = es.coda
                        WHERE es.codt = t.codt
                    ) AS autores,
                    t.estado
                FROM textos t
                LEFT JOIN areas a ON a.coda = t.coda
                LEFT JOIN editoriales e ON e.code = t.code
                WHERE 1 = 1
                """);

        List<Object> parametros = new ArrayList<>();

        
        if (filtro != null && !filtro.isBlank()) {

            sql.append("""
                    AND (
                        LOWER(t.titulo) LIKE ?
                        OR EXISTS (
                            SELECT 1
                            FROM escriben es2
                            INNER JOIN autores au2 ON au2.coda = es2.coda
                            WHERE es2.codt = t.codt
                            AND LOWER(
                                CONCAT_WS(' ', au2.nombre, au2.ap, au2.am)
                            ) LIKE ?
                        )
                    )
                    """);

            String busqueda = "%" + filtro.trim().toLowerCase() + "%";

            parametros.add(busqueda);
            parametros.add(busqueda);
        }

        
        if (editorial != null) {
            sql.append(" AND t.code = ?");
            parametros.add(editorial);
        }

        
        if (area != null) {
            sql.append(" AND t.coda = ?");
            parametros.add(area);
        }

        
        if (tipo != null) {
            sql.append("""
                    AND EXISTS (
                        SELECT 1
                        FROM tipotex tt2
                        WHERE tt2.codt = t.codt
                        AND tt2.codtipo = ?
                    )
                    """);

            parametros.add(tipo);
        }

        
        if ("activos".equals(modo)) {
            sql.append(" AND t.estado = 1");
        } else if ("inactivos".equals(modo)) {
            sql.append(" AND t.estado = 0");
        }

        sql.append(" ORDER BY t.codt");

        return jdbc.queryForList(
                sql.toString(),
                parametros.toArray()
        );
    }

    
    public List<Map<String, Object>> listarTipos() {

        String sql = """
                SELECT codtipo, nombre, sw
                FROM tipos
                WHERE estado = 1
                ORDER BY codtipo
                """;

        return jdbc.queryForList(sql);
    }

    
    public Map<String, Object> buscarTexto(Integer codt) {

        String sql = """
                SELECT
                    t.codt,
                    t.titulo,
                    t.resumen,
                    t.isbn,
                    t.edicion,
                    t.fechapub,
                    t.coda,
                    t.code,
                    t.estado,
                    tt.codtipo,
                    tp.nombre AS tipo,
                    tp.sw,
                    tt.docum
                FROM textos t
                LEFT JOIN tipotex tt ON tt.codt = t.codt
                LEFT JOIN tipos tp ON tp.codtipo = tt.codtipo
                WHERE t.codt = ?
                """;

        List<Map<String, Object>> resultado =
                jdbc.queryForList(sql, codt);

        if (resultado.isEmpty()) {
            throw new RuntimeException("El texto no existe");
        }

        return resultado.get(0);
    }

    
    public void cambiarEstado(Integer codt, Integer estado) {

        if (estado != 0 && estado != 1) {
            throw new RuntimeException("Estado no válido");
        }

        int filas = jdbc.update(
                "UPDATE textos SET estado = ? WHERE codt = ?",
                estado,
                codt
        );

        if (filas == 0) {
            throw new RuntimeException("El texto no existe");
        }
    }

    
    @Transactional
    public void editarTexto(Integer codt, TextoRequest texto, MultipartFile archivo) {

        if (texto.getTitulo() == null || texto.getTitulo().isBlank()) {
            throw new RuntimeException("El título es obligatorio");
        }

        if (texto.getCodtipo() == null) {
            throw new RuntimeException("Debe seleccionar un tipo");
        }

        List<Integer> resultados = jdbc.queryForList(
                "SELECT sw FROM tipos WHERE codtipo = ? AND estado = 1",
                Integer.class,
                texto.getCodtipo()
        );

        if (resultados.isEmpty()) {
            throw new RuntimeException("El tipo no existe o está inactivo");
        }

        Integer sw = resultados.get(0);

        List<Map<String, Object>> anterior = jdbc.queryForList(
                "SELECT docum FROM tipotex WHERE codt = ?",
                codt
        );

        if (anterior.isEmpty()) {
            throw new RuntimeException("No se encontró el tipo del texto");
        }

        String documentoAnterior =
                (String) anterior.get(0).get("docum");

        String nombreDocumento = null;

        if (sw == 1) {

            if (archivo != null && !archivo.isEmpty()) {
                validarPDF(archivo);

                nombreDocumento = guardarPDF(
                        codt,
                        texto.getTitulo(),
                        archivo
                );

            } else {
                nombreDocumento = documentoAnterior;

                if (nombreDocumento == null || nombreDocumento.isBlank()) {
                    throw new RuntimeException("Debe seleccionar un documento PDF");
                }
            }
        }

        int filas = jdbc.update("""
                UPDATE textos
                SET titulo = ?, resumen = ?, isbn = ?, edicion = ?,
                    fechapub = ?, coda = ?, code = ?
                WHERE codt = ?
                """,
                texto.getTitulo(),
                texto.getResumen(),
                texto.getIsbn(),
                texto.getEdicion(),
                texto.getFechapub(),
                texto.getCoda(),
                texto.getCode(),
                codt
        );

        if (filas == 0) {
            throw new RuntimeException("El texto no existe");
        }

        
        jdbc.update(
                "DELETE FROM tipotex WHERE codt = ?",
                codt
        );

        jdbc.update(
                "INSERT INTO tipotex (codt, codtipo, docum) VALUES (?, ?, ?)",
                codt,
                texto.getCodtipo(),
                nombreDocumento
        );

        
        jdbc.update(
                "DELETE FROM escriben WHERE codt = ?",
                codt
        );

        if (texto.getAutores() != null) {
            for (Integer coda : texto.getAutores()) {
                jdbc.update(
                        "INSERT INTO escriben (coda, codt) VALUES (?, ?)",
                        coda,
                        codt
                );
            }
        }
    }

    
    private void validarPDF(MultipartFile archivo) {

        if (archivo == null || archivo.isEmpty()) {
            throw new RuntimeException("Debe seleccionar un documento PDF");
        }

        String nombre = archivo.getOriginalFilename();

        if (nombre == null || !nombre.toLowerCase().endsWith(".pdf")) {
            throw new RuntimeException("Solamente se permiten archivos PDF");
        }

        if (archivo.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException("El PDF no debe superar los 5 MB");
        }
    }

    
    private String guardarPDF(Integer codt, String titulo, MultipartFile archivo) {

        String nombreSeguro = Normalizer.normalize(
                titulo,
                Normalizer.Form.NFD
        ).replaceAll("\\p{M}", "")
         .replaceAll("[^a-zA-Z0-9_-]", "_");

        String nombreDocumento = codt + "_" + nombreSeguro + ".pdf";

        Path carpeta = Paths.get(directorioDocumentos)
                .toAbsolutePath()
                .normalize();

        Path destino = carpeta.resolve(nombreDocumento).normalize();

        if (!destino.startsWith(carpeta)) {
            throw new RuntimeException("Nombre de archivo no válido");
        }

        try {
            Files.createDirectories(carpeta);

            Files.copy(
                    archivo.getInputStream(),
                    destino,
                    StandardCopyOption.REPLACE_EXISTING
            );

        } catch (IOException e) {
            throw new RuntimeException("Error al guardar el documento PDF", e);
        }

        return nombreDocumento;
    }
}
