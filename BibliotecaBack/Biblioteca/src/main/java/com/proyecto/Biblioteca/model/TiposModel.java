package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tipos")
public class TiposModel {

    @Id
    Integer codtipo;

    String nombre;
    int estado;
    int sw;

    public TiposModel() {
    }

    public Integer getCodtipo() { return codtipo; }
    public void setCodtipo(Integer codtipo) { this.codtipo = codtipo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
    public int getSw() { return sw; }
    public void setSw(int sw) { this.sw = sw; }
}