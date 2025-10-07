package com.turihub.backend.controllers.users;

import com.turihub.backend.dtos.media.GuiaFotoCarnetDTO;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.users.guia.GuiaCreateDTO;
import com.turihub.backend.dtos.users.guia.GuiaDTO;
import com.turihub.backend.models.media.GuiaFotoCarnet;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.services.media.GuiaFotoCarnetService;
import com.turihub.backend.services.users.GuiaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/guias")
@Tag(name = "Guía", description = "Endpoints para gestionar guías turísticos")
public class GuiaController {

    private final GuiaFotoCarnetService guiaFotoCarnetService;
    private final GuiaService guiaService;
    private final ModelMapper modelMapper;

    @Autowired
    public GuiaController(GuiaService guiaService, ModelMapper modelMapper, GuiaFotoCarnetService guiaFotoCarnetService) {
        this.guiaService = guiaService;
        this.modelMapper = modelMapper;
        this.guiaFotoCarnetService = guiaFotoCarnetService;
    }

    @GetMapping("/:userId")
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

    @Operation(summary = "Crea un nuevo guía", description = "Crea un nuevo guía turístico en el sistema a partir de un usuario")
    @PostMapping(name="/", value = "", consumes = {"multipart/form-data"})
    public StandardResult<GuiaDTO> createGuia(@Valid @ModelAttribute GuiaCreateDTO guiaCreateDTO){
        StandardResult<GuiaDTO> result = new StandardResult<>();
        try{

            if(guiaCreateDTO.fotosCarnet == null || guiaCreateDTO.fotosCarnet.length < 2){
                result.setSuccess(false);
                result.setErrorMessage("Se requiere al menos una foto del carnet");
                return result;
            }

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

    @GetMapping("/foto-carnet/{guiaId}")
    public StandardResult<GuiaFotoCarnetDTO> getFotoCarnetByGuiaId(@PathVariable("guiaId") Long guiaId){
        StandardResult<GuiaFotoCarnetDTO> result = new StandardResult<>();
        try{
            GuiaFotoCarnet guiaFotoCarnet = guiaFotoCarnetService.getFotosByGuiaId(guiaId);
            GuiaFotoCarnetDTO guiaFotoCarnetDTO = GuiaFotoCarnetDTO.fromModel(guiaFotoCarnet);

            if(guiaFotoCarnet == null){
                result.setSuccess(false);
                result.setErrorMessage("No se encontró la foto del carnet");
                return result;
            }

            result.setData(guiaFotoCarnetDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

}
