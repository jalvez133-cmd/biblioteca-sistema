package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "telefonos")
public class TelefonosModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    int codtel;
    int codper;
    String numero;

    public TelefonosModel() {}

    public int getCodtel() { return codtel; }
    public void setCodtel(int codtel) { this.codtel = codtel; }
    public int getCodper() { return codper; }
    public void setCodper(int codper) { this.codper = codper; }
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }
}