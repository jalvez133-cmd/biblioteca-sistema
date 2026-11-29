package com.proyecto.Biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.Biblioteca.model.DatosModel;

public interface DatosRepo extends JpaRepository<DatosModel, Integer> {

    boolean existsByCi(String ci);

    boolean existsByCiAndCodperNot(String ci, int codper);

}