package com.turihub.backend.controllers.solicitudes;

import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.pojos.SearchQuery;
import com.turihub.backend.dtos.solicitudes.SolicitudCancelacionPaqueteCreateDTO;
import com.turihub.backend.dtos.solicitudes.SolicitudCancelacionPaqueteDTO;
import com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete;
import com.turihub.backend.services.solicitudes.SolicitudCancelacionPaqueteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/solicitudes-cancelacion-paquete")
@Tag(name = "Solicitudes de Cancelación de Paquete", description = "Endpoints para gestionar solicitudes de cancelación de paquetes")
public class SolicitudCancelacionPaqueteController {
    @Autowired
    private SolicitudCancelacionPaqueteService solicitudService;
    @Autowired
    private ModelMapper modelMapper;

    @GetMapping("/all")
    public PagedResponse<SolicitudCancelacionPaqueteDTO> searchSolicitudes(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<SolicitudCancelacionPaqueteDTO> result = new PagedResponse<>();
        try {
            SearchQuery query = new SearchQuery();
            query.page = page;
            query.pageSize = pageSize;
            long totalItems = solicitudService.countAllSolicitudes();
            List<SolicitudCancelacionPaquete> solicitudes = solicitudService.getAllSolicitudes(query);
            List<SolicitudCancelacionPaqueteDTO> dtos = solicitudes.stream()
                .map(s -> modelMapper.map(s, SolicitudCancelacionPaqueteDTO.class))
                .collect(Collectors.toList());
            result.setContent(dtos);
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

    @GetMapping("/{id}")
    public StandardResult<SolicitudCancelacionPaqueteDTO> getSolicitudById(@PathVariable Long id) {
        StandardResult<SolicitudCancelacionPaqueteDTO> result = new StandardResult<>();
        try {
            SolicitudCancelacionPaquete solicitud = solicitudService.getSolicitudById(id);
            if (solicitud == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró la solicitud de cancelación de paquete");
                return result;
            }
            SolicitudCancelacionPaqueteDTO dto = modelMapper.map(solicitud, SolicitudCancelacionPaqueteDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @PostMapping
    public StandardResult<SolicitudCancelacionPaqueteDTO> create(@RequestBody SolicitudCancelacionPaqueteCreateDTO dto) {
        StandardResult<SolicitudCancelacionPaqueteDTO> result = new StandardResult<>();
        try {
            SolicitudCancelacionPaquete saved = solicitudService.createSolicitud(dto);
            SolicitudCancelacionPaqueteDTO solicitudDTO = modelMapper.map(saved, SolicitudCancelacionPaqueteDTO.class);
            result.setData(solicitudDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
    @PostMapping("/{id}/accept")
    public StandardResult<SolicitudCancelacionPaqueteDTO> acceptSolicitud(@PathVariable Long id) {
            StandardResult<SolicitudCancelacionPaqueteDTO> result = new StandardResult<>();
            try {
                SolicitudCancelacionPaquete accepted = solicitudService.acceptSolicitud(id);
                if (accepted == null) {
                    result.setSuccess(false);
                    result.setErrorMessage("No se encontró la solicitud de cancelación de paquete");
                    return result;
                }
                SolicitudCancelacionPaqueteDTO solicitudDTO = modelMapper.map(accepted, SolicitudCancelacionPaqueteDTO.class);
                result.setData(solicitudDTO);
                result.setSuccess(true);
            } catch (Exception ex) {
                result.setSuccess(false);
                result.setErrorMessage(ex.getMessage());
            }
            return result;
        }

    @PostMapping("/{id}/reject")
    public StandardResult<SolicitudCancelacionPaqueteDTO> rejectSolicitud(@PathVariable Long id) {
        StandardResult<SolicitudCancelacionPaqueteDTO> result = new StandardResult<>();
        try {
            SolicitudCancelacionPaquete rejected = solicitudService.rejectSolicitud(id);
            if (rejected == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró la solicitud de cancelación de paquete");
                return result;
            }
            SolicitudCancelacionPaqueteDTO solicitudDTO = modelMapper.map(rejected, SolicitudCancelacionPaqueteDTO.class);
            result.setData(solicitudDTO);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }
}
