package com.turihub.backend.dtos.paquetes;

import com.turihub.backend.dtos.classifiers.localizacion.LocalizacionDTO;
import com.turihub.backend.dtos.users.guia.GuiaDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaqueteDTO {

    public Long id;
    public String titulo;
    public String descripcion;
    public String referencia;
    public String fechaInicio;
    public String fechaFin;
    public float precio;
    public int limitePersonas;
    public boolean incluyeTransporte;
    public boolean incluyeComida;
    public boolean incluyeHospedaje;
    public Long guiaId;
    public GuiaDTO guia;
    public String tipoTurismo;
    public Long localizacionId;
    public LocalizacionDTO localizacion;
    public String monedaCodigo;
    public String estadoPaquete;

    public static PaqueteDTO fromModel(com.turihub.backend.models.paquetes.Paquete paquete) {
        PaqueteDTO dto = new PaqueteDTO();
        dto.id = paquete.getId();
        dto.titulo = paquete.getTitulo();
        dto.descripcion = paquete.getDescripcion();
        dto.referencia = paquete.getReferencia();
        dto.fechaInicio = paquete.getFechaInicio().toString();
        dto.fechaFin = paquete.getFechaFin().toString();
        dto.precio = paquete.getPrecio();
        dto.limitePersonas = paquete.getLimitePersonas();
        dto.guiaId = paquete.getGuiaId();
        if (paquete.getGuia() != null) {
            dto.guia = GuiaDTO.fromModel(paquete.getGuia());
        }
        if (paquete.getTipoTurismo() != null) {
            dto.tipoTurismo = paquete.getTipoTurismo().getNombre();
        }
        dto.localizacionId = paquete.getLocalizacionId();
        if (paquete.getLocalizacion() != null) {
            dto.localizacion = LocalizacionDTO.fromModel(paquete.getLocalizacion());
        }
        if (paquete.getMoneda() != null) {
            dto.monedaCodigo = paquete.getMoneda().getCodigo();
        }
        if (paquete.getEstadoNombre() != null) {
            dto.estadoPaquete = paquete.getEstadoNombre();
        }
        return dto;
    }
}
