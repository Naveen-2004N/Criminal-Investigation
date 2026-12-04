package com.crimesight;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CrimeSightApplication {

    public static void main(String[] args) {
        SpringApplication.run(CrimeSightApplication.class, args);
    }
}
