package com.turihub.backend.configurations;

import com.google.cloud.aiplatform.v1beta1.NearestNeighborQuery;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.googleai.GoogleAiEmbeddingModel;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import dev.langchain4j.rag.RetrievalAugmentor;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.content.retriever.EmbeddingStoreContentRetriever;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.qdrant.QdrantEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LanguageModelConfiguration {

    @Value("${google.project.id}")
    private String googleProjectId;

    @Value("${google.project.location}")
    private String googleProjectLocation;

    @Value("${qdrant.cloud.host}")
    private String qdrantCloudHost;

    @Value("${qdrant.cloud.api.key}")
    private String qdrantCloudApiKey;

    @Value("${qdrant.cloud.collection.name}")
    private String qdrantCollectionName;

    @Value("${google.api.key}")
    private String googleApiKey;

    @Bean
    public EmbeddingModel embeddingModel(){
        return GoogleAiEmbeddingModel.builder()
                .apiKey(googleApiKey)
                .modelName("text-embedding-004") // Or another available embedding model like textembedding-gecko
                .build();
    }

    @Bean
    public ChatLanguageModel chatLanguageModel() {
        return GoogleAiGeminiChatModel.builder()
                .apiKey(googleApiKey)
                .modelName("gemini-2.5-flash") // Or another available Gemini model
                .temperature(1.0)
                .maxOutputTokens(1024)
                .topP(0.92)
                .topK(40)
                .build();
    }

    @Bean
    public EmbeddingStore<TextSegment> embeddingStore() {
        return QdrantEmbeddingStore.builder()
                .collectionName(qdrantCollectionName) // Or your preferred name
                .host(qdrantCloudHost)
                .port(6334)        // Default gRPC port for Qdrant
                .useTls(true)      // Required for cloud connections
                .apiKey(qdrantCloudApiKey)
                .build();
    }

    @Bean
    public ContentRetriever contentRetriever(EmbeddingStore<TextSegment> embeddingStore, EmbeddingModel embeddingModel) {
        return EmbeddingStoreContentRetriever.builder()
                .embeddingStore(embeddingStore)
                .embeddingModel(embeddingModel)
                .maxResults(5)
                .build();
    }

}
