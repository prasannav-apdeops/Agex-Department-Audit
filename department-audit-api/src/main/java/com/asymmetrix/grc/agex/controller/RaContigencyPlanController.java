package com.asymmetrix.grc.agex.controller;

import com.asymmetrix.grc.agex.dto.RaContigencyPlanRequestDto;
import com.asymmetrix.grc.agex.dto.RaContigencyPlanResponseDto;
import com.asymmetrix.grc.agex.entity.RaContigencyPlan;
import com.asymmetrix.grc.agex.repository.RaContigencyPlanRepository;
import com.asymmetrix.grc.agex.repository.RaRiskDetailsRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/contigency-plan")
public class RaContigencyPlanController {

    private final RaContigencyPlanRepository repository;
    private final RaRiskDetailsRepository riskDetailsRepository;

    public RaContigencyPlanController(RaContigencyPlanRepository repository,RaRiskDetailsRepository riskDetailsRepository) {
        this.repository = repository;
        this.riskDetailsRepository = riskDetailsRepository;
    }

    @PostMapping
    public ResponseEntity<RaContigencyPlanResponseDto> upsert(@RequestBody RaContigencyPlanRequestDto dto) {
        if (dto.getRaRiskDetailsSNo() == null) {
            return ResponseEntity.badRequest().build();
        }

        Optional<RaContigencyPlan> existingOpt = repository.findByRaRiskDetailsSNo(dto.getRaRiskDetailsSNo());
        RaContigencyPlan entity;
        LocalDateTime now = LocalDateTime.now();
        if (existingOpt.isPresent()) {
            // update existing
            entity = existingOpt.get();
            entity.setRaSNo(dto.getRaSNo());
            entity.setRiskAssessmentId(dto.getRiskAssessmentId());
            entity.setContigencyPlan(dto.getContigencyPlan());
            entity.setRiskOwnerId(dto.getRiskOwnerId());
            entity.setRiskOwnerName(dto.getRiskOwnerName());
            entity.setDueDate(dto.getDueDate());
            entity.setRemarks(dto.getRemarks());
            entity.setUpdatedBy(dto.getCreatedBy());
            entity.setUpdatedDate(now);    
        } else {
            // create new
            entity = RaContigencyPlan.builder()
                    .raRiskDetailsSNo(dto.getRaRiskDetailsSNo())
                    .raSNo(dto.getRaSNo())
                    .riskAssessmentId(dto.getRiskAssessmentId())
                    .contigencyPlan(dto.getContigencyPlan())
                    .riskOwnerId(dto.getRiskOwnerId())
                    .riskOwnerName(dto.getRiskOwnerName())
                    .dueDate(dto.getDueDate())
                    .remarks(dto.getRemarks())
                    .createdBy(dto.getCreatedBy())
                    .createdDate(now)
                    .build();
         // ✅ UPDATE Contigency STATUS
            riskDetailsRepository.findById(dto.getRaRiskDetailsSNo())
                    .ifPresent(riskDetails -> {
                        riskDetails.setStatus("Contingency Plan saved");
                        riskDetails.setUpdatedBy(dto.getCreatedBy());
                        riskDetails.setUpdatedDate(now);
                        riskDetailsRepository.save(riskDetails);
                    });
        }        
        
        RaContigencyPlan saved = repository.save(entity);
        return ResponseEntity.status(existingOpt.isPresent() ? HttpStatus.OK : HttpStatus.CREATED).body(toDto(saved));
    }

    @GetMapping("/details/{raRiskDetailsSNo}")
    public ResponseEntity<RaContigencyPlanResponseDto> getByRaRiskDetailsSNo(@PathVariable Integer raRiskDetailsSNo) {
        Optional<RaContigencyPlan> existingOpt = repository.findByRaRiskDetailsSNo(raRiskDetailsSNo);
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toDto(existingOpt.get()));
    }

    private RaContigencyPlanResponseDto toDto(RaContigencyPlan e) {
        RaContigencyPlanResponseDto r = new RaContigencyPlanResponseDto();
        r.setSNo(e.getSNo());
        r.setRaRiskDetailsSNo(e.getRaRiskDetailsSNo());
        r.setRaSNo(e.getRaSNo());
        r.setRiskAssessmentId(e.getRiskAssessmentId());
        r.setContigencyPlan(e.getContigencyPlan());
        r.setRiskOwnerId(e.getRiskOwnerId());
        r.setRiskOwnerName(e.getRiskOwnerName());
        r.setDueDate(e.getDueDate());
        r.setRemarks(e.getRemarks());
        r.setCreatedBy(e.getCreatedBy());
        r.setCreatedDate(e.getCreatedDate());
        r.setUpdatedBy(e.getUpdatedBy());
        r.setUpdatedDate(e.getUpdatedDate());
        return r;
    }
}
