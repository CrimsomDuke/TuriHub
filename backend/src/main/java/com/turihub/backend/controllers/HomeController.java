package com.turihub.backend.controllers;

import com.turihub.backend.models.users.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public User home() {
        return new User("Test", "Test", "Test", "Test", "test");
    }

    @GetMapping("/test")
    public String test(){
        return "tessstssss";
    }

}
