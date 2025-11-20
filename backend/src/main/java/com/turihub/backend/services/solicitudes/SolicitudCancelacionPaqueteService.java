package com.turihub.backend.services.solicitudes;

import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.solicitudes.SolicitudCancelacionPaqueteCreateDTO;
import com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete;
import com.turihub.backend.repositories.solicitudes.SolicitudCancelacionPaqueteRepository;
import com.turihub.backend.services.paquetes.PaqueteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SolicitudCancelacionPaqueteService {

    private final SolicitudCancelacionPaqueteRepository solicitudCancelacionPaqueteRepository;
    private final PaqueteService paqueteService;

    @Autowired
    public SolicitudCancelacionPaqueteService(SolicitudCancelacionPaqueteRepository solicitudCancelacionPaqueteRepository, PaqueteService paqueteService) {
        this.solicitudCancelacionPaqueteRepository = solicitudCancelacionPaqueteRepository;
        this.paqueteService = paqueteService;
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

    @Transactional
    public SolicitudCancelacionPaquete acceptSolicitud(Long id) throws Exception {
        SolicitudCancelacionPaquete solicitud = getSolicitudById(id);
        if(solicitud != null){
            solicitud.setEstado("ACEPTADA");
            paqueteService.deactivatePaquete(solicitud.getPaquete().getId());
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
