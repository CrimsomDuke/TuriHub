package com.turihub.backend.repositories.users;

import com.turihub.backend.models.users.Guia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface GuiaRepository extends JpaRepository<Guia, Long> {

    @Query("""
        SELECT g FROM Guia g
        LEFT JOIN g.user u
        WHERE u.username = :username
   """)
    Guia findByusername(String username);

    Guia findByUserId(Long userId);

}
