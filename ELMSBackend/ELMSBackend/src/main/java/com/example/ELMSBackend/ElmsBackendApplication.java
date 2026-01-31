package com.example.ELMSBackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
public class ElmsBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(ElmsBackendApplication.class, args);
	}

}
