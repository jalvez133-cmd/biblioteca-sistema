package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.TiposModel;

public interface TiposRepo extends JpaRepository<TiposModel, Integer> {

    List<TiposModel> findByEstado(int estado);
    List<TiposModel> findByNombreContainingIgnoreCase(String nombre);

    List<TiposModel> findByEstadoAndNombreContainingIgnoreCase(int estado, String nombre);
}