package com.asymmetrix.grc.agex.controller;

import com.asymmetrix.grc.agex.dto.*;
import com.asymmetrix.grc.agex.entity.RaContigencyPlan;
import com.asymmetrix.grc.agex.entity.RaInherentRisk;
import com.asymmetrix.grc.agex.entity.RaResidualRisk;
import com.asymmetrix.grc.agex.entity.RaRiskDetails;
import com.asymmetrix.grc.agex.entity.RiskAssessment;
import com.asymmetrix.grc.agex.repository.RaContigencyPlanRepository;
import com.asymmetrix.grc.agex.repository.RaInherentRiskRepository;
import com.asymmetrix.grc.agex.repository.RaResidualRiskRepository;
import com.asymmetrix.grc.agex.repository.RaRiskDetailsRepository;
import com.asymmetrix.grc.agex.repository.RiskAssessmentRepository;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/risk-details")
public class RiskDetailsController {

    private final RaRiskDetailsRepository repository;
    private final RiskAssessmentRepository raRepository;
    private final RaInherentRiskRepository inherentRepo;
    private final RaResidualRiskRepository residualRepo;
    private final RaContigencyPlanRepository contigencyRepo;

    public RiskDetailsController(RaRiskDetailsRepository repository,
                                 RiskAssessmentRepository raRepository,
                                 RaInherentRiskRepository inherentRepo,
                                 RaResidualRiskRepository residualRepo,
                                 RaContigencyPlanRepository contigencyRepo) {
        this.repository = repository;
        this.raRepository = raRepository;
        this.inherentRepo = inherentRepo;
        this.residualRepo = residualRepo;
        this.contigencyRepo = contigencyRepo;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody RiskDetailRequestDto dto) {
        // Check required fields
        if (dto.getRaSNo() == null || dto.getRiskName() == null || dto.getRiskName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("raSNo and riskName are required");
        }

        // Check if a risk with same name (case-insensitive) already exists for the same raSNo
        Optional<RaRiskDetails> exists = repository.findByRaSNoAndRiskNameIgnoreCase(dto.getRaSNo(), dto.getRiskName());
        if (exists.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Risk detail already exists for this RA");
        }

        // default isActive to true when creating if not explicitly provided
        Boolean active = dto.getIsActive();
        if (active == null) active = Boolean.TRUE;

        // generate riskId: AGEX/AUDIT/<financialYear>/R<NNN>
        String financialYear = null;
        if (dto.getRiskAssessmentId() != null) {
            Optional<RiskAssessment> raOpt = raRepository.findAll().stream()
                    .filter(r -> dto.getRiskAssessmentId().equals(r.getRiskAssessmentId()))
                    .findFirst();
            if (raOpt.isPresent()) financialYear = raOpt.get().getFinancialYear();
        }
        if (financialYear == null || financialYear.trim().isEmpty()) {
            // fallback to current year if not found
            financialYear = String.valueOf(LocalDateTime.now().getYear());
        }

        final String fy = financialYear;
        int nextSeq = 1;
        List<RaRiskDetails> byYear = repository.findAll().stream()
                .filter(r -> r.getRiskId() != null && r.getRiskId().startsWith("AGEX/AUDIT/" + fy + "/R"))
                .collect(Collectors.toList());
        if (!byYear.isEmpty()) {
            Optional<Integer> max = byYear.stream()
                    .map(RaRiskDetails::getRiskId)
                    .map(id -> {
                        int idx = id.lastIndexOf('R');
                        if (idx >= 0 && idx + 1 < id.length()) {
                            String num = id.substring(idx + 1);
                            try {
                                return Integer.parseInt(num);
                            } catch (Exception e) {
                                return 0;
                            }
                        }
                        return 0;
                    })
                    .max(Comparator.naturalOrder());
            if (max.isPresent()) nextSeq = max.get() + 1;
        }
        String seqStr = String.format("%03d", nextSeq);
        String generatedRiskId = String.format("AGEX/AUDIT/%s/R%s", fy, seqStr);

        RaRiskDetails entity = RaRiskDetails.builder()
                .raSNo(dto.getRaSNo())
                .riskAssessmentId(dto.getRiskAssessmentId())
                .riskId(generatedRiskId)
                .mainScopeId(dto.getMainScopeId())
                .mainScopeName(dto.getMainScopeName())
                .subScopeId(dto.getSubScopeId())
                .subScopeName(dto.getSubScopeName())
                .riskName(dto.getRiskName())
                .riskDescription(dto.getRiskDescription())
                .riskCategory(dto.getRiskCategory())
                .riskOwnerId(dto.getRiskOwnerId())
                .riskOwnerName(dto.getRiskOwnerName())
                .status(dto.getStatus())
                .isActive(active)
                .createdBy(dto.getCreatedBy())
                .createdDate(LocalDateTime.now())
                .build();

        RaRiskDetails saved = repository.save(entity);
        return new ResponseEntity<>(toResponseDto(saved), HttpStatus.CREATED);
    }

    @PutMapping("/{sNo}")
    public ResponseEntity<?> update(@PathVariable Integer sNo, @RequestBody RiskDetailRequestDto dto) {
        Optional<RaRiskDetails> existingOpt = repository.findById(sNo);
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RaRiskDetails existing = existingOpt.get();
        existing.setRaSNo(dto.getRaSNo());
        existing.setRiskAssessmentId(dto.getRiskAssessmentId());
        // only update riskId if provided (do not overwrite generated id unintentionally)
        if (dto.getRiskId() != null && !dto.getRiskId().trim().isEmpty()) existing.setRiskId(dto.getRiskId());
        existing.setMainScopeId(dto.getMainScopeId());
        existing.setMainScopeName(dto.getMainScopeName());
        existing.setSubScopeId(dto.getSubScopeId());
        existing.setSubScopeName(dto.getSubScopeName());
        existing.setRiskName(dto.getRiskName());
        existing.setRiskDescription(dto.getRiskDescription());
        existing.setRiskCategory(dto.getRiskCategory());
        existing.setRiskOwnerId(dto.getRiskOwnerId());
        existing.setRiskOwnerName(dto.getRiskOwnerName());
        existing.setStatus(dto.getStatus());
        // update isActive only if provided (allow toggling active/inactive)
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());
        existing.setUpdatedBy(dto.getUpdatedBy());
        existing.setUpdatedDate(LocalDateTime.now());

        RaRiskDetails saved = repository.save(existing);
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @GetMapping
    public ResponseEntity<List<RiskDetailResponseDto>> listByRaSNo(@RequestParam Integer raSNo) {
        List<RaRiskDetails> list = repository.findByRaSNo(raSNo);
        List<RiskDetailResponseDto> dtoList = list.stream().map(this::toResponseDto).collect(Collectors.toList());
        return ResponseEntity.ok(dtoList);
    }

    @GetMapping("/download-excel")
    public ResponseEntity<byte[]> downloadExcel(@RequestParam Integer raSNo, @RequestParam String username) {
        try {
            // Get all risk details for the given raSNo
            List<RaRiskDetails> riskDetails = repository.findByRaSNo(raSNo);

            // Create workbook
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("Risk Details");

            // Create styles
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font headerFont = workbook.createFont();
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setVerticalAlignment(VerticalAlignment.CENTER);

            CellStyle titleStyle = workbook.createCellStyle();
            Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 12);
            titleStyle.setFont(titleFont);

            CellStyle wrapStyle = workbook.createCellStyle();
            wrapStyle.setWrapText(true);

            int rowNum = 0;

            // Row 0: Logo placeholder (left) and Export info (right)
            Row logoRow = sheet.createRow(rowNum++);
            Cell logoCell = logoRow.createCell(0);
            logoCell.setCellValue("[LOGO PLACEHOLDER]");
            logoCell.setCellStyle(titleStyle);

            // Export info in top right
            Cell exportByCell = logoRow.createCell(10);
            exportByCell.setCellValue("Exported By: " + username);
            exportByCell.setCellStyle(titleStyle);

            Row dateRow = sheet.createRow(rowNum++);
            Cell exportDateCell = dateRow.createCell(10);
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm:ss");
            exportDateCell.setCellValue("Exported Date: " + now.format(formatter));
            exportDateCell.setCellStyle(titleStyle);

            // Empty row for spacing
            rowNum++;

            // Create header row with all columns
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {
                "S.No.", "Risk ID", "Risk Assessment ID", "Main Scope", "Sub Scope", 
                "Risk Name", "Risk Description", "Risk Category", "Risk Owner", "Status",
                // Inherent Risk columns
                "Impact Score", "Impact", "Likelihood Score", "Likelihood", 
                "Inherent Risk Score", "Inherent Risk Rating", "Inherent Remarks",
                // Residual Risk columns
                "Key Control Level", "Key Control Score", "Key Controls", 
                "Residual Risk Score", "Residual Risk Rating", "Residual Remarks",
                // Contingency Plan columns
                "Contingency Plan", "Plan Owner", "Due Date", "Plan Remarks"
            };
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Create data rows
            int sNo = 1;
            for (RaRiskDetails rd : riskDetails) {
                Row row = sheet.createRow(rowNum++);
                int colNum = 0;

                // Risk Detail columns
                row.createCell(colNum++).setCellValue(sNo++);
                row.createCell(colNum++).setCellValue(rd.getRiskId() != null ? rd.getRiskId() : "");
                row.createCell(colNum++).setCellValue(rd.getRiskAssessmentId() != null ? rd.getRiskAssessmentId() : "");
                row.createCell(colNum++).setCellValue(rd.getMainScopeName() != null ? rd.getMainScopeName() : "");
                row.createCell(colNum++).setCellValue(rd.getSubScopeName() != null ? rd.getSubScopeName() : "");
                row.createCell(colNum++).setCellValue(rd.getRiskName() != null ? rd.getRiskName() : "");
                
                Cell descCell = row.createCell(colNum++);
                descCell.setCellValue(rd.getRiskDescription() != null ? rd.getRiskDescription() : "");
                descCell.setCellStyle(wrapStyle);
                
                row.createCell(colNum++).setCellValue(rd.getRiskCategory() != null ? rd.getRiskCategory() : "");
                row.createCell(colNum++).setCellValue(rd.getRiskOwnerName() != null ? rd.getRiskOwnerName() : "");
                row.createCell(colNum++).setCellValue(rd.getStatus() != null ? rd.getStatus() : "");

                // Inherent Risk columns
                Optional<RaInherentRisk> inherentOpt = inherentRepo.findByRaRiskDetailsSNo(rd.getSNo());
                if (inherentOpt.isPresent()) {
                    RaInherentRisk ir = inherentOpt.get();
                    row.createCell(colNum++).setCellValue(ir.getImpactScore() != null ? ir.getImpactScore().toString() : "");
                    row.createCell(colNum++).setCellValue(ir.getImpactLabel() != null ? ir.getImpactLabel() : "");
                    row.createCell(colNum++).setCellValue(ir.getLikelihoodScore() != null ? ir.getLikelihoodScore().toString() : "");
                    row.createCell(colNum++).setCellValue(ir.getLiklihoodLabel() != null ? ir.getLiklihoodLabel() : "");
                    row.createCell(colNum++).setCellValue(ir.getInherentRiskScore() != null ? ir.getInherentRiskScore().toString() : "");
                    row.createCell(colNum++).setCellValue(ir.getInherentRiskRating() != null ? ir.getInherentRiskRating() : "");
                    row.createCell(colNum++).setCellValue(ir.getRemarks() != null ? ir.getRemarks() : "");
                } else {
                    // Empty cells for inherent risk if not present
                    for (int i = 0; i < 7; i++) row.createCell(colNum++).setCellValue("");
                }

                // Residual Risk columns
                Optional<RaResidualRisk> residualOpt = residualRepo.findByRaRiskDetailsSNo(rd.getSNo());
                if (residualOpt.isPresent()) {
                    RaResidualRisk rr = residualOpt.get();
                    row.createCell(colNum++).setCellValue(rr.getKeyControlLevel() != null ? rr.getKeyControlLevel() : "");
                    row.createCell(colNum++).setCellValue(rr.getKeyControlScore() != null ? rr.getKeyControlScore().toString() : "");
                    
                    Cell keyControlsCell = row.createCell(colNum++);
                    keyControlsCell.setCellValue(rr.getKeyControls() != null ? rr.getKeyControls() : "");
                    keyControlsCell.setCellStyle(wrapStyle);
                    
                    row.createCell(colNum++).setCellValue(rr.getResidualRiskScore() != null ? rr.getResidualRiskScore().toString() : "");
                    row.createCell(colNum++).setCellValue(rr.getResidualRiskRating() != null ? rr.getResidualRiskRating() : "");
                    row.createCell(colNum++).setCellValue(rr.getRemarks() != null ? rr.getRemarks() : "");
                } else {
                    // Empty cells for residual risk if not present
                    for (int i = 0; i < 6; i++) row.createCell(colNum++).setCellValue("");
                }

                // Contingency Plan columns - concatenate multiple plans if present
                Optional<RaContigencyPlan> contigencyOpt = contigencyRepo.findByRaRiskDetailsSNo(rd.getSNo());
                if (contigencyOpt.isPresent()) {
                    RaContigencyPlan cp = contigencyOpt.get();
                    
                    Cell planCell = row.createCell(colNum++);
                    planCell.setCellValue(cp.getContigencyPlan() != null ? cp.getContigencyPlan() : "");
                    planCell.setCellStyle(wrapStyle);
                    
                    row.createCell(colNum++).setCellValue(cp.getRiskOwnerName() != null ? cp.getRiskOwnerName() : "");
                    row.createCell(colNum++).setCellValue(cp.getDueDate() != null ? cp.getDueDate().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy")) : "");
                    row.createCell(colNum++).setCellValue(cp.getRemarks() != null ? cp.getRemarks() : "");
                } else {
                    // Empty cells for contingency plan if not present
                    for (int i = 0; i < 4; i++) row.createCell(colNum++).setCellValue("");
                }
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
                // Set minimum width for description and text columns
                if (i == 6 || i == 19 || i == 23) { // Description, Key Controls, Contingency Plan
                    sheet.setColumnWidth(i, Math.max(sheet.getColumnWidth(i), 8000));
                }
            }

            // Write to byte array
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            workbook.close();

            // Set headers for file download
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            String filename = "Risk_Details_" + raSNo + "_" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
            responseHeaders.setContentDispositionFormData("attachment", filename);

            return new ResponseEntity<>(outputStream.toByteArray(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/{sNo}")
    public ResponseEntity<RiskDetailResponseDto> getById(@PathVariable Integer sNo) {
        Optional<RaRiskDetails> existing = repository.findById(sNo);
        if (!existing.isPresent()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toResponseDto(existing.get()));
    }
    
    @PostMapping("/active")
    public ResponseEntity<RiskDetailResponseDto> setActive(@RequestParam Integer sNo,
                                                                @RequestBody RiskAssessmentActiveDto dto) {
    	Optional<RaRiskDetails> existingOpt = repository.findById(sNo);
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RaRiskDetails existing = existingOpt.get();
        existing.setIsActive(dto.getIsActive());
        existing.setUpdatedBy(dto.getUpdatedBy());
        existing.setUpdatedDate(LocalDateTime.now());

        RaRiskDetails saved = repository.save(existing);
        return ResponseEntity.ok(toResponseDto(saved));
    }


    private RiskDetailResponseDto toResponseDto(RaRiskDetails r) {
        RiskDetailResponseDto dto = new RiskDetailResponseDto();
        dto.setSNo(r.getSNo());
        dto.setRaSNo(r.getRaSNo());
        dto.setRiskAssessmentId(r.getRiskAssessmentId());
        dto.setRiskId(r.getRiskId());
        dto.setMainScopeId(r.getMainScopeId());
        dto.setMainScopeName(r.getMainScopeName());
        dto.setSubScopeId(r.getSubScopeId());
        dto.setSubScopeName(r.getSubScopeName());
        dto.setRiskName(r.getRiskName());
        dto.setRiskDescription(r.getRiskDescription());
        dto.setRiskCategory(r.getRiskCategory());
        dto.setRiskOwnerId(r.getRiskOwnerId());
        dto.setRiskOwnerName(r.getRiskOwnerName());
        dto.setStatus(r.getStatus());
        dto.setIsActive(r.getIsActive());
        dto.setCreatedBy(r.getCreatedBy());
        dto.setCreatedDate(r.getCreatedDate());
        dto.setUpdatedBy(r.getUpdatedBy());
        dto.setUpdatedDate(r.getUpdatedDate());

        // fetch related child lists and map to response DTOs
        Integer raRiskDetailsSNo = r.getSNo();
        List<RaInherentRisk> inherent = inherentRepo.findByRaRiskDetailsSNo(raRiskDetailsSNo).map(java.util.Optional::of).orElse(java.util.Optional.empty()).map(o -> java.util.Collections.singletonList(o)).orElse(java.util.Collections.emptyList());
        List<InherentRiskResponseDto> inherentDtos = inherent.stream().map(e -> {
            InherentRiskResponseDto ir = new InherentRiskResponseDto();
            ir.setSNo(e.getSNo());
            ir.setRaRiskDetailsSNo(e.getRaRiskDetailsSNo());
            ir.setRaSNo(e.getRaSNo());
            ir.setRiskAssessmentId(e.getRiskAssessmentId());
            ir.setImpactScore(e.getImpactScore());
            ir.setImpactLabel(e.getImpactLabel());
            ir.setLikelihoodScore(e.getLikelihoodScore());
            ir.setLiklihoodLabel(e.getLiklihoodLabel());
            ir.setInherentRiskScore(e.getInherentRiskScore());
            ir.setInherentRiskRating(e.getInherentRiskRating());
            ir.setRemarks(e.getRemarks());
            ir.setCreatedBy(e.getCreatedBy());
            ir.setCreatedDate(e.getCreatedDate());
            ir.setUpdatedBy(e.getUpdatedBy());
            ir.setUpdatedDate(e.getUpdatedDate());
            return ir;
        }).collect(Collectors.toList());
        dto.setInherentRisks(inherentDtos);

        List<RaResidualRisk> residual = residualRepo.findByRaRiskDetailsSNo(raRiskDetailsSNo).map(java.util.Optional::of).orElse(java.util.Optional.empty()).map(o -> java.util.Collections.singletonList(o)).orElse(java.util.Collections.emptyList());
        List<RaResidualRiskResponseDto> residualDtos = residual.stream().map(rw -> {
            RaResidualRiskResponseDto rr = new RaResidualRiskResponseDto();
            rr.setSNo(rw.getSNo());
            rr.setRaRiskDetailsSNo(rw.getRaRiskDetailsSNo());
            rr.setRaSNo(rw.getRaSNo());
            rr.setRiskAssessmentId(rw.getRiskAssessmentId());
            rr.setKeyControlLevel(rw.getKeyControlLevel());
            rr.setKeyControlScore(rw.getKeyControlScore());
            rr.setResidualRiskRating(rw.getResidualRiskRating());
            rr.setResidualRiskScore(rw.getResidualRiskScore());
            rr.setKeyControls(rw.getKeyControls());
            rr.setRemarks(rw.getRemarks());
            rr.setCreatedBy(rw.getCreatedBy());
            rr.setCreatedDate(rw.getCreatedDate());
            rr.setUpdatedBy(rw.getUpdatedBy());
            rr.setUpdatedDate(rw.getUpdatedDate());
            return rr;
        }).collect(Collectors.toList());
        dto.setResidualRisks(residualDtos);

        List<RaContigencyPlan> conts = contigencyRepo.findByRaRiskDetailsSNo(raRiskDetailsSNo).map(java.util.Optional::of).orElse(java.util.Optional.empty()).map(o -> java.util.Collections.singletonList(o)).orElse(java.util.Collections.emptyList());
        List<RaContigencyPlanResponseDto> contDtos = conts.stream().map(cp -> {
            RaContigencyPlanResponseDto rc = new RaContigencyPlanResponseDto();
            rc.setSNo(cp.getSNo());
            rc.setRaRiskDetailsSNo(cp.getRaRiskDetailsSNo());
            rc.setRaSNo(cp.getRaSNo());
            rc.setRiskAssessmentId(cp.getRiskAssessmentId());
            rc.setContigencyPlan(cp.getContigencyPlan());
            rc.setRiskOwnerId(cp.getRiskOwnerId());
            rc.setRiskOwnerName(cp.getRiskOwnerName());
            rc.setDueDate(cp.getDueDate());
            rc.setRemarks(cp.getRemarks());
            rc.setCreatedBy(cp.getCreatedBy());
            rc.setCreatedDate(cp.getCreatedDate());
            rc.setUpdatedBy(cp.getUpdatedBy());
            rc.setUpdatedDate(cp.getUpdatedDate());
            return rc;
        }).collect(Collectors.toList());
        dto.setContigencyPlans(contDtos);

        return dto;
    }
}
