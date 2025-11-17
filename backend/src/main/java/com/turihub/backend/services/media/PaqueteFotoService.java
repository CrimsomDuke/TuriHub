package com.turihub.backend.services.media;

import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.interfaces.services.IStorageService;
import com.turihub.backend.models.media.PaqueteFoto;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.media.PaqueteFotoRepository;
import com.turihub.backend.services.media.providers.LocalStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class PaqueteFotoService {

    @Value("${media.path}")
    private String mediaPath;


    private final PaqueteFotoRepository paqueteFotoRepository;
    private final IStorageService storageService;

    @Autowired
    public PaqueteFotoService(PaqueteFotoRepository paqueteFotoRepository, IStorageService storageService) {
        this.paqueteFotoRepository = paqueteFotoRepository;
        this.storageService = storageService;
    }

    public List<PaqueteFoto> saveFotos(Paquete paquete, MultipartFile[] imagenes) throws IOException {
        List<PaqueteFoto> fotos = new ArrayList<>();
        if (imagenes != null) {
            for (MultipartFile imagen : imagenes) {
                String filename =  storageService.saveFile(imagen);
                PaqueteFoto foto = new PaqueteFoto();
                foto.setPaquete(paquete);
                foto.setImagePath(filename);
                fotos.add(paqueteFotoRepository.save(foto));
            }
        }
        return fotos;
    }

    public List<PaqueteFoto> getFotosByPaqueteId(Long paquete_id) {
        return paqueteFotoRepository.findByPaqueteId(paquete_id);
    }

    public void deleteFotosByIds(List<Long> ids) throws IOException {
        List<PaqueteFoto> fotos = paqueteFotoRepository.findByListIds(ids);
        for(PaqueteFoto foto : fotos){
            String path = foto.getImagePath();
            storageService.deleteFile(path);
        }
        paqueteFotoRepository.deleteAll(fotos);
    }
}
