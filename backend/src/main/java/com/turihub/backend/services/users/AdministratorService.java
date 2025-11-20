package com.turihub.backend.services.users;

import com.turihub.backend.models.users.Administrator;
import com.turihub.backend.repositories.users.AdministratorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AdministratorService {

    private final AdministratorRepository administratorRepository;
    private final UserService userService;

    @Autowired
    public AdministratorService(AdministratorRepository administratorRepository, UserService userService) {
        this.administratorRepository = administratorRepository;
        this.userService = userService;
    }

    public boolean isUserAdministrator(Long userId) {
        return administratorRepository.existsById(userId);
    }

    public Administrator createAdministrator(Long userId) throws Exception {
        if (userService.getUserById(userId) == null) {
            throw new Exception("User not found");
        }
        if (isUserAdministrator(userId)) {
            throw new Exception("User is already an administrator");
        }
        Administrator admin = new Administrator();
        admin.setUser(userService.getUserById(userId));
        return administratorRepository.save(admin);
    }

}
