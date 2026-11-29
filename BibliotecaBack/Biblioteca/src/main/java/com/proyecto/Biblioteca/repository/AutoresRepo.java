package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.AutoresModel;

public interface AutoresRepo extends JpaRepository<AutoresModel, Integer> {

    List<AutoresModel> findByEstado(int estado);
}