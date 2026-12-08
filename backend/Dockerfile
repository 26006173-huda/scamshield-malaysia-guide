FROM eclipse-temurin:21-jdk
WORKDIR /app
COPY . .
RUN javac ScamChecker.java
EXPOSE 8080
CMD ["java", "ScamChecker"]
