package com.turihub.backend.controllers.users;

import com.turihub.backend.dtos.auth.LoginDTO;
import com.turihub.backend.dtos.auth.RegisterDTO;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.pojos.TokenAuth;
import com.turihub.backend.dtos.users.UserDTO;
import com.turihub.backend.models.users.User;
import com.turihub.backend.services.auth.JwtService;
import com.turihub.backend.services.users.AdministratorService;
import com.turihub.backend.services.users.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "User Controller", description = "Endpoints vinculados a usuarios")
public class UserController {

    private final ModelMapper modelMapper;
    private final UserService userService;
    private final JwtService jwtService;
    private final AdministratorService administratorService;

    @Autowired
    public UserController(ModelMapper modelMapper, UserService userService,
                          JwtService jwtService, AdministratorService administratorService) {
        this.modelMapper = modelMapper;
        this.userService = userService;
        this.jwtService = jwtService;
        this.administratorService = administratorService;
    }

    @Operation(summary = "Obtiene todos los usuarios", description = "Retorna una lista de usuarios")
    @GetMapping("/users")
    public List<UserDTO> getAllUsers() {
        return userService.getAllUsers().stream().limit(200).map(user -> modelMapper.map(user, UserDTO.class)).toList();
    }

    @Operation(summary = "Registra un usuario", description = "Retorna token JWT")
    @PostMapping(value = "/register", consumes = "application/json")
    public ResponseEntity<?> registerUser(@RequestBody RegisterDTO registerDTO) {
        try {
            User user = userService.register(registerDTO);
            String token = jwtService.generateToken(user);

            return ResponseEntity.ok(new TokenAuth(token));
        } catch (Exception ex) {
            ex.printStackTrace();

            Map<String, String> errorResponse = Map.of("error", ex.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @Operation(summary = "Inicia sesion un usuario", description = "Retorna token JWT")
    @PostMapping(value = "/login", consumes = "application/json")
    public ResponseEntity<?> loginUser(@RequestBody LoginDTO loginDTO) {
        try {
            User user = userService.login(loginDTO);
            String token = jwtService.generateToken(user);

            return ResponseEntity.ok(new TokenAuth(token));
        } catch (Exception ex) {
            ex.printStackTrace();
            Map<String, String> errorResponse = Map.of("error", ex.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @Operation(summary = "Obtiene la informacion del usuario actual", description = "Retorna la informacion del usuario autenticado")
    @GetMapping("/me")
    public ResponseEntity<StandardResult<UserDTO>> getCurrentUser(
            @RequestHeader("Authorization") String authorizationHeader) {
        try {
            String token = authorizationHeader.replace("Bearer ", "");
            String username = jwtService.extractUsername(token);
            User user = userService.getByUsername(username);
            UserDTO userDTO = modelMapper.map(user, UserDTO.class);

            boolean isAdmin = administratorService.isUserAdministrator(user.getId());
            userDTO.setAdministrator(isAdmin);

            StandardResult<UserDTO> result = new StandardResult<>(true, "Usuario obtenido exitosamente", userDTO);
            return ResponseEntity.ok(result);
        } catch (Exception ex) {
            ex.printStackTrace();
            StandardResult<UserDTO> result = new StandardResult<>(false,
                    "Error al obtener el usuario: " + ex.getMessage(), null);
            return ResponseEntity.badRequest().body(result);
        }
    }
}
