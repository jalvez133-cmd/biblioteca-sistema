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
@Table(name = "usuarios")
public class UsuariosModel {

    @Id
    String login;

    String passwd;
    Integer codper;
    int estado;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "rolusu",
        joinColumns = @JoinColumn(name = "login"),
        inverseJoinColumns = @JoinColumn(name = "codr")
    )
    @OrderBy("codr")
    Set<RolesModel> roles;

    public Integer getCodper() {
        return codper;
    }

    public void setCodper(Integer codper) {
        this.codper = codper;
    }

    public UsuariosModel() {
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public String getPasswd() {
        return passwd;
    }

    public void setPasswd(String passwd) {
        this.passwd = passwd;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public Set<RolesModel> getRoles() {
        return roles;
    }

    public void setRoles(Set<RolesModel> roles) {
        this.roles = roles;
    }
}