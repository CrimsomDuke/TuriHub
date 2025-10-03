package com.turihub.backend.repositories.users;

import com.turihub.backend.models.users.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Long> {

    User findById(int id);
    User findByUsername(String username);
    User findByEmail(String email);
    User findByUsernameOrEmail(String username, String email);

    @Query("SELECT u FROM User u WHERE u.username = ?1 AND u.passwordHash = ?2")
    User login(String username, String passwordHash);
}
