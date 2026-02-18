package com.asymmetrix.grc;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EntityScan(basePackages = {
	    "com.asymmetrix.grc.agex.entity",
	    "com.asymmetrix.grc.common.aspect.entity"
	})
public class AgexApplication {
	
	
	public static void main(String[] args) {
		SpringApplication.run(AgexApplication.class, args);
			
	}

}
