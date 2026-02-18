package com.asymmetrix.grc.agex.controller;

import com.asymmetrix.grc.agex.dto.RaResidualRiskRequestDto;
import com.asymmetrix.grc.agex.dto.RaResidualRiskResponseDto;
import com.asymmetrix.grc.agex.entity.RaResidualRisk;
import com.asymmetrix.grc.agex.repository.RaResidualRiskRepository;
import com.asymmetrix.grc.agex.repository.RaRiskDetailsRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/residual-risk")
public class RaResidualRiskController {

    private final RaResidualRiskRepository repository;
    private final RaRiskDetailsRepository riskDetailsRepository;

    public RaResidualRiskController(RaResidualRiskRepository repository,RaRiskDetailsRepository riskDetailsRepository) {
        this.repository = repository;
        this.riskDetailsRepository = riskDetailsRepository;
    }

    @PostMapping
    public ResponseEntity<?> createOrUpdate(@RequestBody RaResidualRiskRequestDto dto) {
        if (dto.getRaRiskDetailsSNo() == null) {
            return ResponseEntity.badRequest().body("raRiskDetailsSNo is required");
        }

        Optional<RaResidualRisk> existingOpt = repository.findByRaRiskDetailsSNo(dto.getRaRiskDetailsSNo());
        RaResidualRisk entity;
        LocalDateTime now = LocalDateTime.now();
        if (existingOpt.isPresent()) {
            // update
            entity = existingOpt.get();
            entity.setRaSNo(dto.getRaSNo());
            entity.setRiskAssessmentId(dto.getRiskAssessmentId());
            entity.setKeyControlLevel(dto.getKeyControlLevel());
            entity.setKeyControlScore(dto.getKeyControlScore());
            entity.setResidualRiskRating(dto.getResidualRiskRating());
            entity.setResidualRiskScore(dto.getResidualRiskScore());
            entity.setKeyControls(dto.getKeyControls());
            entity.setRemarks(dto.getRemarks());
            entity.setUpdatedBy(dto.getCreatedBy());
            entity.setUpdatedDate(now);
            RaResidualRisk saved = repository.save(entity);
            return ResponseEntity.ok(toResponseDto(saved));
        } else {
            // create
            entity = RaResidualRisk.builder()
                    .raRiskDetailsSNo(dto.getRaRiskDetailsSNo())
                    .raSNo(dto.getRaSNo())
                    .riskAssessmentId(dto.getRiskAssessmentId())
                    .keyControlLevel(dto.getKeyControlLevel())
                    .keyControlScore(dto.getKeyControlScore())
                    .residualRiskRating(dto.getResidualRiskRating())
                    .residualRiskScore(dto.getResidualRiskScore())
                    .keyControls(dto.getKeyControls())
                    .remarks(dto.getRemarks())
                    .createdBy(dto.getCreatedBy())
                    .createdDate(now)
                    .build();  
         // ✅ UPDATE Residual Risk STATUS
            riskDetailsRepository.findById(dto.getRaRiskDetailsSNo())
                    .ifPresent(riskDetails -> {
                        riskDetails.setStatus("Residual Risk Saved");
                        riskDetails.setUpdatedBy(dto.getCreatedBy());
                        riskDetails.setUpdatedDate(now);
                        riskDetailsRepository.save(riskDetails);
                    });
            RaResidualRisk saved = repository.save(entity);
            return new ResponseEntity<>(toResponseDto(saved), HttpStatus.CREATED);
        }
    }

    @GetMapping("/{raRiskDetailsSNo}")
    public ResponseEntity<?> getByRaRiskDetailsSNo(@PathVariable Integer raRiskDetailsSNo) {
        Optional<RaResidualRisk> existing = repository.findByRaRiskDetailsSNo(raRiskDetailsSNo);
        if (!existing.isPresent()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toResponseDto(existing.get()));
    }

    private RaResidualRiskResponseDto toResponseDto(RaResidualRisk r) {
        RaResidualRiskResponseDto dto = new RaResidualRiskResponseDto();
        dto.setSNo(r.getSNo());
        dto.setRaRiskDetailsSNo(r.getRaRiskDetailsSNo());
        dto.setRaSNo(r.getRaSNo());
        dto.setRiskAssessmentId(r.getRiskAssessmentId());
        dto.setKeyControlLevel(r.getKeyControlLevel());
        dto.setKeyControlScore(r.getKeyControlScore());
        dto.setResidualRiskRating(r.getResidualRiskRating());
        dto.setResidualRiskScore(r.getResidualRiskScore());
        dto.setKeyControls(r.getKeyControls());
        dto.setRemarks(r.getRemarks());
        dto.setCreatedBy(r.getCreatedBy());
        dto.setCreatedDate(r.getCreatedDate());
        dto.setUpdatedBy(r.getUpdatedBy());
        dto.setUpdatedDate(r.getUpdatedDate());
        return dto;
    }
}