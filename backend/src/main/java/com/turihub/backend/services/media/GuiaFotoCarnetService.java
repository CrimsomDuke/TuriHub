package com.turihub.backend.services.media;

import com.turihub.backend.models.media.GuiaFotoCarnet;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.repositories.media.GuiaFotoCarnetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class GuiaFotoCarnetService {
    private final FileService fileService;
    private final GuiaFotoCarnetRepository guiaFotoCarnetRepository;

    @Autowired
    public GuiaFotoCarnetService(FileService fileService, GuiaFotoCarnetRepository guiaFotoCarnetRepository) {
        this.fileService = fileService;
        this.guiaFotoCarnetRepository = guiaFotoCarnetRepository;
    }

    public GuiaFotoCarnet saveFotos(Guia guia, MultipartFile[] files) throws IOException {
        if(files.length != 2){
            throw new IllegalArgumentException("Se requieren exactamente dos archivos: anverso y reverso.");
        }

        String fotoAnversoPath = fileService.saveFile(files[0]);
        String fotoReversoPath = fileService.saveFile(files[1]);

        GuiaFotoCarnet guiaFotoCarnet = new GuiaFotoCarnet();
        guiaFotoCarnet.setGuia(guia);
        guiaFotoCarnet.setFotoAnversoPath(fotoAnversoPath);
        guiaFotoCarnet.setFotoReversoPath(fotoReversoPath);

        return guiaFotoCarnetRepository.save(guiaFotoCarnet);
    }

    public GuiaFotoCarnet getFotosByGuiaId(Long guiaId) {
        return guiaFotoCarnetRepository.findById(guiaId).orElse(null);
    }
}
