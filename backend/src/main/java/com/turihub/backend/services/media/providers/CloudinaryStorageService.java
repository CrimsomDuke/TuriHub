package com.turihub.backend.services.media.providers;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.turihub.backend.globals.GlobalValues;
import com.turihub.backend.interfaces.services.IStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.Map;

public class CloudinaryStorageService implements IStorageService {

    private final Cloudinary cloudinary;

    private String PRESET_NAME = "turihub_preset";

    @Autowired
    public CloudinaryStorageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    @Override
    public String saveFile(MultipartFile file) throws IOException {
        Map uploadResult = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap("upload_preset", PRESET_NAME)
        );
        return uploadResult.get("secure_url").toString();
    }

    @Override
    public boolean deleteFile(String imageUrl) throws IOException {
        String publicId = getPublicFilenameFromUrl(imageUrl);
        //remove extension from publicId
        int dotIndex = publicId.lastIndexOf('.');
        if (dotIndex != -1) {
            publicId = publicId.substring(0, dotIndex);
        }

        // Si la extracción fue exitosa (publicId no es null/vacío)
        if (publicId != null && !publicId.isEmpty()) {
            Map result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            // Cloudinary devuelve "ok" si la eliminación fue exitosa
            return "ok".equals(result.get("result"));
        }

        // Si no se pudo extraer el publicId, asumimos que no se puede eliminar.
        return false;
    }

    public String getPublicFilenameFromUrl(String url) {

        if (url == null || url.isEmpty()) {
            return null;
        }

        String filename = url.substring(url.lastIndexOf('/') + 1);
        return filename;
    }

    /**
     * Extrae el Public ID de una URL de Cloudinary.
     * La URL debe tener el formato estándar (con /upload/ o /private/ o /authenticated/).
     * @param url La URL completa de Cloudinary.
     * @return El Public ID del asset, o null si no se puede extraer.
     */
    private String extractPublicIdFromUrl(String url) {
        if (url == null || url.isEmpty()) {
            return null;
        }

        // El separador que precede al public ID es generalmente "upload/" o "private/" etc.
        // Usamos 'upload/' como marcador común.
        String marker = "/upload/";
        int markerIndex = url.indexOf(marker);

        if (markerIndex != -1) {
            // Obtenemos la parte de la URL después de "/upload/"
            String path = url.substring(markerIndex + marker.length());

            // La parte que contiene el public ID y el nombre del archivo es después de la versión (v...)
            // Ejemplo: v1600000000/folder/image.jpg

            // Buscamos la barra después del número de versión (e.g., /v1600000000/)
            int versionIndex = path.indexOf("/v");
            if (versionIndex != -1) {
                // Buscamos la primera barra '/' después del marcador de versión.
                // Esto nos da la subcadena que es 'folder/subfolder/my_image.jpg'
                int firstSlashAfterVersion = path.indexOf("/", versionIndex + 2); // Empezar a buscar después de /v

                if (firstSlashAfterVersion != -1) {
                    String publicIdAndExtension = path.substring(firstSlashAfterVersion + 1);

                    // Eliminamos la extensión del archivo (ej: .jpg, .png)
                    int dotIndex = publicIdAndExtension.lastIndexOf('.');
                    if (dotIndex != -1) {
                        // Devolvemos el public ID sin la extensión
                        return publicIdAndExtension.substring(0, dotIndex);
                    } else {
                        // Si no tiene extensión (raro, pero posible), se devuelve tal cual.
                        return publicIdAndExtension;
                    }
                }
            }
        }
        return null;
    }
}
