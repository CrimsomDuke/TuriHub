# --------------------------------------------------------------------------
# Stage 1: The Builder (Compiles the application)
# --------------------------------------------------------------------------
# Use a full Maven image which includes JDK and the build tools
FROM maven:3.9.6-openjdk-19 AS build

WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline

COPY src ./src

# Build the project, creating the JAR file in /app/target/
RUN mvn clean package -DskipTests

# --------------------------------------------------------------------------
# Stage 2: The Runner (Runs the final JAR file)
# --------------------------------------------------------------------------
# Use a minimal JRE image, which is much smaller than the Maven image
FROM eclipse-temurin:19-jre-jammy

WORKDIR /backend

COPY --from=build /app/target/*.jar backend.jar

EXPOSE 5000

ENTRYPOINT ["java", "-jar", "backend.jar"]