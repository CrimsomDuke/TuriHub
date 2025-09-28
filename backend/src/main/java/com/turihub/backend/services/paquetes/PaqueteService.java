package com.turihub.backend.services.paquetes;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.PaqueteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Service
public class PaqueteService {

    private final PaqueteRepository paqueteRepository;

    @Autowired
    public PaqueteService(PaqueteRepository paqueteRepository) {
        this.paqueteRepository = paqueteRepository;
    }

    public Paquete getPaqueteById(Long paqueteId) {
        return paqueteRepository.findById(paqueteId).orElse(null);
    }

    public List<Paquete> getPaquetesBySearch(SearchQuery searchQuery) {
        String searchTerm = "%" + searchQuery.searchTerm + "%";
        Pageable pageable = PageRequest.of(searchQuery.page, searchQuery.pageSize);
        return paqueteRepository.findBySearch(searchTerm, pageable);
    }

    public int countPaquetesBySearch(String searchTerm) {
        String search = "%" + searchTerm + "%";
        return (int) paqueteRepository.countBySearch(search);
    }
}
