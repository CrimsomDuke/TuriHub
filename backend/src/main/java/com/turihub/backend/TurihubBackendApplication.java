package com.turihub.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;

@SpringBootApplication
@EntityScan("com.turihub.backend.models")
public class TurihubBackendApplication {

	public static void main(String[] args) {

		SpringApplication.run(TurihubBackendApplication.class, args);
	}

}
