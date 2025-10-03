package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.Moneda;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MonedaRepository extends JpaRepository<Moneda, String> {

    Moneda findByCodigo(String codigo);
}
