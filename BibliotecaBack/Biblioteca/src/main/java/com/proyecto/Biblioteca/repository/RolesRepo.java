package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.proyecto.Biblioteca.model.RolesModel;

public interface RolesRepo extends JpaRepository<RolesModel, Integer> {

    @Query(value = "SELECT r.nombre FROM roles r " +
                   "JOIN rolusu ru ON ru.codr = r.codr " +
                   "WHERE ru.login = :login AND r.estado = 1",
           nativeQuery = true)
    List<String> findNombresByLogin(@Param("login") String login);

    RolesModel findByNombre(String nombre);

    
    List<RolesModel> findByNombreContainingIgnoreCase(String nombre);

    
    List<RolesModel> findByEstadoAndNombreContainingIgnoreCase(int estado, String nombre);
}