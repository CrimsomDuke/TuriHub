package com.turihub.backend.repositories.users;

import com.turihub.backend.models.users.Administrator;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministratorRepository extends JpaRepository<Administrator, Long> {
}
