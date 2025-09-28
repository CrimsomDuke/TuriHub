package com.turihub.backend.repositories;

import com.turihub.backend.models.users.Guia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface GuiaRepository extends JpaRepository<Guia, Long> {

    @Query("""
            SELECT g FROM Guia g 
            LEFT JOIN users u on g.userId = u.id 
            WHERE u.username = :username 
   """)
    Guia findByusername(String username);

    Guia findByUserId(Long userId);

}
