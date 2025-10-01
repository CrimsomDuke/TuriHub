package com.turihub.backend.controllers.paquetes;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.services.paquetes.PaqueteService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/paquetes")
public class PaqueteController {

    private final PaqueteService paqueteService;
    private final ModelMapper modelMapper;

    @Autowired
    public PaqueteController(PaqueteService paqueteService, ModelMapper modelMapper) {
        this.paqueteService = paqueteService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/search")
    public PagedResponse<Paquete> searchPaquetes(
            @RequestParam("search") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize)
    {

        PagedResponse<Paquete> result = new PagedResponse<Paquete>();
        try{
            SearchQuery searchQuery = new SearchQuery(searchTerm, page, pageSize);
            int totalItems = paqueteService.countPaquetesBySearch(searchTerm);

            result.setContent(paqueteService.getPaquetesBySearch(searchQuery));
            result.setPageNumber(page);
            result.setPageSize(pageSize);
            result.setTotalElements(totalItems);
            result.setTotalPages((int) Math.ceil((double) totalItems / pageSize));
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @GetMapping("/:paqueteId")
    public StandardResult<Paquete> getPaqueteById(Long paqueteId){
        StandardResult<Paquete> result = new StandardResult<>();
        try{
            Paquete paquete = paqueteService.getPaqueteById(paqueteId);

            if(paquete == null){
                result.setSuccess(false);
                result.setErrorMessage("No se encontró el paquete");
                return result;
            }

            result.setData(paquete);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

}
