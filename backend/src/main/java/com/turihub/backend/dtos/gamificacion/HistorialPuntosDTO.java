package com.turihub.backend.dtos.gamificacion;

import com.turihub.backend.models.gamificacion.EventoPuntos;
import com.turihub.backend.models.gamificacion.TipoEventoPuntos;

import java.time.LocalDateTime;

public class HistorialPuntosDTO {

    private int puntos;
    private String descripcion;
    private LocalDateTime fecha;

    public HistorialPuntosDTO() {}

    public static HistorialPuntosDTO fromEvento(EventoPuntos e) {
        HistorialPuntosDTO dto = new HistorialPuntosDTO();
        dto.setPuntos(e.getPuntos());
        dto.setFecha(e.getFecha());
        dto.setDescripcion(describir(e.getTipoEvento()));
        return dto;
    }

    private static String describir(TipoEventoPuntos tipo) {
        return switch (tipo) {
            case RESERVA_CONFIRMADA      -> "Reserva confirmada";
            case RESERVA_GRUPAL_MEDIANA  -> "Reserva grupal (2–4 personas)";
            case RESERVA_GRUPAL_GRANDE   -> "Reserva grupal grande (5+ personas)";
            case PRIMERA_CIUDAD          -> "Primera visita a una nueva ciudad";
            case NUEVO_TIPO_TURISMO      -> "Nuevo tipo de turismo descubierto";
            case RESENA_PUBLICADA        -> "Reseña publicada";
            case RESENA_DETALLADA        -> "Reseña detallada (100+ caracteres)";
            case BONUS_RATING            -> "Calificación otorgada";
            case LOGRO_DESBLOQUEADO      -> "Logro desbloqueado";
        };
    }

    public int getPuntos() { return puntos; }
    public void setPuntos(int puntos) { this.puntos = puntos; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public LocalDateTime getFecha() { return fecha; }
    public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
}
