package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "autores")
public class AutoresModel {

    @Id
    Integer coda;

    String nombre;
    String ap;
    String am;
    String genero;
    int estado;

    public AutoresModel() {
    }

    public Integer getCoda() { return coda; }
    public void setCoda(Integer coda) { this.coda = coda; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getAp() { return ap; }
    public void setAp(String ap) { this.ap = ap; }
    public String getAm() { return am; }
    public void setAm(String am) { this.am = am; }
    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }
    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
}