package com.turihub.backend.services.media;

import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.models.media.PaqueteFoto;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.media.PaqueteFotoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class PaqueteFotoService {
    private final PaqueteFotoRepository paqueteFotoRepository;
    private final FileService fileService;

    @Autowired
    public PaqueteFotoService(PaqueteFotoRepository paqueteFotoRepository, FileService fileService) {
        this.paqueteFotoRepository = paqueteFotoRepository;
        this.fileService = fileService;
    }

    public List<PaqueteFoto> saveFotos(Paquete paquete, MultipartFile[] imagenes) throws IOException {
        List<PaqueteFoto> fotos = new ArrayList<>();
        if (imagenes != null) {
            for (MultipartFile imagen : imagenes) {
                String filename = GlobalValues.MEDIA_FOLDER_PREFIX + fileService.saveFile(imagen);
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

    public void deleteFotosByIds(List<Long> ids){
        List<PaqueteFoto> fotos = paqueteFotoRepository.findByListIds(ids);
        for(PaqueteFoto foto : fotos){
            fileService.deleteFile(foto.getImagePath());
        }
        paqueteFotoRepository.deleteAll(fotos);
    }
}
