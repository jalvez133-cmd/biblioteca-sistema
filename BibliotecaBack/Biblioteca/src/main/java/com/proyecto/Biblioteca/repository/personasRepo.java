package com.proyecto.Biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.Biblioteca.model.PersonasModel;

public interface personasRepo extends JpaRepository <PersonasModel,Integer> {

}
