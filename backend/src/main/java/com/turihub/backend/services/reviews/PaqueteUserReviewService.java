package com.turihub.backend.services.reviews;

import com.turihub.backend.dtos.reviews.PaqueteUserReviewCreateUpdateDTO;
import com.turihub.backend.models.reviews.PaqueteUserReview;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.reviews.PaqueteUserReviewRepository;
import com.turihub.backend.services.gamificacion.GamificacionService;
import com.turihub.backend.services.paquetes.PaqueteService;
import com.turihub.backend.services.users.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class PaqueteUserReviewService {

    private final PaqueteService paqueteService;
    private final UserService userService;
    private final PaqueteUserReviewRepository paqueteUserReviewRepository;
    private final GamificacionService gamificacionService;

    @Autowired
    public PaqueteUserReviewService(PaqueteUserReviewRepository paqueteUserReviewRepository,
                                 PaqueteService paqueteService, UserService userService,
                                 GamificacionService gamificacionService) {
        this.paqueteUserReviewRepository = paqueteUserReviewRepository;
        this.paqueteService = paqueteService;
        this.userService = userService;
        this.gamificacionService = gamificacionService;
    }

    public PaqueteUserReview getPaqueteUserReviewById(Long id) {
        return this.paqueteUserReviewRepository.findById(id).orElse(null);
    }

    public List<PaqueteUserReview> getAllPaqueteUserReviews() {
        return this.paqueteUserReviewRepository.findAll();
    }

    public PaqueteUserReview createPaqueteUserReview(PaqueteUserReviewCreateUpdateDTO paqueteUserReviewDTO) {

        // Validate that the package exists
        Paquete thePaquete = paqueteService.getPaqueteById(paqueteUserReviewDTO.getPaqueteId());
        if(thePaquete == null) {
            throw new IllegalArgumentException("El paquete no existe");
        }

        // Validate that the user exists
        User theUser = userService.getUserById(paqueteUserReviewDTO.getUserId());
        if(theUser == null) {
            throw new IllegalArgumentException("El usuario no existe");
        }

        // Validate that the user hasn't already reviewed this package
        if(paqueteUserReviewRepository.existsByPaqueteIdAndUserId(paqueteUserReviewDTO.getPaqueteId(), paqueteUserReviewDTO.getUserId())) {
            throw new IllegalArgumentException("El usuario ya ha creado una reseña para este paquete");
        }

        // Validate rating is between 0 and 5
        if(paqueteUserReviewDTO.getRating() < 0 || paqueteUserReviewDTO.getRating() > 5) {
            throw new IllegalArgumentException("El rating debe estar entre 0 y 5");
        }

        PaqueteUserReview entity = new PaqueteUserReview();
        entity.setComentario(paqueteUserReviewDTO.getComentario());
        entity.setRating(paqueteUserReviewDTO.getRating());
        entity.setPaquete(thePaquete);
        entity.setPaqueteId(thePaquete.getId());
        entity.setUser(theUser);
        entity.setUserId(theUser.getId());
        entity.setFechaCreacion(LocalDate.now());

        PaqueteUserReview saved = paqueteUserReviewRepository.save(entity);
        gamificacionService.procesarNuevaResena(
                theUser.getId(),
                thePaquete.getId(),
                paqueteUserReviewDTO.getRating(),
                paqueteUserReviewDTO.getComentario()
        );
        return saved;
    }

    public PaqueteUserReview updatePaqueteUserReview(Long id, PaqueteUserReviewCreateUpdateDTO paqueteUserReviewDTO) {
        PaqueteUserReview existingReview = this.paqueteUserReviewRepository.findById(id).orElse(null);
        if (existingReview == null) {
            throw new IllegalArgumentException("El review no existe");
        }
        
        // Validate rating is between 0 and 5
        if(paqueteUserReviewDTO.getRating() < 0 || paqueteUserReviewDTO.getRating() > 5) {
            throw new IllegalArgumentException("El rating debe estar entre 0 y 5");
        }
        
        existingReview.setComentario(paqueteUserReviewDTO.getComentario());
        existingReview.setRating(paqueteUserReviewDTO.getRating());
        return this.paqueteUserReviewRepository.save(existingReview);
    }

    public void deletePaqueteUserReview(Long id) {
        this.paqueteUserReviewRepository.deleteById(id);
    }

    public int countPaqueteUserReviewsByPaquete(Long paqueteId) {
        return (int) paqueteUserReviewRepository.countByPaqueteId(paqueteId);
    }

    public List<PaqueteUserReview> getPaqueteUserReviewsByPaquete(Long paqueteId, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize);
        return paqueteUserReviewRepository.findByPaqueteId(paqueteId, pageable);
    }

    public PaqueteUserReview getPaqueteUserReviewByPaqueteAndUser(Long paqueteId, Long userId) {
        return paqueteUserReviewRepository.findByPaqueteIdAndUserId(paqueteId, userId).orElse(null);
    }
}
