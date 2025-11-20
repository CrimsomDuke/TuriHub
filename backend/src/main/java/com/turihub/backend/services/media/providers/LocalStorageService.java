package com.turihub.backend.services.media.providers;

import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.interfaces.services.IStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;


public class LocalStorageService implements IStorageService {
    @Value("${media.path}")
    private String mediaPath;

    /**
     * RETURNS THE SAVED FILENAME
     * */
    public String saveFile(MultipartFile file) throws IOException {
        String extension = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID().toString() + (extension != null ? "." + extension : "");
        Path dirPath = Paths.get(mediaPath);
        if (!Files.exists(dirPath)) {
            Files.createDirectories(dirPath);
        }
        Path filePath = dirPath.resolve(filename);
        file.transferTo(filePath.toFile());
        //returns /media/filename.ext
        return GlobalValues.MEDIA_FOLDER_PREFIX + filename;
    }

    public boolean deleteFile(String filePath) {
        String realPath = filePath.replace(GlobalValues.MEDIA_FOLDER_PREFIX, mediaPath);
        File file = new File(realPath);
        if (file.exists()) {
          return file.delete();
        }

        return false;
    }

    public String getPublicFilenameFromUrl(String url) {

        if (url == null || url.isEmpty()) {
            return null;
        }
        String realPath = url.replace(GlobalValues.MEDIA_FOLDER_PREFIX, mediaPath);
        return new File(realPath).getName();
    }

    private String getExtension(String filename) {
        if (filename == null) return null;
        int dotIndex = filename.lastIndexOf('.');
        return (dotIndex >= 0) ? filename.substring(dotIndex + 1) : null;
    }
}
