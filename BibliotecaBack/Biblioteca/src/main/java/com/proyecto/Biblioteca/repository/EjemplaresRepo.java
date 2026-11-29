
package com.proyecto.Biblioteca.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.Biblioteca.model.EjemplaresModel;

public interface EjemplaresRepo extends JpaRepository<EjemplaresModel, Integer> {

    List<EjemplaresModel> findByEstado(int estado);

    List<EjemplaresModel> findByCodt(Integer codt);

    @Modifying
    @Transactional
    @Query(value = """
            UPDATE ejemplares
            SET codinv = :nuevoCodinv,
                disponible = :disponible,
                estado = :estado,
                codt = :codt,
                per_resp = :perResp,
                per_anula = :perAnula
            WHERE codinv = :codinv
            """, nativeQuery = true)
    int actualizarEjemplar(
            @Param("codinv") Integer codinv,
            @Param("nuevoCodinv") Integer nuevoCodinv,
            @Param("disponible") int disponible,
            @Param("estado") int estado,
            @Param("codt") Integer codt,
            @Param("perResp") String perResp,
            @Param("perAnula") String perAnula
    );
}
