package com.turihub.backend.controllers.reviews;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.reviews.GuiaUserReviewCreateUpdateDTO;
import com.turihub.backend.dtos.reviews.GuiaUserReviewDTO;
import com.turihub.backend.models.reviews.GuiaUserReview;
import com.turihub.backend.services.reviews.GuiaUserReviewService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews/guia-user-reviews")
@Tag(name = "GuiaUserReview", description = "Operaciones relacionadas con las reseñas de usuarios a guías")
public class GuiaUserReviewController {
    private final GuiaUserReviewService guiaUserReviewService;
    private final ModelMapper modelMapper;

    @Autowired
    public GuiaUserReviewController(GuiaUserReviewService guiaUserReviewService, ModelMapper modelMapper) {
        this.guiaUserReviewService = guiaUserReviewService;
        this.modelMapper = modelMapper;
    }

    @GetMapping("/{id}")
    public StandardResult<GuiaUserReviewDTO> getGuiaUserReviewById(@PathVariable Long id) {
        StandardResult<GuiaUserReviewDTO> result = new StandardResult<>();
        try{
            GuiaUserReview guiaUserReview = guiaUserReviewService.getGuiaUserReviewById(id);
            if(guiaUserReview == null){
                result.setSuccess(false);
                result.setErrorMessage("GuiaUserReview no encontrado");
            } else {
                GuiaUserReviewDTO dto = GuiaUserReviewDTO.fromEntity(guiaUserReview);
                result.setData(dto);
                result.setSuccess(true);
            }
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Error al obtener el GuiaUserReview");
        }
        return result;
    }

    @PostMapping("/")
    public StandardResult<GuiaUserReviewDTO> createGuiaUserReview(@RequestBody GuiaUserReviewCreateUpdateDTO guiaUserReviewDTO) {
        StandardResult<GuiaUserReviewDTO> result = new StandardResult<>();
        try{
            GuiaUserReview saved = this.guiaUserReviewService.createGuiaUserReview(guiaUserReviewDTO);
            GuiaUserReviewDTO savedDTO = this.modelMapper.map(saved, GuiaUserReviewDTO.class);
            result.setData(savedDTO);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @DeleteMapping("/")
    public StandardResult<Void> deleteGuiaUserReview(@RequestParam("id") Long id) {
        StandardResult<Void> result = new StandardResult<>();
        try{
            this.guiaUserReviewService.deleteGuiaUserReview(id);
            result.setSuccess(true);
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/by-guia/{guiaId}")
    public PagedResponse<GuiaUserReviewDTO> getGuiaUserReviewsByGuia(
            @PathVariable Long guiaId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<GuiaUserReviewDTO> result = new PagedResponse<>();
        try {
            int totalItems = guiaUserReviewService.countGuiaUserReviewsByGuia(guiaId);
            List<GuiaUserReview> reviews = guiaUserReviewService.getGuiaUserReviewsByGuia(guiaId, page, pageSize);
            List<GuiaUserReviewDTO> reviewDTOs = reviews.stream()
                .map(r -> GuiaUserReviewDTO.fromEntity(r))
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

    //update
    @PutMapping("/{id}")
    public StandardResult<GuiaUserReviewDTO> updateGuiaUserReview(@PathVariable Long id, @RequestBody GuiaUserReviewCreateUpdateDTO guiaUserReviewDTO) {
        StandardResult<GuiaUserReviewDTO> result = new StandardResult<>();
        try {
            GuiaUserReview updated = this.guiaUserReviewService.updateGuiaUserReview(id, guiaUserReviewDTO);
            GuiaUserReviewDTO updatedDTO = this.modelMapper.map(updated, GuiaUserReviewDTO.class);
            result.setData(updatedDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
}
