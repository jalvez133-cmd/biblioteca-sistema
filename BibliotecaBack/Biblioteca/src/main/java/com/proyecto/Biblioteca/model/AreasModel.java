package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "areas")
public class AreasModel {

    @Id
    Integer coda;

    String nombre;
    int estado;
    String observacion;

    public String getObservacion() {
		return observacion;
	}

	public void setObservacion(String observacion) {
		this.observacion = observacion;
	}

	public AreasModel() {
    }

    public Integer getCoda() { return coda; }
    public void setCoda(Integer coda) { this.coda = coda; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
}