package com.turihub.backend.configurations;

import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import dev.langchain4j.model.openai.OpenAiEmbeddingModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.content.retriever.EmbeddingStoreContentRetriever;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import dev.langchain4j.store.embedding.qdrant.QdrantEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LanguageModelConfiguration {

    @Value("${openai.api.key}")
    private String openAIApiKey;

    @Value("${qdrant.cloud.host}")
    private String qdrantCloudHost;

    @Value("${qdrant.cloud.api.key}")
    private String qdrantCloudApiKey;

    @Value("${qdrant.cloud.collection.name}")
    private String qdrantCollectionName;

    @Bean
    public EmbeddingModel embeddingModel(){
        return OpenAiEmbeddingModel.builder()
                .apiKey(openAIApiKey)
                .modelName("text-embedding-3-small")
                .dimensions(512)
                .build();
    }

    @Bean
    public ChatLanguageModel chatLanguageModel() {
        return OpenAiChatModel.builder()
                .apiKey(openAIApiKey)
                .modelName("gpt-5-nano")
                .temperature(1.0)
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
                .maxResults(2)
                .build();
    }

}
