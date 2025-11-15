FROM eclipse-temurin:19-jre-jammy

WORKDIR /backend

COPY target/*.jar backend.jar

EXPOSE 5000

ENTRYPOINT ["java", "-jar", "backend.jar"]