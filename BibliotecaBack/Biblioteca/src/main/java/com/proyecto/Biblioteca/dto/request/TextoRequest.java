
package com.proyecto.Biblioteca.dto.request;

import java.time.LocalDate;
import java.util.List;

public class TextoRequest {

    private String titulo;
    private String resumen;
    private String isbn;
    private Integer edicion;
    private LocalDate fechapub;
    private Integer coda;
    private Integer code;
    private Integer codtipo;
    private List<Integer> autores;

    public List<Integer> getAutores() {
        return autores;
    }

    public void setAutores(List<Integer> autores) {
        this.autores = autores;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getResumen() {
        return resumen;
    }

    public void setResumen(String resumen) {
        this.resumen = resumen;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public Integer getEdicion() {
        return edicion;
    }

    public void setEdicion(Integer edicion) {
        this.edicion = edicion;
    }

    public LocalDate getFechapub() {
        return fechapub;
    }

    public void setFechapub(LocalDate fechapub) {
        this.fechapub = fechapub;
    }

    public Integer getCoda() {
        return coda;
    }

    public void setCoda(Integer coda) {
        this.coda = coda;
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }

    public Integer getCodtipo() {
        return codtipo;
    }

    public void setCodtipo(Integer codtipo) {
        this.codtipo = codtipo;
    }
}
