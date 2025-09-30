package com.turihub.backend.configurations;

import com.turihub.backend.dtos.users.guia.GuiaDTO;
import com.turihub.backend.models.classifiers.Localizacion;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.classifiers.Ciudad;
import com.turihub.backend.dtos.classifiers.ciudad.CiudadDTO;
import org.modelmapper.ModelMapper;
import org.modelmapper.PropertyMap;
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

        mapper.addMappings(new PropertyMap<Ciudad, CiudadDTO>() {
            @Override
            protected void configure() {
                map().setPaisId(source.getPaisId());
            }
        });

        mapper.addMappings(new PropertyMap<Localizacion, Localizacion>() {
            @Override
            protected void configure() {
                map().setCiudadId(source.getCiudadId());
            }
        });

        return mapper;
    }
}
