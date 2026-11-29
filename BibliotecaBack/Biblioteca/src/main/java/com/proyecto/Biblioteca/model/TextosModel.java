package com.proyecto.Biblioteca.model;

import java.time.LocalDate;
import java.util.Set;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "textos")
public class TextosModel {

    @Id
    Integer codt;

    String titulo;
    String resumen;
    String isbn;
    Integer edicion;
    LocalDate fechapub;
    Integer coda;
    Integer code;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "escriben",
        joinColumns = @JoinColumn(name = "codt"),
        inverseJoinColumns = @JoinColumn(name = "coda")
    )
    @OrderBy("coda")
    Set<AutoresModel> autores;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "tipotex",
        joinColumns = @JoinColumn(name = "codt"),
        inverseJoinColumns = @JoinColumn(name = "codtipo")
    )
    @OrderBy("codtipo")
    Set<TiposModel> tipos;

    public TextosModel() {
    }

    public Integer getCodt() {
        return codt;
    }

    public void setCodt(Integer codt) {
        this.codt = codt;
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

    public Set<AutoresModel> getAutores() {
        return autores;
    }

    public void setAutores(Set<AutoresModel> autores) {
        this.autores = autores;
    }

    public Set<TiposModel> getTipos() {
        return tipos;
    }

    public void setTipos(Set<TiposModel> tipos) {
        this.tipos = tipos;
    }
}