package com.turihub.backend.repositories.gamificacion;

import com.turihub.backend.models.gamificacion.UsuarioLogro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UsuarioLogroRepository extends JpaRepository<UsuarioLogro, Long> {

    boolean existsByUserIdAndLogroId(Long userId, Long logroId);

    List<UsuarioLogro> findByUserIdOrderByFechaDesbloqueoDesc(Long userId);
}
