package com.turihub.backend.configurations;

import com.cloudinary.Cloudinary;
import com.turihub.backend.interfaces.services.IStorageService;
import com.turihub.backend.services.media.providers.CloudinaryStorageService;
import com.turihub.backend.services.media.providers.LocalStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StorageConfiguration {

    @Value("${api.storage.provider}")
    private String storageProvider;


    @Bean
    public LocalStorageService localStorageService() {
        return new LocalStorageService();
    }

    @Bean
    public CloudinaryStorageService cloudinaryStorageService(Cloudinary cloudinary) {
        return new CloudinaryStorageService(cloudinary);
    }

    @Bean
    public IStorageService storageService(CloudinaryStorageService cloudinaryStorageService,
                                          LocalStorageService localStorageService) {
        if(storageProvider.equalsIgnoreCase("cloudinary")){
            return cloudinaryStorageService;
        } else {
            return localStorageService;
        }
    }

}
