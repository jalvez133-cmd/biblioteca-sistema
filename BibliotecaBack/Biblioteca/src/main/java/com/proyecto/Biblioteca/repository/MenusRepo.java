
package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.proyecto.Biblioteca.model.MenusModel;

public interface MenusRepo extends JpaRepository<MenusModel, Integer> {

    List<MenusModel> findByNombreContainingIgnoreCase(String nombre);

    List<MenusModel> findByEstadoAndNombreContainingIgnoreCase(int estado, String nombre);

    @Query("""
        SELECT DISTINCT m
        FROM UsuariosModel u
        JOIN u.roles r
        JOIN r.menus m
        JOIN m.procesos p
        WHERE u.login = :login
          AND u.estado = 1
          AND r.estado = 1
          AND m.estado = 1
          AND p.estado = 1
        ORDER BY m.codm
    """)
    List<MenusModel> buscarMenusPorUsuario(@Param("login") String login);
}
