package com.turihub.backend.services.media;

import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.interfaces.services.IStorageService;
import com.turihub.backend.models.media.GuiaFotoCarnet;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.repositories.media.GuiaFotoCarnetRepository;
import com.turihub.backend.services.media.providers.LocalStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class GuiaFotoCarnetService {
    private final IStorageService storageService;
    private final GuiaFotoCarnetRepository guiaFotoCarnetRepository;

    @Autowired
    public GuiaFotoCarnetService(IStorageService storageService, GuiaFotoCarnetRepository guiaFotoCarnetRepository) {
        this.storageService = storageService;
        this.guiaFotoCarnetRepository = guiaFotoCarnetRepository;
    }

    public GuiaFotoCarnet saveFotos(Guia guia, MultipartFile[] files) throws IOException {
        if(files.length != 2){
            throw new IllegalArgumentException("Se requieren exactamente dos archivos: anverso y reverso.");
        }

        String fotoAnversoFilename = storageService.saveFile(files[0]);
        String fotoReversoFilename = storageService.saveFile(files[1]);

        GuiaFotoCarnet guiaFotoCarnet = new GuiaFotoCarnet();
        guiaFotoCarnet.setGuia(guia);
        guiaFotoCarnet.setFotoAnversoPath(fotoAnversoFilename);
        guiaFotoCarnet.setFotoReversoPath(fotoReversoFilename);

        return guiaFotoCarnetRepository.save(guiaFotoCarnet);
    }

    public GuiaFotoCarnet getFotosByGuiaId(Long guiaId) {
        return guiaFotoCarnetRepository.findById(guiaId).orElse(null);
    }
}
