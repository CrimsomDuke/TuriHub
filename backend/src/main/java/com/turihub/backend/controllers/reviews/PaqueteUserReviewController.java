package com.turihub.backend.controllers.reviews;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.reviews.PaqueteUserReviewCreateUpdateDTO;
import com.turihub.backend.dtos.reviews.PaqueteUserReviewDTO;
import com.turihub.backend.models.reviews.PaqueteUserReview;
import com.turihub.backend.services.reviews.PaqueteUserReviewService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews/paquete-user-reviews")
@Tag(name = "PaqueteUserReview", description = "Gestionde las reseñas de usuarios a paquetes")
public class PaqueteUserReviewController {
    private final PaqueteUserReviewService paqueteUserReviewService;
    private final ModelMapper modelMapper;

    @Autowired
    public PaqueteUserReviewController(PaqueteUserReviewService paqueteUserReviewService, ModelMapper modelMapper) {
        this.paqueteUserReviewService = paqueteUserReviewService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/{id}")
    public StandardResult<PaqueteUserReviewDTO> getPaqueteUserReviewById(@PathVariable Long id) {
        StandardResult<PaqueteUserReviewDTO> result = new StandardResult<>();
        try{
            PaqueteUserReview paqueteUserReview = paqueteUserReviewService.getPaqueteUserReviewById(id);
            if(paqueteUserReview == null){
                result.setSuccess(false);
                result.setErrorMessage("PaqueteUserReview no encontrado");
            } else {
                PaqueteUserReviewDTO dto = PaqueteUserReviewDTO.fromEntity(paqueteUserReview);
                result.setData(dto);
                result.setSuccess(true);
            }
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener el PaqueteUserReview");
        }
        return result;
    }

    @PostMapping("/")
    public StandardResult<PaqueteUserReviewDTO> createPaqueteUserReview(@RequestBody PaqueteUserReviewCreateUpdateDTO paqueteUserReviewDTO) {
        StandardResult<PaqueteUserReviewDTO> result = new StandardResult<>();
        try{
            PaqueteUserReview saved = this.paqueteUserReviewService.createPaqueteUserReview(paqueteUserReviewDTO);
            PaqueteUserReviewDTO savedDTO = this.modelMapper.map(saved, PaqueteUserReviewDTO.class);
            result.setData(savedDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @DeleteMapping("/")
    public StandardResult<Void> deletePaqueteUserReview(@RequestParam("id") Long id) {
        StandardResult<Void> result = new StandardResult<>();
        try{
            this.paqueteUserReviewService.deletePaqueteUserReview(id);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/by-paquete/{paqueteId}")
    public PagedResponse<PaqueteUserReviewDTO> getPaqueteUserReviewsByPaquete(
            @PathVariable Long paqueteId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<PaqueteUserReviewDTO> result = new PagedResponse<>();
        try {
            int totalItems = paqueteUserReviewService.countPaqueteUserReviewsByPaquete(paqueteId);
            List<PaqueteUserReview> reviews = paqueteUserReviewService.getPaqueteUserReviewsByPaquete(paqueteId, page, pageSize);
            List<PaqueteUserReviewDTO> reviewDTOs = reviews.stream()
                .map(r -> PaqueteUserReviewDTO.fromEntity(r))
                .collect(Collectors.toList());
            result.setContent(reviewDTOs);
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

    @GetMapping("/by-paquete-and-user/{paqueteId}/{userId}")
    public StandardResult<PaqueteUserReviewDTO> getPaqueteUserReviewByPaqueteAndUser(
            @PathVariable Long paqueteId,
            @PathVariable Long userId) {
        StandardResult<PaqueteUserReviewDTO> result = new StandardResult<>();
        try{
            PaqueteUserReview paqueteUserReview = paqueteUserReviewService.getPaqueteUserReviewByPaqueteAndUser(paqueteId, userId);
            if(paqueteUserReview == null){
                result.setSuccess(false);
                result.setErrorMessage("No se encontró una reseña del usuario para este paquete");
            } else {
                PaqueteUserReviewDTO dto = PaqueteUserReviewDTO.fromEntity(paqueteUserReview);
                result.setData(dto);
                result.setSuccess(true);
            }
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener la reseña del usuario para el paquete");
        }
        return result;
    }

    @PutMapping("/{id}")
    public StandardResult<PaqueteUserReviewDTO> updatePaqueteUserReview(@PathVariable Long id, @RequestBody PaqueteUserReviewCreateUpdateDTO paqueteUserReviewDTO) {
        StandardResult<PaqueteUserReviewDTO> result = new StandardResult<>();
        try {
            PaqueteUserReview updated = this.paqueteUserReviewService.updatePaqueteUserReview(id, paqueteUserReviewDTO);
            PaqueteUserReviewDTO updatedDTO = this.modelMapper.map(updated, PaqueteUserReviewDTO.class);
            result.setData(updatedDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
}
