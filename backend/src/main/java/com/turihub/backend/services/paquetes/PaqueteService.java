package com.turihub.backend.services.paquetes;

import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.paquetes.PaqueteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import com.turihub.backend.dtos.paquetes.PaqueteCreateDTO;
import com.turihub.backend.services.media.PaqueteFotoService;
import com.turihub.backend.models.classifiers.Localizacion;
import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.models.classifiers.Moneda;
import com.turihub.backend.models.classifiers.EstadoPaquete;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.repositories.classifiers.LocalizacionRepository;
import com.turihub.backend.repositories.classifiers.TipoTurismoRepository;
import com.turihub.backend.repositories.classifiers.MonedaRepository;
import com.turihub.backend.repositories.classifiers.EstadoPaqueteRepository;
import com.turihub.backend.repositories.users.GuiaRepository;
import org.modelmapper.ModelMapper;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;

import java.util.List;

@Service
public class PaqueteService {

    private final PaqueteRepository paqueteRepository;
    private final PaqueteFotoService paqueteFotoService;
    private final LocalizacionRepository localizacionRepository;
    private final TipoTurismoRepository tipoTurismoRepository;
    private final MonedaRepository monedaRepository;
    private final EstadoPaqueteRepository estadoPaqueteRepository;
    private final GuiaRepository guiaRepository;

    @Autowired
    public PaqueteService(PaqueteRepository paqueteRepository, PaqueteFotoService paqueteFotoService,
                         LocalizacionRepository localizacionRepository,
                         TipoTurismoRepository tipoTurismoRepository,
                         MonedaRepository monedaRepository,
                         EstadoPaqueteRepository estadoPaqueteRepository,
                         GuiaRepository guiaRepository) {
        this.paqueteRepository = paqueteRepository;
        this.paqueteFotoService = paqueteFotoService;
        this.localizacionRepository = localizacionRepository;
        this.tipoTurismoRepository = tipoTurismoRepository;
        this.monedaRepository = monedaRepository;
        this.estadoPaqueteRepository = estadoPaqueteRepository;
        this.guiaRepository = guiaRepository;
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

    /**
     * Crea un paquete y guarda sus imágenes de forma transaccional
     */
    @Transactional
    public Paquete createPaqueteWithFotos(PaqueteCreateDTO dto) throws Exception {
        Paquete paquete = new Paquete();
        paquete.setTitulo(dto.getTitulo());
        paquete.setDescripcion(dto.getDescripcion());
        paquete.setReferencia(dto.getReferencia());
        paquete.setFechaInicio(dto.getFechaInicio());
        paquete.setFechaFin(dto.getFechaFin());
        paquete.setPrecio(dto.getPrecio());
        paquete.setLimitePersonas(dto.getLimitePersonas());
        paquete.setIncluyeComida(dto.isIncluyeComida());
        paquete.setIncluyeHospedaje(dto.isIncluyeHospedaje());
        paquete.setIncluyeTransporte(dto.isIncluyeTransporte());

        // Setear manualmente los campos FK y las entidades relacionadas
        paquete.setLocalizacionId(dto.getLocalizacionId());
        Localizacion localizacion = localizacionRepository.findById(dto.getLocalizacionId()).orElseThrow();
        paquete.setLocalizacion(localizacion);

        paquete.setTipoTurismoNombre(dto.getTipoTurismoNombre());
        TipoTurismo tipoTurismo = tipoTurismoRepository.findById(dto.getTipoTurismoNombre()).orElse(getDefaultTipoTurismo());
        paquete.setTipoTurismo(tipoTurismo);

        Moneda moneda = getDefaultMoneda();
        paquete.setMoneda(moneda);

        paquete.setGuiaId(dto.getGuiaId());
        Guia guia = guiaRepository.findById(dto.getGuiaId()).orElseThrow();
        paquete.setGuia(guia);

        EstadoPaquete estado = getDefaultEstadoPaquete();
        paquete.setEstado(estado);

        // Guardar paquete primero (para obtener ID)
        Paquete savedPaquete = paqueteRepository.save(paquete);
        // Guardar imágenes
        paqueteFotoService.saveFotos(savedPaquete, dto.getImagenes());
        return savedPaquete;
    }



    private Moneda getDefaultMoneda(){
        return monedaRepository.findById("USD").orElse(null);
    }

    private TipoTurismo getDefaultTipoTurismo(){
        return tipoTurismoRepository.findById("Aventura").orElse(null);
    }

    private EstadoPaquete getDefaultEstadoPaquete(){
        return estadoPaqueteRepository.findById("ACTIVO").orElse(null);
    }
}
