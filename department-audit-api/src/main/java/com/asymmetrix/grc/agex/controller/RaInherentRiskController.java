package com.asymmetrix.grc.agex.controller;

import com.asymmetrix.grc.agex.dto.InherentRiskRequestDto;
import com.asymmetrix.grc.agex.dto.InherentRiskResponseDto;
import com.asymmetrix.grc.agex.entity.RaInherentRisk;
import com.asymmetrix.grc.agex.repository.RaInherentRiskRepository;
import com.asymmetrix.grc.agex.repository.RaRiskDetailsRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/inherent-risk")
public class RaInherentRiskController {

    private final RaInherentRiskRepository repository;
    private final RaRiskDetailsRepository riskDetailsRepository;
    

    public RaInherentRiskController(RaInherentRiskRepository repository, RaRiskDetailsRepository riskDetailsRepository) {
        this.repository = repository;
        this.riskDetailsRepository = riskDetailsRepository;
    }

    @PostMapping
    public ResponseEntity<InherentRiskResponseDto> upsert(@RequestBody InherentRiskRequestDto dto) {
        if (dto.getRaRiskDetailsSNo() == null) {
            return ResponseEntity.badRequest().build();
        }

        Optional<RaInherentRisk> existingOpt = repository.findByRaRiskDetailsSNo(dto.getRaRiskDetailsSNo());
        RaInherentRisk entity;
        LocalDateTime now = LocalDateTime.now();
        if (existingOpt.isPresent()) {
            // update existing
            entity = existingOpt.get();
            entity.setRaSNo(dto.getRaSNo());
            entity.setRiskAssessmentId(dto.getRiskAssessmentId());
            entity.setImpactScore(dto.getImpactScore());
            entity.setImpactLabel(dto.getImpactLabel());
            entity.setLikelihoodScore(dto.getLikelihoodScore());
            entity.setLiklihoodLabel(dto.getLiklihoodLabel());
            entity.setInherentRiskScore(dto.getInherentRiskScore());
            entity.setInherentRiskRating(dto.getInherentRiskRating());
            entity.setRemarks(dto.getRemarks());
            entity.setUpdatedBy(dto.getCreatedBy());
            entity.setUpdatedDate(now);
        } else {
            // create new
            entity = RaInherentRisk.builder()
                    .raRiskDetailsSNo(dto.getRaRiskDetailsSNo())
                    .raSNo(dto.getRaSNo())
                    .riskAssessmentId(dto.getRiskAssessmentId())
                    .impactScore(dto.getImpactScore())
                    .impactLabel(dto.getImpactLabel())
                    .likelihoodScore(dto.getLikelihoodScore())
                    .liklihoodLabel(dto.getLiklihoodLabel())
                    .inherentRiskScore(dto.getInherentRiskScore())
                    .inherentRiskRating(dto.getInherentRiskRating())
                    .remarks(dto.getRemarks())
                    .createdBy(dto.getCreatedBy())
                    .createdDate(now)
                    .build();
            // ✅ UPDATE RaRiskDetails STATUS
            riskDetailsRepository.findById(dto.getRaRiskDetailsSNo())
                    .ifPresent(riskDetails -> {
                        riskDetails.setStatus("Inherent Risk Saved");
                        riskDetails.setUpdatedBy(dto.getCreatedBy());
                        riskDetails.setUpdatedDate(now);
                        riskDetailsRepository.save(riskDetails);
                    });
        }
        
        RaInherentRisk saved = repository.save(entity);      
        return ResponseEntity.status(existingOpt.isPresent() ? HttpStatus.OK : HttpStatus.CREATED).body(toDto(saved));
    }

    @GetMapping("/details/{raRiskDetailsSNo}")
    public ResponseEntity<InherentRiskResponseDto> getByRaRiskDetailsSNo(@PathVariable Integer raRiskDetailsSNo) {
        Optional<RaInherentRisk> existingOpt = repository.findByRaRiskDetailsSNo(raRiskDetailsSNo);
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toDto(existingOpt.get()));
    }

    private InherentRiskResponseDto toDto(RaInherentRisk e) {
        InherentRiskResponseDto r = new InherentRiskResponseDto();
        r.setSNo(e.getSNo());
        r.setRaRiskDetailsSNo(e.getRaRiskDetailsSNo());
        r.setRaSNo(e.getRaSNo());
        r.setRiskAssessmentId(e.getRiskAssessmentId());
        r.setImpactScore(e.getImpactScore());
        r.setImpactLabel(e.getImpactLabel());
        r.setLikelihoodScore(e.getLikelihoodScore());
        r.setLiklihoodLabel(e.getLiklihoodLabel());
        r.setInherentRiskScore(e.getInherentRiskScore());
        r.setInherentRiskRating(e.getInherentRiskRating());
        r.setRemarks(e.getRemarks());
        r.setCreatedBy(e.getCreatedBy());
        r.setCreatedDate(e.getCreatedDate());
        r.setUpdatedBy(e.getUpdatedBy());
        r.setUpdatedDate(e.getUpdatedDate());
        return r;
    }
}