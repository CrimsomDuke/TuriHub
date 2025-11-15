package com.turihub.backend.components;

import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.EmbeddingStoreIngestor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Service
public class DataIngestor {

    @Autowired
    private EmbeddingStore<TextSegment> embeddingStore;

    @Autowired
    private EmbeddingModel embeddingModel;

    @Value("${context.files.dir}")
    private String contextDir;

    public void ingestData() throws Exception {
        System.out.println("Starting Data Ingestor...");

        File documentsDir = Paths.get(contextDir).toFile();
        if (!documentsDir.exists() || !documentsDir.isDirectory()) {
            System.out.println("Context directory does not exist or is not a directory: " + contextDir);
            return;
        }

        File[] files = documentsDir.listFiles((f) -> f.isFile() && f.getName().endsWith(".md"));
        if (files == null || files.length == 0) {
            System.out.println("No text files found in: " + contextDir);
            return;
        }

        List<Document> documents = new ArrayList<>();

        int chunkSize = 300; // characters per segment
        for (File file : files) {
            String content = Files.readString(file.toPath());

            // split file into chunks manually
            for (int i = 0; i < content.length(); i += chunkSize) {
                int end = Math.min(content.length(), i + chunkSize);
                String chunk = content.substring(i, end);

                Document doc = Document.from(chunk);

                documents.add(doc);
            }
        }

        // Ingest all documents into the embedding store
        EmbeddingStoreIngestor ingestor = EmbeddingStoreIngestor.builder()
                .embeddingModel(embeddingModel)
                .embeddingStore(embeddingStore)
                .build();

        ingestor.ingest(documents);

        System.out.println("Finished Data Ingestor. Ingested " + documents.size() + " document segments.");

    }
}
