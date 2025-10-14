package com.turihub.backend.controllers.classifiers;

import com.fasterxml.jackson.annotation.JsonView;
import com.turihub.backend.configurations.ViewsConfiguration;
import com.turihub.backend.dtos.classifiers.ciudad.CiudadCreateUpdateDTO;
import com.turihub.backend.dtos.classifiers.ciudad.CiudadDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.Ciudad;
import com.turihub.backend.services.classifiers.CiudadService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ciudades")
@Tag(description = "CRUD de ciudades", name = "Ciudades")
public class CiudadController {
    @Autowired
    private CiudadService ciudadService;
    @Autowired
    private ModelMapper modelMapper;

    @GetMapping("/search")
    public PagedResponse<CiudadDTO> searchCiudades(
            @RequestParam(value = "search", defaultValue = "") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<CiudadDTO> result = new PagedResponse<>();
        try {
            int totalItems = ciudadService.countCiudadesBySearch(searchTerm);
            List<Ciudad> ciudades = ciudadService.searchCiudades(searchTerm, page, pageSize);
            List<CiudadDTO> ciudadDTOs = ciudades.stream()
                .map(ciudad -> modelMapper.map(ciudad, CiudadDTO.class))
                .collect(Collectors.toList());
            result.setContent(ciudadDTOs);
            result.setPageNumber(page);
            result.setPageSize(pageSize);
            result.setTotalElements(totalItems);
            result.setTotalPages((int) Math.ceil((double) totalItems / pageSize));
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/{id}")
    public StandardResult<CiudadDTO> getCiudadById(@PathVariable Long id) {
        StandardResult<CiudadDTO> result = new StandardResult<>();
        try {
            Ciudad ciudad = ciudadService.findById(id).orElse(null);
            if (ciudad == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró la ciudad");
                return result;
            }
            CiudadDTO ciudadDTO = modelMapper.map(ciudad, CiudadDTO.class);
            result.setData(ciudadDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PostMapping
    public StandardResult<CiudadDTO> create(@RequestBody CiudadCreateUpdateDTO ciudadCreateDTO) {
        StandardResult<CiudadDTO> result = new StandardResult<>();
        try {
            Ciudad saved = ciudadService.createCiudad(ciudadCreateDTO);
            CiudadDTO dto = modelMapper.map(saved, CiudadDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PutMapping("/{id}")
    public StandardResult<CiudadDTO> update(@PathVariable Long id, @RequestBody CiudadCreateUpdateDTO ciudadDTO) {
        StandardResult<CiudadDTO> result = new StandardResult<>();
        try {
            Ciudad ciudadSaved = ciudadService.updateCiudad(id, ciudadDTO);

            CiudadDTO dto = modelMapper.map(ciudadSaved, CiudadDTO.class);

            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @DeleteMapping("/{id}")
    public StandardResult<Void> delete(@PathVariable Long id) {
        StandardResult<Void> result = new StandardResult<>();
        try {
            ciudadService.deleteById(id);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
}
