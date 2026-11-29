package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.TelefonosModel;

public interface TelefonosRepo extends JpaRepository<TelefonosModel, Integer> {

    List<TelefonosModel> findByCodper(int codper);

    void deleteByCodper(int codper);
}