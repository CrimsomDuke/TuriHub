package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.moneda.MonedaDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.Moneda;
import com.turihub.backend.services.classifiers.MonedaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/monedas")
@Tag(name = "Monedas", description = "CRUD de Monedas")
public class MonedaController {

    private final MonedaService monedaService;
    private final ModelMapper modelMapper;

    @Autowired
    public MonedaController(MonedaService monedaService, ModelMapper modelMapper) {
        this.monedaService = monedaService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/{codigo}")
    public StandardResult<MonedaDTO> getMonedaByCodigo(@PathVariable String codigo) {
        StandardResult<MonedaDTO> result = new StandardResult<>();
        try{
            Moneda theMoneda = monedaService.getMonedaByCodigo(codigo);
            if(theMoneda == null){
                result.setSuccess(false);
                result.setErrorMessage("Moneda no encontrada");
            }

            MonedaDTO monedaDTO = this.modelMapper.map(theMoneda, MonedaDTO.class);
            result.setData(monedaDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            ex.printStackTrace();

            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @GetMapping("/all")
    public PagedResponse<MonedaDTO> getAllMonedas(){
        PagedResponse<MonedaDTO> result = new PagedResponse<>();
        try{
            List<Moneda> monedas = monedaService.getAllMonedas();
            List<MonedaDTO> theListDTO = monedas.stream().map(moneda -> {
                return modelMapper.map(moneda, MonedaDTO.class);
            }).toList();

            result.setContent(theListDTO);
            result.setSuccess(true);
            result.setPageNumber(0);
            result.setPageSize(theListDTO.size());
            result.setTotalElements(theListDTO.size());
        }catch (Exception ex){
            ex.printStackTrace();
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

}
