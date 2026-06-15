package com.turihub.backend.dtos.gamificacion;

import com.turihub.backend.models.gamificacion.PuntajeUsuario;
import com.turihub.backend.models.users.User;

public class RankingEntryDTO {

    private int posicion;
    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private int puntos;

    public RankingEntryDTO() {
    }

    public static RankingEntryDTO fromPuntaje(PuntajeUsuario puntaje, int posicion) {
        User user = puntaje.getUser();
        RankingEntryDTO dto = new RankingEntryDTO();
        dto.setPosicion(posicion);
        dto.setUserId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setPuntos(puntaje.getPuntosTotales());
        return dto;
    }

    public int getPosicion() { return posicion; }
    public void setPosicion(int posicion) { this.posicion = posicion; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public int getPuntos() { return puntos; }
    public void setPuntos(int puntos) { this.puntos = puntos; }
}
