package com.turihub.backend;

import me.paulschwarz.springdotenv.spring.DotenvApplicationInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;

import java.lang.reflect.Field;
import java.util.Map;

import static org.springframework.util.ReflectionUtils.handleReflectionException;

@SpringBootApplication
@EntityScan("com.turihub.backend.models")
public class TurihubBackendApplication {

	private static final Logger logger = LoggerFactory.getLogger(TurihubBackendApplication.class);

	@Value("${spring.datasource.url:not-set}")
	private String dbUrl;

	public static void main(String[] args) {
		SpringApplication.run(TurihubBackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner debugDatabase() {
		return args -> {
			logger.info("=== DATABASE CONFIGURATION ===");
			logger.info("Database URL: {}", dbUrl);
			logger.info("=== If you see 'not-set', environment variables aren't loading ===");
		};
	}

}
