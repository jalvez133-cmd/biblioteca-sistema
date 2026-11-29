package com.proyecto.Biblioteca.model;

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
@Table(name = "menus")
public class MenusModel {

    @Id
    int codm;

    String nombre;

    int estado;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "mepro",
        joinColumns = @JoinColumn(name = "codm"),
        inverseJoinColumns = @JoinColumn(name = "codp")
    )
    @OrderBy("codp")
    Set<ProcesosModel> procesos;

    public MenusModel() {
    }

    public int getCodm() { return codm; }
    public void setCodm(int codm) { this.codm = codm; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public int getEstado() { return estado; }
    public void setEstado(int estado) { this.estado = estado; }

    public Set<ProcesosModel> getProcesos() { return procesos; }
    public void setProcesos(Set<ProcesosModel> procesos) { this.procesos = procesos; }
}