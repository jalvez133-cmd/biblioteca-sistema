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
@Table(name = "mdevol")
public class MdevolModel {

    @Id
    Integer codd;

    LocalDate fecha;
    int estado;
    String login;
    Integer codp;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "ddevol",
        joinColumns = @JoinColumn(name = "codd"),
        inverseJoinColumns = @JoinColumn(name = "codinv")
    )
    @OrderBy("codinv")
    Set<EjemplaresModel> ejemplares;

    public MdevolModel() {
    }

    public Integer getCodd() {
        return codd;
    }

    public void setCodd(Integer codd) {
        this.codd = codd;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public void setFecha(LocalDate fecha) {
        this.fecha = fecha;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public Integer getCodp() {
        return codp;
    }

    public void setCodp(Integer codp) {
        this.codp = codp;
    }

    public Set<EjemplaresModel> getEjemplares() {
        return ejemplares;
    }

    public void setEjemplares(Set<EjemplaresModel> ejemplares) {
        this.ejemplares = ejemplares;
    }
}