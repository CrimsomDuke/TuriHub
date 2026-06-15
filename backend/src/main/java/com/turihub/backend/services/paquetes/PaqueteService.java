package com.turihub.backend.services.paquetes;

import com.turihub.backend.controllers.paquetes.PaqueteController;
import com.turihub.backend.dtos.paquetes.PaqueteAdvancedSearchDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.paquetes.PaqueteParticipante;
import com.turihub.backend.repositories.paquetes.PaqueteParticipanteRepository;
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

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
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
    private final PaqueteParticipanteRepository paqueteParticipanteRepository;

    @Autowired
    public PaqueteService(PaqueteRepository paqueteRepository, PaqueteFotoService paqueteFotoService,
                         LocalizacionRepository localizacionRepository,
                         TipoTurismoRepository tipoTurismoRepository,
                         MonedaRepository monedaRepository,
                         EstadoPaqueteRepository estadoPaqueteRepository,
                         GuiaRepository guiaRepository,
                          PaqueteParticipanteRepository paqueteParticipanteRepository) {
        this.paqueteRepository = paqueteRepository;
        this.paqueteFotoService = paqueteFotoService;
        this.localizacionRepository = localizacionRepository;
        this.tipoTurismoRepository = tipoTurismoRepository;
        this.monedaRepository = monedaRepository;
        this.estadoPaqueteRepository = estadoPaqueteRepository;
        this.guiaRepository = guiaRepository;
        this.paqueteParticipanteRepository = paqueteParticipanteRepository;
    }

    public Paquete getPaqueteById(Long paqueteId) {
        return paqueteRepository.findById(paqueteId).orElse(null);
    }

    /**
     * Fetches multiple packages in a single query, avoiding N+1 patterns.
     */
    public List<Paquete> getPaquetesByIds(java.util.Collection<Long> ids) {
        if (ids == null || ids.isEmpty()) return new java.util.ArrayList<>();
        return paqueteRepository.findAllById(ids);
    }

    public List<Paquete> getPaquetesBySearch(SearchQuery searchQuery, String estado) {
        String searchTerm = "%" + searchQuery.searchTerm + "%";
        Pageable pageable = PageRequest.of(searchQuery.page, searchQuery.pageSize);
        return paqueteRepository.findBySearch(searchTerm, estado, pageable);
    }

    public int countPaquetesBySearch(String searchTerm, String estado) {
        String search = "%" + searchTerm + "%";
        return (int) paqueteRepository.countBySearch(search, estado);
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
        Localizacion localizacion = localizacionRepository.findById(dto.getLocalizacionId()).orElse(null);
        if(localizacion == null){
            throw new Exception("Localización no encontrada con ID: " + dto.getLocalizacionId());
        }
        paquete.setLocalizacion(localizacion);

        paquete.setTipoTurismoNombre(dto.getTipoTurismoNombre());
        TipoTurismo tipoTurismo = tipoTurismoRepository.findById(dto.getTipoTurismoNombre()).orElse(getDefaultTipoTurismo());
        paquete.setTipoTurismo(tipoTurismo);

        Moneda moneda = getDefaultMoneda();
        paquete.setMoneda(moneda);

        paquete.setGuiaId(dto.getGuiaId());
        Guia guia = guiaRepository.findById(dto.getGuiaId()).orElse(null);
        if(guia == null){
            throw new Exception("Guía no encontrado con ID: " + dto.getGuiaId());
        }
        paquete.setGuia(guia);

        EstadoPaquete estado = getDefaultEstadoPaquete();
        paquete.setEstadoNombre(estado.getNombre());
        if(estado == null){
            throw new Exception("Estado de paquete por defecto no encontrado.");
        }
        paquete.setEstado(estado);

        // Guardar paquete primero (para obtener ID)
        Paquete savedPaquete = paqueteRepository.save(paquete);
        // Guardar imágenes
        if(dto.getImagenes() != null && dto.getImagenes().length > 0){
            paqueteFotoService.saveFotos(savedPaquete, dto.getImagenes());
        }
        return savedPaquete;
    }

    public List<Paquete> getPaquetesAdvancedSearch(PaqueteAdvancedSearchDTO dto, String estado) {
        String titulo = (dto.getTitulo() != null && !dto.getTitulo().isEmpty()) ? dto.getTitulo() : null;
        String descripcion = (dto.getDescripcion() != null && !dto.getDescripcion().isEmpty()) ? dto.getDescripcion() : null;
        String referencia = (dto.getReferencia() != null && !dto.getReferencia().isEmpty()) ? dto.getReferencia() : null;
        Float precioMinimo = dto.getPrecioMinimo();
        Float precioMaximo = dto.getPrecioMaximo();
        Integer limitePersonasMinimo = dto.getLimitePersonasMinimo();
        Integer limitePersonasMaximo = dto.getLimitePersonasMaximo();
        Long localizacionId = dto.getLocalizacionId();

        Pageable pageable = PageRequest.of(dto.getPage(), dto.getPageSize());
        return paqueteRepository.advancedSearch(
            titulo,
            descripcion,
            referencia,
            precioMinimo,
            precioMaximo,
            limitePersonasMinimo,
            limitePersonasMaximo,
            localizacionId,
            estado,
            pageable
        );
    }

    public long countPaquetesAdvancedSearch(PaqueteAdvancedSearchDTO dto, String estado) {
        if(estado == null || estado.isEmpty()) {
            estado = "ACTIVO"; // Valor por defecto si no se proporciona
        }
        String titulo = (dto.getTitulo() != null && !dto.getTitulo().isEmpty()) ? dto.getTitulo() : null;
        String descripcion = (dto.getDescripcion() != null && !dto.getDescripcion().isEmpty()) ? dto.getDescripcion() : null;
        String referencia = (dto.getReferencia() != null && !dto.getReferencia().isEmpty()) ? dto.getReferencia() : null;
        Float precioMinimo = dto.getPrecioMinimo();
        Float precioMaximo = dto.getPrecioMaximo();
        Integer limitePersonasMinimo = dto.getLimitePersonasMinimo();
        Integer limitePersonasMaximo = dto.getLimitePersonasMaximo();
        Long localizacionId = dto.getLocalizacionId();
        return paqueteRepository.countAdvancedSearch(
            titulo,
            descripcion,
            referencia,
            precioMinimo,
            precioMaximo,
            limitePersonasMinimo,
            limitePersonasMaximo,
            localizacionId,
            estado
        );
    }

    public List<Paquete> getPaquetesByGuiaId(Long guiaId, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize);
        return paqueteRepository.findByGuiaId(guiaId, pageable);
    }

    public Paquete deactivatePaquete(Long paqueteId) throws Exception {
        Paquete paquete = paqueteRepository.findById(paqueteId).orElse(null);
        if (paquete == null) {
            throw new Exception("Paquete no encontrado con ID: " + paqueteId);
        }
        EstadoPaquete estadoInactivo = estadoPaqueteRepository.findById("CANCELADO").orElse(null);
        if (estadoInactivo == null) {
            throw new Exception("Estado de paquete CANCELADO no encontrado.");
        }

        if(paquete.getEstado().getNombre().equals("CANCELADO")){
            throw new Exception("El paquete ya está cancelado.");
        }

        List<PaqueteParticipante> participantes = paqueteParticipanteRepository.findByPaqueteId(paqueteId);
        if(participantes != null && !participantes.isEmpty()){
            throw new Exception("No se puede cancelar el paquete porque tiene participantes asociados. Debe generar una solicitud de cancelación.");
        }

        paquete.setEstado(estadoInactivo);
        paquete.setEstadoNombre(estadoInactivo.getNombre());
        return paqueteRepository.save(paquete);
    }

    public long countPaquetesByGuiaId(Long guiaId) {
        return paqueteRepository.countByGuiaId(guiaId);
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
