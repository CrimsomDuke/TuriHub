package com.turihub.backend.services.paquetes;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.PaqueteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaqueteService {

    private final PaqueteRepository paqueteRepository;

    @Autowired
    public PaqueteService(PaqueteRepository paqueteRepository) {
        this.paqueteRepository = paqueteRepository;
    }

    public PagedResponse<Paquete> getPaquetesBySearch(SearchQuery query){
        int page = Math.max(0, query.page);
        int pageSize = Math.max(1, query.pageSize);

        List<Paquete> paquetes = paqueteRepository.findBySearch(query.searchTerm, page, pageSize);
        long totalElements = paqueteRepository.countBySearch(query.searchTerm);

        int totalPages = (int) Math.ceil((double) totalElements / pageSize);

        PagedResponse<Paquete> result = new PagedResponse<Paquete>();
        result.setContent(paquetes);
        result.setPageNumber(page);
        result.setPageSize(pageSize);
        result.setTotalElements(totalElements);
        result.setTotalPages(totalPages);

        return result;

    }

}
