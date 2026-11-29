package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "datos")
public class DatosModel {

    @Id
    int codper;
    String ci;

    public DatosModel() {}

    public int getCodper() { return codper; }
    public void setCodper(int codper) { this.codper = codper; }
    public String getCi() { return ci; }
    public void setCi(String ci) { this.ci = ci; }
}