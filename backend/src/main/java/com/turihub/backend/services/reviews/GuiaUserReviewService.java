package com.turihub.backend.services.reviews;

import com.turihub.backend.dtos.reviews.GuiaUserReviewCreateUpdateDTO;
import com.turihub.backend.dtos.reviews.GuiaUserReviewDTO;
import com.turihub.backend.models.reviews.GuiaUserReview;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.reviews.GuiaUserReviewRepository;
import com.turihub.backend.services.users.GuiaService;
import com.turihub.backend.services.users.UserService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class GuiaUserReviewService {

    private final GuiaService guiaService;
    private final UserService userService;
    private final GuiaUserReviewRepository guiaUserReviewRepository;
    private final ModelMapper modelMapper;

    @Autowired
    public GuiaUserReviewService(GuiaUserReviewRepository guiaUserReviewRepository, ModelMapper modelMapper,
                                 GuiaService guiaService, UserService userService) {
        this.guiaUserReviewRepository = guiaUserReviewRepository;
        this.modelMapper = modelMapper;
        this.guiaService = guiaService;
        this.userService = userService;
    }

    public GuiaUserReview getGuiaUserReviewById(Long id) {
        return this.guiaUserReviewRepository.findById(id).orElse(null);
    }

    public List<GuiaUserReview> getAllGuiaUserReviews() {
        return this.guiaUserReviewRepository.findAll();
    }

    public GuiaUserReview createGuiaUserReview(GuiaUserReviewCreateUpdateDTO guiaUserReviewDTO) {

        Guia theGuia = guiaService.getGuiaByUserId(guiaUserReviewDTO.getGuiaId());
        if (theGuia == null) {
            throw new IllegalArgumentException("El guía no existe");
        }

        User theUser = userService.getUserById(guiaUserReviewDTO.getUserId());
        if (theUser == null) {
            throw new IllegalArgumentException("El usuario no existe");
        }

        GuiaUserReview entity = new GuiaUserReview();
        entity.setComentario(guiaUserReviewDTO.getComentario());
        entity.setGuia(theGuia);
        entity.setUser(theUser);
        entity.setFechaCreacion(java.time.LocalDate.now());
        return guiaUserReviewRepository.save(entity);
    }

    public GuiaUserReview updateGuiaUserReview(Long id, GuiaUserReviewCreateUpdateDTO guiaUserReviewDTO) {
        GuiaUserReview existingReview = this.guiaUserReviewRepository.findById(id).orElse(null);
        if (existingReview == null) {
            throw new IllegalArgumentException("El review no existe");
        }
        existingReview.setComentario(guiaUserReviewDTO.getComentario());
        return this.guiaUserReviewRepository.save(existingReview);
    }

    public void deleteGuiaUserReview(Long id) {
        this.guiaUserReviewRepository.deleteById(id);
    }

    public int countGuiaUserReviewsByGuia(Long guiaId) {
        return (int) guiaUserReviewRepository.countByGuiaId(guiaId);
    }

    public List<GuiaUserReview> getGuiaUserReviewsByGuia(Long guiaId, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize);
        return guiaUserReviewRepository.findByGuiaId(guiaId, pageable);
    }
}
