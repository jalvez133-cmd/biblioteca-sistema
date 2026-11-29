package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.AreasModel;

public interface AreasRepo extends JpaRepository<AreasModel, Integer> {

    List<AreasModel> findByEstado(int estado);
    List<AreasModel> findByNombreContainingIgnoreCase(String nombre);

    List<AreasModel> findByEstadoAndNombreContainingIgnoreCase(int estado, String nombre);
}