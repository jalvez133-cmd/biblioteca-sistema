package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "editoriales")
public class EditorialesModel {

    @Id
    Integer code;

    String nombre;
    int estado;

    public EditorialesModel() {
    }

    public Integer getCode() { return code; }
    public void setCode(Integer code) { this.code = code; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
}