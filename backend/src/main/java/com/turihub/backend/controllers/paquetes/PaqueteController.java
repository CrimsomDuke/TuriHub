
package com.turihub.backend.controllers.paquetes;

import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesCreateDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.paquetes.PaqueteParticipante;
import com.turihub.backend.services.paquetes.PaqueteParticipanteService;
import com.turihub.backend.services.paquetes.PaqueteService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.tags.Tags;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.ResponseEntity;

import com.turihub.backend.dtos.paquetes.PaqueteCreateDTO;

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

    @Autowired
    public PaqueteController(PaqueteService paqueteService, PaqueteParticipanteService paqueteParticipanteService) {
        this.paqueteService = paqueteService;
        this.paqueteParticipanteService = paqueteParticipanteService;
    }

    @PostMapping(value = "", consumes = {"multipart/form-data"})
    public ResponseEntity<StandardResult<Paquete>> createPaquete(@Valid @ModelAttribute PaqueteCreateDTO paqueteCreateDTO) {
        StandardResult<Paquete> result = new StandardResult<>();
        try {
            Paquete paquete = paqueteService.createPaqueteWithFotos(paqueteCreateDTO);
            result.setData(paquete);
            result.setSuccess(true);
            return ResponseEntity.ok(result);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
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

    @PostMapping("/participantes/add-group")
    @Operation(summary = "Agregar lista de participantes a un paquete",
            description = "Permite agregar múltiples participantes a un paquete turístico en una sola solicitud.")
    public StandardResult<List<PaqueteParticipantesDTO>> addParticipantesToPaquete(@RequestBody List<PaqueteParticipantesCreateDTO> participantesDTO){
        StandardResult<List<PaqueteParticipantesDTO>> result = new StandardResult<>();
        try{
            List<PaqueteParticipante> participantes = paqueteParticipanteService.createParticipantes(participantesDTO);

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
    public StandardResult<List<PaqueteParticipantesDTO>> getParticipantesByPaqueteId(Long paqueteId){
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
    public StandardResult<Integer> countParticipantesByPaqueteId(Long paqueteId){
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

}
