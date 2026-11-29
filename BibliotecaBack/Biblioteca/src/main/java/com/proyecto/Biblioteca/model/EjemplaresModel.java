package com.proyecto.Biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "ejemplares")
public class EjemplaresModel {

    @Id
    Integer codinv;

    int disponible;
    int estado;
    Integer codt;

    @Column(name = "per_resp")
    String perResp;

    @Column(name = "per_anula")
    String perAnula;

    public EjemplaresModel() {
    }

    public Integer getCodinv() { return codinv; }
    public void setCodinv(Integer codinv) { this.codinv = codinv; }
    public int getDisponible() { return disponible; }
    public void setDisponible(int disponible) { this.disponible = disponible; }
    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }
    public Integer getCodt() { return codt; }
    public void setCodt(Integer codt) { this.codt = codt; }
    public String getPerResp() { return perResp; }
    public void setPerResp(String perResp) { this.perResp = perResp; }
    public String getPerAnula() { return perAnula; }
    public void setPerAnula(String perAnula) { this.perAnula = perAnula; }
}	