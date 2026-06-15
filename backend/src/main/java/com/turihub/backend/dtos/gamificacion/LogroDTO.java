package com.turihub.backend.dtos.gamificacion;

import com.turihub.backend.models.gamificacion.Logro;
import com.turihub.backend.models.gamificacion.UsuarioLogro;

import java.time.LocalDateTime;

public class LogroDTO {

    private Long id;
    private String codigo;
    private String nombre;
    private String descripcion;
    private String icono;
    private int puntos;
    private boolean desbloqueado;
    private LocalDateTime fechaDesbloqueo;

    public LogroDTO() {
    }

    public static LogroDTO fromLogro(Logro logro, boolean desbloqueado, LocalDateTime fechaDesbloqueo) {
        LogroDTO dto = new LogroDTO();
        dto.setId(logro.getId());
        dto.setCodigo(logro.getCodigo());
        dto.setNombre(logro.getNombre());
        dto.setDescripcion(logro.getDescripcion());
        dto.setIcono(logro.getIcono());
        dto.setPuntos(logro.getPuntos());
        dto.setDesbloqueado(desbloqueado);
        dto.setFechaDesbloqueo(fechaDesbloqueo);
        return dto;
    }

    public static LogroDTO fromUsuarioLogro(UsuarioLogro usuarioLogro) {
        return fromLogro(usuarioLogro.getLogro(), true, usuarioLogro.getFechaDesbloqueo());
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getIcono() { return icono; }
    public void setIcono(String icono) { this.icono = icono; }

    public int getPuntos() { return puntos; }
    public void setPuntos(int puntos) { this.puntos = puntos; }

    public boolean isDesbloqueado() { return desbloqueado; }
    public void setDesbloqueado(boolean desbloqueado) { this.desbloqueado = desbloqueado; }

    public LocalDateTime getFechaDesbloqueo() { return fechaDesbloqueo; }
    public void setFechaDesbloqueo(LocalDateTime fechaDesbloqueo) { this.fechaDesbloqueo = fechaDesbloqueo; }
}
