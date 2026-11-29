package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.EditorialesModel;

public interface EditorialesRepo extends JpaRepository<EditorialesModel, Integer> {

    List<EditorialesModel> findByEstado(int estado);
    List<EditorialesModel> findByNombreContainingIgnoreCase(String nombre);

    List<EditorialesModel> findByEstadoAndNombreContainingIgnoreCase(int estado, String nombre);
}