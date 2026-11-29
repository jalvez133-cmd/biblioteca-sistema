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
@Table(name = "mprestamo")
public class MprestamoModel {

    @Id
    Integer codp;

    LocalDate fecha;
    LocalDate fini;
    LocalDate ffin;
    int tipopres;
    int estado;
    String ci;
    String login;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "dprestamo",
        joinColumns = @JoinColumn(name = "codp"),
        inverseJoinColumns = @JoinColumn(name = "codinv")
    )
    @OrderBy("codinv")
    Set<EjemplaresModel> ejemplares;

    public MprestamoModel() {
    }

    public Integer getCodp() {
        return codp;
    }

    public void setCodp(Integer codp) {
        this.codp = codp;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public void setFecha(LocalDate fecha) {
        this.fecha = fecha;
    }

    public LocalDate getFini() {
        return fini;
    }

    public void setFini(LocalDate fini) {
        this.fini = fini;
    }

    public LocalDate getFfin() {
        return ffin;
    }

    public void setFfin(LocalDate ffin) {
        this.ffin = ffin;
    }

    public int getTipopres() {
        return tipopres;
    }

    public void setTipopres(int tipopres) {
        this.tipopres = tipopres;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public String getCi() {
        return ci;
    }

    public void setCi(String ci) {
        this.ci = ci;
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public Set<EjemplaresModel> getEjemplares() {
        return ejemplares;
    }

    public void setEjemplares(Set<EjemplaresModel> ejemplares) {
        this.ejemplares = ejemplares;
    }
}