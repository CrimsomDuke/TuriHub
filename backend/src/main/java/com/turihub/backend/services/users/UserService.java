package com.turihub.backend.services.users;


import com.turihub.backend.dtos.auth.LoginDTO;
import com.turihub.backend.dtos.auth.RegisterDTO;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.users.UserRepository;
import com.turihub.backend.services.auth.JwtService;
import com.turihub.backend.utils.security.SecurityUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final JwtService jwtService;


    @Autowired
    public UserService(UserRepository userRepository, ModelMapper modelMapper, JwtService jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public List<User> getAllUsers(){
        return userRepository.findAll();
    }

    public User getUserById(Long id){
        User user = userRepository.findById(id).orElse(null);
        if(user == null) return null;
        return user;
    }

    public User register(RegisterDTO registerDTO){
        User user = userRepository.findByUsernameOrEmail(registerDTO.getUsername(), registerDTO.getEmail());
        if(user != null) throw new RuntimeException("User already exists");

        String hashed = SecurityUtils.encryptPassword(registerDTO.getPassword());

        User newUser = new User(
                registerDTO.getUsername(),
                registerDTO.getFirstName(),
                registerDTO.getLastName(),
                registerDTO.getEmail(),
                registerDTO.getPhoneNumber(),
                hashed
        );

        User savedUser = userRepository.save(newUser);

        return savedUser;
    }

    public User login(LoginDTO loginDTO){
        User user = userRepository.findByUsername(loginDTO.getUsername());

        if(user == null || !SecurityUtils.matches(loginDTO.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid username or password");
        }

        return user;
    }

    public User getByUsername(String username){
        return userRepository.findByUsername(username);
    }

}
