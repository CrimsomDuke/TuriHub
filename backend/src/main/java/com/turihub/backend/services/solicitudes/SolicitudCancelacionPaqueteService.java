package com.turihub.backend.services.solicitudes;

import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.solicitudes.SolicitudCancelacionPaqueteCreateDTO;
import com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete;
import com.turihub.backend.repositories.solicitudes.SolicitudCancelacionPaqueteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SolicitudCancelacionPaqueteService {

    private final SolicitudCancelacionPaqueteRepository solicitudCancelacionPaqueteRepository;

    @Autowired
    public SolicitudCancelacionPaqueteService(SolicitudCancelacionPaqueteRepository solicitudCancelacionPaqueteRepository) {
        this.solicitudCancelacionPaqueteRepository = solicitudCancelacionPaqueteRepository;
    }

    public SolicitudCancelacionPaquete createSolicitud(SolicitudCancelacionPaqueteCreateDTO solicitudDTO) {
        SolicitudCancelacionPaquete solicitud = SolicitudCancelacionPaqueteCreateDTO.toModel(solicitudDTO);
        return solicitudCancelacionPaqueteRepository.save(solicitud);
    }

    public List<SolicitudCancelacionPaquete> getAllSolicitudes(SearchQuery query){
        int page = query.page;
        int size = query.pageSize;
        return solicitudCancelacionPaqueteRepository.findAllPaged(org.springframework.data.domain.PageRequest.of(page, size));
    }

    public long countAllSolicitudes(){
        return solicitudCancelacionPaqueteRepository.countAll();
    }

    public SolicitudCancelacionPaquete getSolicitudById(Long id){
        return solicitudCancelacionPaqueteRepository.findById(id).orElse(null);
    }

    public SolicitudCancelacionPaquete acceptSolicitud(Long id){
        SolicitudCancelacionPaquete solicitud = getSolicitudById(id);
        if(solicitud != null){
            solicitud.setEstado("ACEPTADA");
            return solicitudCancelacionPaqueteRepository.save(solicitud);
        }
        return null;
    }

    public SolicitudCancelacionPaquete rejectSolicitud(Long id){
        SolicitudCancelacionPaquete solicitud = getSolicitudById(id);
        if(solicitud != null){
            solicitud.setEstado("RECHAZADA");
            return solicitudCancelacionPaqueteRepository.save(solicitud);
        }
        return null;
    }

}
