package com.turihub.backend.configurations;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfiguration {

    @Value("${api.env}")
    private String apiEnv;

    @Value("${api.current.url}")
    private String apiCurrentUrl;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Bean
    public WebMvcConfigurer corsConfigurer() {

        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {

                String currentFrontendUrl = frontendUrl;
                System.out.println("Allowed Frontend URL for CORS: " + currentFrontendUrl);

                registry.addMapping("/**") // Apply to all paths
                        .allowedOrigins("http://localhost:5173", currentFrontendUrl) // Specify allowed origins
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Specify allowed HTTP methods
                        .allowedHeaders("*") // Allow all headers
                        .allowCredentials(true) // Allow sending of credentials (e.g., cookies, authorization headers)
                        .maxAge(3600); // Cache preflight requests for 1 hour
            }
        };
    };
}

