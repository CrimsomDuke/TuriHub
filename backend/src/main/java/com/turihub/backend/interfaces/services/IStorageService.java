package com.turihub.backend.interfaces.services;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface IStorageService {

    String saveFile(MultipartFile file) throws IOException;
    boolean deleteFile(String reference) throws IOException;
    String getPublicFilenameFromUrl(String url);

}
