package com.proyecto.Biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.TextosModel;

public interface TextosRepo extends JpaRepository<TextosModel, Integer> {
}