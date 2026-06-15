package com.turihub.backend.controllers.gamificacion;

import com.turihub.backend.dtos.gamificacion.*;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.gamificacion.Temporada;
import com.turihub.backend.services.gamificacion.GamificacionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ranking")
@Tag(name = "Ranking", description = "Sistema de ranking y gamificación de TuriHub")
public class RankingController {

    private final GamificacionService gamificacionService;

    public RankingController(GamificacionService gamificacionService) {
        this.gamificacionService = gamificacionService;
    }

    @GetMapping("/temporada-actual")
    @Operation(summary = "Ranking de la temporada activa")
    public StandardResult<List<RankingEntryDTO>> getRankingTemporadaActual(
            @RequestParam(defaultValue = "50") int limit) {
        StandardResult<List<RankingEntryDTO>> result = new StandardResult<>();
        try {
            Temporada temporada = gamificacionService.getTemporadaActiva();
            result.setData(gamificacionService.getRanking(temporada.getId(), limit));
            result.setSuccess(true);
        } catch (Exception e) {
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
        }
        return result;
    }

    @GetMapping("/temporada/{temporadaId}")
    @Operation(summary = "Ranking de una temporada específica")
    public StandardResult<List<RankingEntryDTO>> getRankingPorTemporada(
            @PathVariable Long temporadaId,
            @RequestParam(defaultValue = "50") int limit) {
        StandardResult<List<RankingEntryDTO>> result = new StandardResult<>();
        try {
            result.setData(gamificacionService.getRanking(temporadaId, limit));
            result.setSuccess(true);
        } catch (Exception e) {
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
        }
        return result;
    }

    @GetMapping("/temporadas")
    @Operation(summary = "Listar todas las temporadas")
    public StandardResult<List<TemporadaDTO>> getTemporadas() {
        StandardResult<List<TemporadaDTO>> result = new StandardResult<>();
        result.setData(gamificacionService.getTemporadas());
        result.setSuccess(true);
        return result;
    }

    @GetMapping("/mi-posicion")
    @Operation(summary = "Posición y puntos del usuario en la temporada activa")
    public StandardResult<MiPosicionDTO> getMiPosicion(@RequestParam Long userId) {
        StandardResult<MiPosicionDTO> result = new StandardResult<>();
        try {
            Temporada temporada = gamificacionService.getTemporadaActiva();
            var posicion = gamificacionService.getMiPosicion(userId, temporada.getId());
            if (posicion.isPresent()) {
                result.setData(posicion.get());
                result.setSuccess(true);
            } else {
                result.setSuccess(false);
                result.setErrorMessage("El usuario aún no tiene puntos en esta temporada");
            }
        } catch (Exception e) {
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
        }
        return result;
    }

    @GetMapping("/logros/{userId}")
    @Operation(summary = "Logros desbloqueados y pendientes del usuario")
    public StandardResult<List<LogroDTO>> getLogrosUsuario(@PathVariable Long userId) {
        StandardResult<List<LogroDTO>> result = new StandardResult<>();
        result.setData(gamificacionService.getLogrosUsuario(userId));
        result.setSuccess(true);
        return result;
    }

    @GetMapping("/historial/{userId}")
    @Operation(summary = "Historial de puntos ganados por el usuario")
    public StandardResult<List<HistorialPuntosDTO>> getHistorialPuntos(@PathVariable Long userId) {
        StandardResult<List<HistorialPuntosDTO>> result = new StandardResult<>();
        result.setData(gamificacionService.getHistorialPuntos(userId));
        result.setSuccess(true);
        return result;
    }

    @GetMapping("/paquetes")
    @Operation(summary = "Ranking de paquetes turísticos por popularidad, reservas, valoración o tendencias")
    public StandardResult<List<RankingPaqueteDTO>> getRankingPaquetes(
            @RequestParam(defaultValue = "popularidad") String filtro,
            @RequestParam(defaultValue = "20") int limit) {
        StandardResult<List<RankingPaqueteDTO>> result = new StandardResult<>();
        try {
            result.setData(gamificacionService.getRankingPaquetes(filtro, limit));
            result.setSuccess(true);
        } catch (Exception e) {
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
        }
        return result;
    }
}
