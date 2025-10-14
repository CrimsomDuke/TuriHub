package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.estadoPaquete.EstadoPaqueteDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.EstadoPaquete;
import com.turihub.backend.services.classifiers.EstadoPaqueteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estados-paquete")
@Tag(name = "Estados de Paquete", description = "CRUD de Estados de Paquete")
public class EstadoPaqueteController {

    private final EstadoPaqueteService estadoPaqueteService;
    private final ModelMapper modelMapper;

    @Autowired
    public EstadoPaqueteController(EstadoPaqueteService estadoPaqueteService, ModelMapper modelMapper) {
        this.estadoPaqueteService = estadoPaqueteService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/{nombre}")
    public StandardResult<EstadoPaqueteDTO> getEstadoPaqueteByNombre(@PathVariable String nombre) {
        StandardResult<EstadoPaqueteDTO> result = new StandardResult<>();
        try{
            EstadoPaquete estadoPaquete = estadoPaqueteService.getEstadoPaqueteByNombre(nombre);
            if(estadoPaquete == null){
                result.setSuccess(false);
                result.setErrorMessage("Estado de Paquete no encontrado");
                return result;
            }
            EstadoPaqueteDTO estadoPaqueteDTO = this.modelMapper.map(estadoPaquete, EstadoPaqueteDTO.class);
            result.setData(estadoPaqueteDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener el Estado de Paquete");
        }
        return result;
    }

    @GetMapping("/all")
    public PagedResponse<EstadoPaqueteDTO> getAllEstadosPaquete() {
        PagedResponse<EstadoPaqueteDTO> result = new PagedResponse<>();
        try{
            List<EstadoPaquete> estadosPaquete = estadoPaqueteService.getAllEstadosPaquete();
            List<EstadoPaqueteDTO> theListDTO = estadosPaquete.stream().map(estadoPaquete -> {
                return modelMapper.map(estadoPaquete, EstadoPaqueteDTO.class);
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
            result.setErrorMessage("Error al obtener los Estados de Paquete");
        }
        return result;
    }

    @PostMapping("/")
    public StandardResult<EstadoPaqueteDTO> createEstadoPaquete(@RequestBody EstadoPaqueteDTO estadoPaqueteDTO) {
        StandardResult<EstadoPaqueteDTO> result = new StandardResult<>();
        try{
            EstadoPaquete savedEstadoPaquete = this.estadoPaqueteService.saveEstadoPaquete(estadoPaqueteDTO);
            EstadoPaqueteDTO savedDTO = this.modelMapper.map(savedEstadoPaquete, EstadoPaqueteDTO.class);
            result.setData(savedDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage("Error al crear el Estado de Paquete");
        }
        return result;
    }

    @DeleteMapping("/")
    public StandardResult<Void> deleteEstadoPaquete(@RequestParam("nombre") String nombre) {
        StandardResult<Void> result = new StandardResult<>();
        try{
            this.estadoPaqueteService.deleteEstadoPaquete(nombre);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage("Error al eliminar el Estado de Paquete");
        }
        return result;
    }
}

