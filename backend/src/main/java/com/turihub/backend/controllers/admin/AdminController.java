package com.turihub.backend.controllers.admin;

import com.turihub.backend.components.DataIngestor;
import com.turihub.backend.dtos.pojos.StandardResult;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.Console;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DataIngestor dataIngestor;

    @Value("${admin.code}")
    private String adminCode;

    @Autowired
    public AdminController(DataIngestor dataIngestor) {
        this.dataIngestor = dataIngestor;
    }

    @PostMapping("/ingest-data")
    @Operation(summary = "Ingest data into the system (Admin only)")
    public StandardResult<String> ingestData(@RequestParam("code") String code){
        StandardResult<String> result = new StandardResult<>();
        try{
            System.out.println("Admin code provided: " + adminCode);
            if(!adminCode.equals(code)){
                throw new Exception("Unauthorized: Invalid admin code.");
            }
            dataIngestor.ingestData();
            result.setSuccess(true);
            result.setData("Data ingestion completed successfully.");
        }catch (Exception ex){
            result.setSuccess(false);
            result.setErrorMessage("Data ingestion failed: " + ex.getMessage());
        }
        return result;
    }

}
