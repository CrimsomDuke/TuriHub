package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.localizacion.LocalizacionCreateUpdateDTO;
import com.turihub.backend.dtos.classifiers.localizacion.LocalizacionDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.Localizacion;
import com.turihub.backend.services.classifiers.LocalizacionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/localizaciones")
@Tag(name = "Localizaciones", description = "CRUD de Localizaciones")
public class LocalizacionController {
    @Autowired
    private LocalizacionService localizacionService;
    @Autowired
    private ModelMapper modelMapper;

    @GetMapping("/search")
    public PagedResponse<LocalizacionDTO> searchLocalizaciones(
            @RequestParam(value = "search", defaultValue = "") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<LocalizacionDTO> result = new PagedResponse<>();
        try {
            int totalItems = localizacionService.countLocalizacionesBySearch(searchTerm);
            List<Localizacion> localizaciones = localizacionService.searchLocalizaciones(searchTerm, page, pageSize);
            List<LocalizacionDTO> dtos = localizaciones.stream()
                .map(loc -> modelMapper.map(loc, LocalizacionDTO.class))
                .collect(Collectors.toList());
            result.setContent(dtos);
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
    public StandardResult<LocalizacionDTO> getLocalizacionById(@PathVariable Long id) {
        StandardResult<LocalizacionDTO> result = new StandardResult<>();
        try {
            Localizacion localizacion = localizacionService.findById(id).orElse(null);
            if (localizacion == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró la localización");
                return result;
            }
            LocalizacionDTO dto = modelMapper.map(localizacion, LocalizacionDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PostMapping
    public StandardResult<LocalizacionDTO> create(@RequestBody LocalizacionCreateUpdateDTO dto) {
        StandardResult<LocalizacionDTO> result = new StandardResult<>();
        try {
            Localizacion saved = localizacionService.createLocalizacion(dto);
            LocalizacionDTO localizacionDTO = modelMapper.map(saved, LocalizacionDTO.class);
            result.setData(localizacionDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PutMapping("/{id}")
    public StandardResult<LocalizacionDTO> update(@PathVariable Long id, @RequestBody LocalizacionCreateUpdateDTO dto) {
        StandardResult<LocalizacionDTO> result = new StandardResult<>();
        try {
            Localizacion updated = localizacionService.updateLocalizacion(id, dto);
            LocalizacionDTO localizacionDTO = modelMapper.map(updated, LocalizacionDTO.class);
            result.setData(localizacionDTO);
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
            localizacionService.deleteById(id);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
}

