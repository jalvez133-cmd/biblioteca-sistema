package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.MprestamoModel;

public interface MprestamoRepo extends JpaRepository<MprestamoModel, Integer> {

    List<MprestamoModel> findByEstado(int estado);
}