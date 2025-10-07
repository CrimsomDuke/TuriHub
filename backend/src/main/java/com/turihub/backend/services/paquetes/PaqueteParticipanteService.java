package com.turihub.backend.services.paquetes;

import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesCreateDTO;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.paquetes.PaqueteParticipante;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.paquetes.PaqueteParticipanteRepository;
import com.turihub.backend.services.users.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaqueteParticipanteService {

    private final PaqueteService paqueteService;
    private final PaqueteParticipanteRepository paqueteParticipanteRepository;
    private final UserService userService;

    @Autowired
    public PaqueteParticipanteService(PaqueteParticipanteRepository paqueteParticipanteRepository, PaqueteService paqueteService,
                                      UserService userService) {
        this.paqueteParticipanteRepository = paqueteParticipanteRepository;
        this.paqueteService = paqueteService;
        this.userService = userService;
    }

    public List<PaqueteParticipante> createParticipantes(List<PaqueteParticipantesCreateDTO> participantesDTO) {

        Paquete paquete = paqueteService.getPaqueteById(participantesDTO.get(0).paqueteId);
        if(paquete == null) {
            throw new IllegalArgumentException("Paquete con ID " + participantesDTO.get(0).paqueteId + " no existe.");
        }

        int existingParticipantes = paqueteParticipanteRepository.countByPaqueteId(paquete.getId());
        int newParticipantes = participantesDTO.size();

        if(newParticipantes > paquete.getLimitePersonas()){
            throw new IllegalArgumentException("El numero de participantes excede el limite, total actual: " + existingParticipantes + "/" + paquete.getLimitePersonas());
        }

        User encargadoGrupo = userService.getUserById(participantesDTO.get(0).encargadoGrupoId);
        if(encargadoGrupo == null) {
            throw new IllegalArgumentException("Encargado de grupo con ID " + participantesDTO.get(0).encargadoGrupoId + " no existe.");
        }

        List<PaqueteParticipante> participantes = participantesDTO.stream()
                .map(PaqueteParticipantesCreateDTO::toModel)
                .toList();

        for (PaqueteParticipante p : participantes) {
            p.setPaquete(paquete);
            p.setEncargadoGrupo(encargadoGrupo);
        }

        return paqueteParticipanteRepository.saveAll(participantes);
    }

    public List<PaqueteParticipante> getParticipantesByPaqueteId(Long paqueteId) {
        return paqueteParticipanteRepository.findByPaqueteId(paqueteId);
    }

    public int countParticipantesByPaqueteId(Long paqueteId) {
        return paqueteParticipanteRepository.countByPaqueteId(paqueteId);
    }

}
