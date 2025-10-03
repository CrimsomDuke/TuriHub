package com.turihub.backend.repositories.paquetes;

import com.turihub.backend.models.paquetes.Paquete;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PaqueteRepository extends JpaRepository<Paquete, Long> {

    @Query("""
        SELECT p FROM Paquete p
        WHERE p.descripcion LIKE :search
        OR p.referencia LIKE :search
    """)
    List<Paquete> findBySearch(@Param("search") String search, Pageable pageable);

    @Query("""
        SELECT COUNT(p) FROM Paquete p
        WHERE p.descripcion LIKE :search
        OR p.referencia LIKE :search
    """)
    long countBySearch(@Param("search") String search);

}
