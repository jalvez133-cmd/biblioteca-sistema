
package com.proyecto.Biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinTable;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderBy;

import java.util.Set;

@Entity
@Table(name = "roles")
public class RolesModel {

    @Id
    int codr;

    String nombre;

    int estado;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "rolme",
        joinColumns = @JoinColumn(name = "codr"),
        inverseJoinColumns = @JoinColumn(name = "codm")
    )
    @OrderBy("codm")
    Set<MenusModel> menus;

    public RolesModel() {
    }

    public int getCodr() {
        return codr;
    }

    public void setCodr(int codr) {
        this.codr = codr;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public Set<MenusModel> getMenus() {
        return menus;
    }

    public void setMenus(Set<MenusModel> menus) {
        this.menus = menus;
    }
}
