package com.turihub.backend.controllers.paquetes;

import com.turihub.backend.dtos.paquetes.PaqueteAdvancedSearchDTO;
import com.turihub.backend.dtos.paquetes.PaqueteDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesCreateDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.models.media.PaqueteFoto;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.paquetes.PaqueteParticipante;
import com.turihub.backend.services.media.PaqueteFotoService;
import com.turihub.backend.services.paquetes.PaqueteParticipanteService;
import com.turihub.backend.services.paquetes.PaqueteService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.ResponseEntity;

import com.turihub.backend.dtos.paquetes.PaqueteCreateDTO;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestPart;

import java.util.List;


@RestController
@Tag(
        name = "Paquete",
        description = "Endpoints para gestionar paquetes turísticos, incluyendo creación, búsqueda y " +
                "gestión de participantes."
)
@RequestMapping("/api/paquetes")
public class PaqueteController {

    private final PaqueteService paqueteService;
    private final PaqueteParticipanteService paqueteParticipanteService;
    private final PaqueteFotoService paqueteFotoService;

    @Autowired
    public PaqueteController(PaqueteService paqueteService, PaqueteParticipanteService paqueteParticipanteService,
                             PaqueteFotoService paqueteFotoService) {
        this.paqueteService = paqueteService;
        this.paqueteParticipanteService = paqueteParticipanteService;
        this.paqueteFotoService = paqueteFotoService;
    }

    @PostMapping(value = "", consumes = {"multipart/form-data"})
    public ResponseEntity<StandardResult<Paquete>> createPaquete(@Valid @ModelAttribute PaqueteCreateDTO paqueteCreateDTO) {
        StandardResult<Paquete> result = new StandardResult<>();
        try {
            validatePaqueteCreateDTO(paqueteCreateDTO);
            Paquete paquete = paqueteService.createPaqueteWithFotos(paqueteCreateDTO);
            result.setData(paquete);
            result.setSuccess(true);
            return ResponseEntity.ok(result);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
            System.out.println(ex.getLocalizedMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @GetMapping("/search")
    public PagedResponse<PaqueteDTO> searchPaquetes(
            @RequestParam("search") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize,
            @RequestParam(value = "estado", defaultValue = "ACTIVO") String estado
    )
    {

        PagedResponse<PaqueteDTO> result = new PagedResponse<PaqueteDTO>();
        try{
            SearchQuery searchQuery = new SearchQuery(searchTerm, page, pageSize);
            int totalItems = paqueteService.countPaquetesBySearch(searchTerm, estado);

            List<PaqueteDTO> paquetes = paqueteService.getPaquetesBySearch(searchQuery, estado)
                    .stream().map(m -> PaqueteDTO.fromModel(m)).toList();
            result.setContent(paquetes);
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

    @GetMapping("/advanced-search")
    public PagedResponse<PaqueteDTO> advancedSearchPaquetes(
            // Spring automáticamente crea este objeto desde los query params
            @ModelAttribute @Valid PaqueteAdvancedSearchDTO advancedSearchDTO,
            @RequestParam(value = "estado", defaultValue = "ACTIVO") String estado
    ){
        PagedResponse<PaqueteDTO> result = new PagedResponse<>();
        try{
            if (estado == null || estado.isEmpty()) {
                estado = "ACTIVO"; // Valor por defecto si no se proporciona estado
            }
            if(advancedSearchDTO.getPageSize() == 0) advancedSearchDTO.setPageSize(20);
            Long totalItems = paqueteService.countPaquetesAdvancedSearch(advancedSearchDTO, estado);

            List<PaqueteDTO> paquetes = paqueteService.getPaquetesAdvancedSearch(advancedSearchDTO, estado)
                            .stream().map(m -> PaqueteDTO.fromModel(m)).toList();
            result.setContent(paquetes);
            result.setPageNumber(advancedSearchDTO.getPage());
            result.setPageSize(advancedSearchDTO.getPageSize());
            result.setTotalElements(totalItems);
            result.setTotalPages((int) Math.ceil((double) totalItems / advancedSearchDTO.getPageSize()));
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @GetMapping("/{paqueteId}")
    public StandardResult<Paquete> getPaqueteById(@PathVariable Long paqueteId){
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

    @PostMapping("/testing-only/{paqueteId}/participantes/add-group")
    @Operation(summary = "TESTEAR Agregar lista de participantes a un paquete",
            description = "SOLO PARA PROPOSITOS DE PRUEBAS: Permite agregar múltiples participantes a un paquete turístico en una sola solicitud.")
    public StandardResult<List<PaqueteParticipantesDTO>> addParticipantesToPaquete(Long paqueteId, @RequestBody List<PaqueteParticipantesCreateDTO> participantesDTO){
        StandardResult<List<PaqueteParticipantesDTO>> result = new StandardResult<>();
        try{
            List<PaqueteParticipante> participantes = paqueteParticipanteService.createParticipantes(paqueteId, participantesDTO);

            List<PaqueteParticipantesDTO> participantesDTOList = participantes.stream()
                    .map(PaqueteParticipantesDTO::fromModel)
                    .toList();
            result.setData(participantesDTOList);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @Operation(summary = "Obtener participantes de un paquete",
            description = "Recupera la lista de participantes asociados a un paquete turístico específico.")
    @GetMapping("/participantes")
    public StandardResult<List<PaqueteParticipantesDTO>> getParticipantesByPaqueteId(@RequestParam("paqueteId") Long paqueteId){
        StandardResult<List<PaqueteParticipantesDTO>> result = new StandardResult<>();
        try{
            List<PaqueteParticipante> participantes = paqueteParticipanteService.getParticipantesByPaqueteId(paqueteId);
            List<PaqueteParticipantesDTO> participantesDTOList = participantes.stream()
                    .map(PaqueteParticipantesDTO::fromModel)
                    .toList();
            result.setData(participantesDTOList);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }

        return result;
    }

    @GetMapping("/participantes/count")
    public StandardResult<Integer> countParticipantesByPaqueteId(@RequestParam("paqueteId") Long paqueteId){
        StandardResult<Integer> result = new StandardResult<>();
        try{
            int count = paqueteParticipanteService.countParticipantesByPaqueteId(paqueteId);
            result.setData(count);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @Operation(summary = "Obtener todas las fotos de un paquete",
            description = "Recupera todas las fotos asociadas a un paquete turístico específico.")
    @GetMapping("/{paqueteId}/fotos")
    public PagedResponse<PaqueteFoto> getPaquetePhotoUrls(@PathVariable Long paqueteId){
        PagedResponse<PaqueteFoto> result = new PagedResponse<>();
        try{
            List<PaqueteFoto> photoUrls = paqueteFotoService.getFotosByPaqueteId(paqueteId);
            result.setContent(photoUrls);
            result.setPageSize(photoUrls.size());
            result.setPageNumber(0);
            result.setTotalElements(photoUrls.size());
            result.setTotalPages(1);
            result.setSuccess(true);

        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PutMapping(value = "/fotos/add-list", consumes = {"multipart/form-data"})
    @Operation(summary = "Agregar lista de fotos a un paquete",
            description = "Permite agregar múltiples fotos a un paquete turístico en una sola solicitud.")
    public StandardResult<List<PaqueteFoto>> addPaqueteFotosByListId(
            @RequestParam("paqueteId") Long paqueteId,
            @RequestPart("imagenes") MultipartFile[] imagenes) {
        StandardResult<List<PaqueteFoto>> result = new StandardResult<>();
        try {
            Paquete paquete = paqueteService.getPaqueteById(paqueteId);
            if (paquete == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró el paquete");
                return result;
            }
            List<PaqueteFoto> fotos = paqueteFotoService.saveFotos(paquete, imagenes);
            result.setData(fotos);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @DeleteMapping("/fotos/delete-list")
    @Operation(summary = "Eliminar fotos de paquetes por lista de IDs",
            description = "Elimina múltiples fotos de paquetes turísticos utilizando una lista de IDs. Devuelve un mensaje de éxito al concretarse.")
    public StandardResult<String> deletePaqueteFotosByListId(@RequestBody List<Long> ids) {
        StandardResult<String> result = new StandardResult<>();
        try {
            paqueteFotoService.deleteFotosByIds(ids);
            result.setData("Fotos eliminadas correctamente");
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/guia/{guiaId}")
    public PagedResponse<PaqueteDTO> getPaquetesByGuiaId(Long guiaId,
            @RequestParam(value = "pageSize", defaultValue = "20") int pageSize,
            @RequestParam(value = "page", defaultValue = "0") int page
    ){
        PagedResponse<PaqueteDTO> result = new PagedResponse<>();
        try{
            if(pageSize == 0) pageSize = GlobalValues.DEFAULT_PAGE_SIZE;

            long totalItems = paqueteService.countPaquetesByGuiaId(guiaId);
            List<PaqueteDTO> paquetes = paqueteService.getPaquetesByGuiaId(guiaId, page, pageSize)
                    .stream().map(m -> PaqueteDTO.fromModel(m)).toList();

            result.setContent(paquetes);
            result.setPageNumber(page);
            result.setPageSize(pageSize);
            result.setTotalElements(totalItems);
            result.setSuccess(true);
        }catch(Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error en la busqueda por guia id: " + ex.getMessage());
        }
        return result;
    }

    @PutMapping("/{paqueteId}/cancel")
    public StandardResult<Paquete> deactivatePaquete(@PathVariable Long paqueteId) {
        StandardResult<Paquete> result = new StandardResult<>();
        try {
            Paquete paquete = paqueteService.deactivatePaquete(paqueteId);
            result.setData(paquete);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    private void validatePaqueteCreateDTO(PaqueteCreateDTO dto) throws Exception {

        if(dto.getTitulo() == null || dto.getTitulo().length() < 10 || dto.getTitulo().length() > 300) {
            throw new IllegalArgumentException("El título debe tener entre 10 y 300 caracteres.");
        }

        if(dto.getDescripcion() == null || dto.getDescripcion().length() < 100 || dto.getDescripcion().length() > 3000) {
            throw new IllegalArgumentException("La descripción debe tener  entre 100 y 3000 caracteres.");
        }

        if(dto.getReferencia() == null || dto.getReferencia().length() < 50 || dto.getReferencia().length() > 1000) {
            throw new IllegalArgumentException("La referencia debe tener entre 50 y 1000 caracteres.");
        }

        if(dto.getFechaInicio() == null || dto.getFechaFin() == null) {
            throw new IllegalArgumentException("Las fechas de inicio y fin no pueden ser nulas.");
        }
        if (dto.getFechaFin().isBefore(dto.getFechaInicio())) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio.");
        }
    }

}
