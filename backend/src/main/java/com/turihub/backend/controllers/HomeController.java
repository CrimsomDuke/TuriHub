package com.turihub.backend.controllers;

import com.turihub.backend.models.users.User;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.function.EntityResponse;
import org.springframework.web.servlet.function.ServerResponse;

import java.util.Map;

@RestController
@Tag(name = "Entry", description = "TuriHub API")
public class HomeController {

    @Value("${api.version}")
    private String API_VERSION;

    @GetMapping("/")
    public ResponseEntity<?> home() {
        Map<String, String> response = Map.of(
                "message", "TuriHub API",
                "version", API_VERSION
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/test")
    public String test(){
        return "tessstssss";
    }

}
