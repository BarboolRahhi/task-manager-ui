#!/bin/bash

# Start the MySQL service using Homebrew
echo "Starting MySQL service..."
brew services start mysql

# Check if MySQL service started successfully
if [ $? -eq 0 ]; then
  echo "MySQL service started successfully."
else
  echo "Failed to start MySQL service."
  exit 1
fi

# Path to your Spring Boot JAR file
SPRING_BOOT_JAR="/Users/rahhibarbool/dev/spring boot projects/taskmanager/target/taskmanager-0.0.1-SNAPSHOT.jar"

# Check if the Spring Boot JAR file exists
if [ -f "$SPRING_BOOT_JAR" ]; then
  echo "Starting Spring Boot application..."
  java -jar "$SPRING_BOOT_JAR"
  
  # Check if the Spring Boot application started successfully
  if [ $? -eq 0 ]; then
    echo "Spring Boot application started successfully."
  else
    echo "Failed to start Spring Boot application."
    exit 1
  fi
else
  echo "Spring Boot JAR file not found at $SPRING_BOOT_JAR."
  exit 1
fi
