package com.turihub.backend;

import me.paulschwarz.springdotenv.spring.DotenvApplicationInitializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;

import java.lang.reflect.Field;
import java.util.Map;

import static org.springframework.util.ReflectionUtils.handleReflectionException;

@SpringBootApplication
@EntityScan("com.turihub.backend.models")
public class TurihubBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(TurihubBackendApplication.class, args);
	}

}
