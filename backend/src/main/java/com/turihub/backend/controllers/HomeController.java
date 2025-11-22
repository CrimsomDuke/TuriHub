package com.turihub.backend.controllers;

import com.turihub.backend.models.users.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.function.EntityResponse;
import org.springframework.web.servlet.function.ServerResponse;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class HomeController {

    @Value("${api.version}")
    private String API_VERSION;

    @Value("${api.current.url}")
    String url;

    @Value("${api.env}")
    private String apiEnv;

    @GetMapping("/")
    public ResponseEntity<?> home() {

        Map<String, String> response = Map.of(
                "message", "TuriHub API",
                "version", API_VERSION,
                "Docs", url + "/docs",
                "Environment", apiEnv
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/ping")
    public String test(){
        return "pong";
    }

}
