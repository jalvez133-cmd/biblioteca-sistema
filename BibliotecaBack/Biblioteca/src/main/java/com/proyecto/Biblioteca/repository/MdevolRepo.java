package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.MdevolModel;

public interface MdevolRepo extends JpaRepository<MdevolModel, Integer> {

    List<MdevolModel> findByEstado(int estado);
}