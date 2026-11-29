package com.proyecto.Biblioteca.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.UsuariosModel;

public interface UsuariosRepo extends JpaRepository<UsuariosModel, String> {

    Optional<UsuariosModel> findByLogin(String login);

    Optional<UsuariosModel> findFirstByCodper(Integer codper);
}