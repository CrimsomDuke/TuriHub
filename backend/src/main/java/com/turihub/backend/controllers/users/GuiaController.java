package com.turihub.backend.controllers.users;

import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.users.guia.GuiaCreateDTO;
import com.turihub.backend.dtos.users.guia.GuiaDTO;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.services.users.GuiaService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GuiaController {

    private final GuiaService guiaService;
    private final ModelMapper modelMapper;

    @Autowired
    public GuiaController(GuiaService guiaService, ModelMapper modelMapper) {
        this.guiaService = guiaService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/guia/:userId")
    public StandardResult<GuiaDTO> getGuiaByUserId(Long userId){
        StandardResult<GuiaDTO> result = new StandardResult<>();
        try{
            Guia guia = guiaService.getGuiaByUserId(userId);

            if(guia == null){
                result.setSuccess(true);
                result.setErrorMessage("El usuario no es un guía");
                return result;
            }

            GuiaDTO guiaDTO = modelMapper.map(guia, GuiaDTO.class);

            result.setSuccess(true);
            result.setData(guiaDTO);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @PostMapping("/guia")
    public StandardResult<GuiaDTO> createGuia(@RequestBody GuiaCreateDTO guiaCreateDTO){
        StandardResult<GuiaDTO> result = new StandardResult<>();
        try{

            Guia savedGuia = guiaService.createGuia(guiaCreateDTO);

            if(savedGuia == null){
                result.setSuccess(false);
                result.setErrorMessage("No se pudo crear el guía");
                return result;
            }

            GuiaDTO guiaDTO = modelMapper.map(savedGuia, GuiaDTO.class);
            result.setSuccess(true);
            result.setData(guiaDTO);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

}
