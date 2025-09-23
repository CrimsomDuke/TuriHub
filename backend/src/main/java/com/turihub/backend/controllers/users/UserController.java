package com.turihub.backend.controllers.users;

import com.turihub.backend.dtos.auth.LoginDTO;
import com.turihub.backend.dtos.auth.RegisterDTO;
import com.turihub.backend.dtos.pojos.TokenAuth;
import com.turihub.backend.dtos.users.UserDTO;
import com.turihub.backend.models.users.User;
import com.turihub.backend.services.auth.JwtService;
import com.turihub.backend.services.users.UserService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@Tag(name = "Users", description = "Endpoints para el manejo de usuarios")
public class UserController {

    private final ModelMapper modelMapper;
    private final UserService userService;
    private final JwtService jwtService;

    @Autowired
    public UserController(ModelMapper modelMapper, UserService userService, JwtService jwtService) {
        this.modelMapper = modelMapper;
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @GetMapping("/users")
    public List<UserDTO> getAllUsers() {
        return userService.getAllUsers().stream().map(user -> {
            return modelMapper.map(user, UserDTO.class);
        }).toList();
    }

    //register with registerDTO in the body
    @PostMapping(value = "/users/register", consumes = "application/json")
    public ResponseEntity<?> registerUser(@RequestBody RegisterDTO registerDTO){
        try{
            User user = userService.register(registerDTO);
            String token = jwtService.generateToken(user);

            return ResponseEntity.ok(new TokenAuth(token));
        }catch (Exception ex){
            ex.printStackTrace();

            Map<String, String> errorResponse = Map.of("error", ex.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping(value = "/users/login", consumes = "application/json")
    public ResponseEntity<?> loginUser(@RequestBody LoginDTO loginDTO){
        try{
            User user = userService.login(loginDTO);
            String token = jwtService.generateToken(user);

            return ResponseEntity.ok(new TokenAuth(token));
        }catch (Exception ex){
            ex.printStackTrace();
            Map<String, String> errorResponse = Map.of("error", ex.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}
