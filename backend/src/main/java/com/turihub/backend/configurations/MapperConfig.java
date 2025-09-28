package com.turihub.backend.configurations;

import com.turihub.backend.dtos.users.guia.GuiaDTO;
import com.turihub.backend.models.users.Guia;
import org.modelmapper.ModelMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MapperConfig {
    @Bean
    public ModelMapper modelMapper(){
        ModelMapper mapper = new ModelMapper();

        // Deshabilita el mapeo automático
        mapper.getConfiguration().setAmbiguityIgnored(true);

        //Custom mappings
        mapper.typeMap(Guia.class, GuiaDTO.class)
                .addMappings(m -> m.map(src -> src.getUser().getId(), GuiaDTO::setUserId));

        return mapper;
    }
}
