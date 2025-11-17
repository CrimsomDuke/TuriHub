package com.turihub.backend.repositories.paquetes;

import com.turihub.backend.models.paquetes.Paquete;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface PaqueteRepository extends JpaRepository<Paquete, Long> {

    @Query("""
        SELECT p FROM Paquete p
        WHERE (p.descripcion LIKE :search
        OR p.referencia LIKE :search)
        AND (p.estadoNombre = COALESCE(:estado, p.estadoNombre))
    """)
    List<Paquete> findBySearch(@Param("search") String search, @Param("estado") String estado, Pageable pageable);

    @Query("""
        SELECT COUNT(p) FROM Paquete p
        WHERE (p.descripcion LIKE :search
        OR p.referencia LIKE :search)
        AND (p.estadoNombre = COALESCE(:estado, p.estadoNombre))
    """)
    long countBySearch(@Param("search") String search, @Param("estado") String estado);


    @Query("""
        SELECT p FROM Paquete p
        WHERE (LOWER(p.titulo) LIKE LOWER(CONCAT('%', COALESCE(:titulo, ''), '%')))
          AND (LOWER(p.descripcion) LIKE LOWER(CONCAT('%', COALESCE(:descripcion, ''), '%')))
          AND (LOWER(p.referencia) LIKE LOWER(CONCAT('%', COALESCE(:referencia, ''), '%')))
          AND (p.precio >= COALESCE(:precioMinimo, p.precio))
          AND (p.precio <= COALESCE(:precioMaximo, p.precio))
          AND (p.limitePersonas >= COALESCE(:limitePersonasMinimo, p.limitePersonas))
          AND (p.limitePersonas <= COALESCE(:limitePersonasMaximo, p.limitePersonas))
          AND (p.localizacionId = COALESCE(:localizacionId, p.localizacionId))
          AND (p.estadoNombre = COALESCE(:estado, p.estadoNombre))
    """)
    List<Paquete> advancedSearch(
        @Param("titulo") String titulo,
        @Param("descripcion") String descripcion,
        @Param("referencia") String referencia,
        @Param("precioMinimo") Float precioMinimo,
        @Param("precioMaximo") Float precioMaximo,
        @Param("limitePersonasMinimo") Integer limitePersonasMinimo,
        @Param("limitePersonasMaximo") Integer limitePersonasMaximo,
        @Param("localizacionId") Long localizacionId,
        @Param("estado") String estado,
        Pageable pageable
    );


    @Query("""
        SELECT count(p) FROM Paquete p
        WHERE (LOWER(p.titulo) LIKE LOWER(CONCAT('%', COALESCE(:titulo, ''), '%')))
          AND (LOWER(p.descripcion) LIKE LOWER(CONCAT('%', COALESCE(:descripcion, ''), '%')))
          AND (LOWER(p.referencia) LIKE LOWER(CONCAT('%', COALESCE(:referencia, ''), '%')))
          AND (p.precio >= COALESCE(:precioMinimo, p.precio))
          AND (p.precio <= COALESCE(:precioMaximo, p.precio))
          AND (p.limitePersonas >= COALESCE(:limitePersonasMinimo, p.limitePersonas))
          AND (p.limitePersonas <= COALESCE(:limitePersonasMaximo, p.limitePersonas))
          AND (p.localizacionId = COALESCE(:localizacionId, p.localizacionId))
          AND (p.estadoNombre = COALESCE(:estado, p.estadoNombre))
    """)
    long countAdvancedSearch(
        @Param("titulo") String titulo,
        @Param("descripcion") String descripcion,
        @Param("referencia") String referencia,
        @Param("precioMinimo") Float precioMinimo,
        @Param("precioMaximo") Float precioMaximo,
        @Param("limitePersonasMinimo") Integer limitePersonasMinimo,
        @Param("limitePersonasMaximo") Integer limitePersonasMaximo,
        @Param("localizacionId") Long localizacionId,
        @Param("estado") String estado
    );

    @Query("""
        SELECT p FROM Paquete p
        WHERE p.guiaId = :guiaId
    """)
    List<Paquete> findByGuiaId(Long guiaId, Pageable pageable);

    @Query("""
        SELECT COUNT(p) FROM Paquete p
        WHERE p.guiaId = :guiaId
    """)
    long countByGuiaId(Long guiaId);
}
