package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "procesos")
public class ProcesosModel {

    @Id
    int codp;

    String nombre;

    String enlace;

    int estado;

    public ProcesosModel() {
    }

    public int getCodp() { return codp; }
    public void setCodp(int codp) { this.codp = codp; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getEnlace() { return enlace; }
    public void setEnlace(String enlace) { this.enlace = enlace; }

    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
}