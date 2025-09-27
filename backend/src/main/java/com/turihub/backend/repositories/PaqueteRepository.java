package com.turihub.backend.repositories;

import com.turihub.backend.models.paquetes.Paquete;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PaqueteRepository extends JpaRepository<Paquete, Long> {

    @Query("""
        SELECT p FROM Paquete p
        WHERE p.descripcion LIKE %:search%
        OR p.referencia LIKE %:search%
        LIMIT :pageSize OFFSET :currentPage * :pageSize
        OFFSET :currentPage * :pageSize
    """)
    List<Paquete> findBySearch(String search, int currentPage, int pageSize);

    @Query("""
        SELECT COUNT(p) FROM Paquete p
        WHERE p.descripcion LIKE %:search%
        OR p.referencia LIKE %:search%
    """)
    long countBySearch(String search);

}
