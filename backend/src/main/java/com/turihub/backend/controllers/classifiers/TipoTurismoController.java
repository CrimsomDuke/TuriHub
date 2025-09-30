package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.tipoTurismo.TipoTurismoDTO;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.services.classifiers.TipoTurismoService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class TipoTurismoController {

    private final TipoTurismoService tipoTurismoService;
    private final ModelMapper modelMapper;

    @Autowired
    public TipoTurismoController(TipoTurismoService tipoTurismoService, ModelMapper modelMapper) {
        this.tipoTurismoService = tipoTurismoService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/{nombre}")
    public StandardResult<TipoTurismoDTO> getTipoTurismoByNombre(@PathVariable String nombre) {
        StandardResult<TipoTurismoDTO> result = new StandardResult<>();
        try{
            TipoTurismo tipoTurismo = tipoTurismoService.getTipoTurismoByNombre(nombre);
            if(tipoTurismo == null){
                result.setSuccess(false);
                result.setErrorMessage("Tipo de Turismo no encontrado");
            }

            TipoTurismoDTO tipoTurismoDTO = this.modelMapper.map(tipoTurismo, TipoTurismoDTO.class);
            result.setData(tipoTurismoDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener el Tipo de Turismo");
        }
        return result;
    }

    @GetMapping("/all")
    public List<TipoTurismoDTO> getAllTiposTurismo() {
        return tipoTurismoService.getAllTiposTurismo().stream()
                .map(tipo -> modelMapper.map(tipo, TipoTurismoDTO.class))
                .toList();
    }
}
