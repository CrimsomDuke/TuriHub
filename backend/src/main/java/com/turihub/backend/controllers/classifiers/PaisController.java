package com.turihub.backend.controllers.classifiers;

import com.turihub.backend.dtos.classifiers.pais.PaisCreateDTO;
import com.turihub.backend.dtos.classifiers.pais.PaisDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.classifiers.Pais;
import com.turihub.backend.services.classifiers.PaisService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/paises")
@Tag(name = "Paises", description = "Endpoints para gestionar países")
public class PaisController {
    @Autowired
    private PaisService paisService;

    @Autowired
    private ModelMapper modelMapper;

    @GetMapping
    public List<Pais> getAll() {
        return paisService.findAll();
    }

    @GetMapping("/search")
    public PagedResponse<Pais> searchPaises(
            @RequestParam(value = "search", defaultValue = "") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<Pais> result = new PagedResponse<>();
        try {
            int totalItems = paisService.countPaisesBySearch(searchTerm);
            List<Pais> paises = paisService.searchPaises(searchTerm, page, pageSize);
            result.setContent(paises);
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
    public StandardResult<Pais> getPaisById(@PathVariable Long id) {
        StandardResult<Pais> result = new StandardResult<>();
        try {
            Pais pais = paisService.findById(id).orElse(null);
            if (pais == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró el país");
                return result;
            }
            result.setData(pais);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PostMapping
    public PaisDTO create(@RequestBody PaisCreateDTO paisCreateDTO) {
        Pais saved = paisService.createPais(paisCreateDTO);
        return modelMapper.map(saved, PaisDTO.class);
    }

    @PutMapping("/{id}")
    public Pais update(@PathVariable Long id, @RequestBody Pais pais) {
        pais.setId(id);
        return paisService.save(pais);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        paisService.deleteById(id);
    }
}
