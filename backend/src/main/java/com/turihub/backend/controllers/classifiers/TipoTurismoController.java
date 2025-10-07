package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.tipoTurismo.TipoTurismoDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.services.classifiers.TipoTurismoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tipos-turismo")
@Tag(name = "Tipos de Turismo", description = "Endpoints para gestionar los tipos de turismo")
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
    public PagedResponse<TipoTurismoDTO> getAllTiposTurismo() {
        PagedResponse<TipoTurismoDTO> result = new PagedResponse<>();
        try{
            List<TipoTurismo> tiposTurismo = tipoTurismoService.getAllTiposTurismo();
            List<TipoTurismoDTO> theListDTO = tiposTurismo.stream().map(tipoTurismo -> {
                return modelMapper.map(tipoTurismo, TipoTurismoDTO.class);
            }).toList();

            result.setContent(theListDTO);
            result.setPageNumber(0);
            result.setPageSize(theListDTO.size());
            result.setTotalElements(theListDTO.size());
            result.setTotalPages(1);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener los Tipos de Turismo");
        }

        return result;
    }

    @PostMapping("/")
    public StandardResult<TipoTurismoDTO> createTipoTurismo(@RequestBody TipoTurismoDTO tipoTurismoDTO) {
        StandardResult<TipoTurismoDTO> result = new StandardResult<>();
        try{
            TipoTurismo savedTipoTurismo = this.tipoTurismoService.saveTipoTurismo(tipoTurismoDTO);
            TipoTurismoDTO savedDTO = this.modelMapper.map(savedTipoTurismo, TipoTurismoDTO.class);
            result.setData(savedDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage("Error al crear el Tipo de Turismo");
        }
        return result;
    }

    @DeleteMapping("/")
    public StandardResult<Void> DeleteTipoTurismo(@RequestParam("nombre") String nombre) {
        StandardResult<Void> result = new StandardResult<>();
        try{
            this.tipoTurismoService.deleteTipoTurismo(nombre);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage("Error al eliminar el Tipo de Turismo");
        }
        return result;
    }
}
