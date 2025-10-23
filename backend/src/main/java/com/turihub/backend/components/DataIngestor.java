package com.turihub.backend.components;

import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.TextDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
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
import java.nio.file.Paths;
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
        if(!documentsDir.exists()){
            System.out.println("Context directory does not exist: " + contextDir);
            return;
        }

        List<Document> documents = FileSystemDocumentLoader.loadDocuments(
                documentsDir.getAbsolutePath(),
                new TextDocumentParser()
        ).subList(0, 1);

        EmbeddingStoreIngestor ingestor = EmbeddingStoreIngestor.builder()
                .documentSplitter(DocumentSplitters.recursive(300, 0))
                .embeddingModel(embeddingModel)
                .embeddingStore(embeddingStore)
                .build();

        //ingestor.ingest(documents);
        System.out.println("Finished Data Ingestor...");
    }
}
