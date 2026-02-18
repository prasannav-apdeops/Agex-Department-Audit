package com.asymmetrix.grc.agex.controller;

import com.asymmetrix.grc.agex.dto.*;
import com.asymmetrix.grc.agex.entity.*;
import com.asymmetrix.grc.agex.repository.*;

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
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/risk-assessments")
public class RiskAssessmentController {

    private final RiskAssessmentRepository repository;
    private final RiskAssessmentHistoryRepository historyRepository;

    // new repositories
    private final RaRiskDetailsRepository raRiskDetailsRepository;
    private final RaResidualRiskRepository raResidualRiskRepository;

    private final RaRiskScoreSubScopeRepository raRiskScoreSubScopeRepository;
    private final RaRiskScoreMainScopeRepository raRiskScoreMainScopeRepository;
    private final RaRiskScoreDepartmentRepository raRiskScoreDepartmentRepository;

    public RiskAssessmentController(RiskAssessmentRepository repository,
                                    RiskAssessmentHistoryRepository historyRepository,
                                    RaRiskDetailsRepository raRiskDetailsRepository,
                                    RaResidualRiskRepository raResidualRiskRepository,
                                    RaRiskScoreSubScopeRepository raRiskScoreSubScopeRepository,
                                    RaRiskScoreMainScopeRepository raRiskScoreMainScopeRepository,
                                    RaRiskScoreDepartmentRepository raRiskScoreDepartmentRepository) {
        this.repository = repository;
        this.historyRepository = historyRepository;
        this.raRiskDetailsRepository = raRiskDetailsRepository;
        this.raResidualRiskRepository = raResidualRiskRepository;
        this.raRiskScoreSubScopeRepository = raRiskScoreSubScopeRepository;
        this.raRiskScoreMainScopeRepository = raRiskScoreMainScopeRepository;
        this.raRiskScoreDepartmentRepository = raRiskScoreDepartmentRepository;
    }

    @PostMapping
    public ResponseEntity<RiskAssessmentResponseDto> create(@RequestBody RiskAssessmentRequestDto dto) {
        // generate riskAssessmentId: AGEX/AUDIT/<financialYear>/RA<NNN>
        String year = dto.getFinancialYear();
        if (year == null || year.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        // find current highest sequence for the year
        List<RiskAssessment> byYear = repository.findAll().stream()
                .filter(r -> year.equals(r.getFinancialYear()))
                .collect(Collectors.toList());

        int nextSeq = 1;
        if (!byYear.isEmpty()) {
            Optional<Integer> max = byYear.stream()
                    .map(RiskAssessment::getRiskAssessmentId)
                    .map(id -> {
                        // id like AGEX/AUDIT/2026/RA001
                        int idx = id.lastIndexOf("RA");
                        if (idx >= 0 && idx + 2 < id.length()) {
                            String num = id.substring(idx + 2);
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
        String generatedId = String.format("AGEX/AUDIT/%s/RA%s", year, seqStr);

        RiskAssessment ra = RiskAssessment.builder()
                .riskAssessmentId(generatedId)
                .financialYear(dto.getFinancialYear())
                .financialPeriod(dto.getFinancialPeriod())
                .departmentId(dto.getDepartmentId())
                .departmentName(dto.getDepartmentName())
                .approverId(dto.getApproverId())
                .approverName(dto.getApproverName())
                .status(dto.getStatus())
                .createdBy(dto.getCreatedBy())
                .createdDate(LocalDateTime.now())
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : Boolean.TRUE)
                .build();

        RiskAssessment saved = repository.save(ra);
        // persist history version 1
        persistHistory(saved, "SYSTEM");
        RiskAssessmentResponseDto resp = toResponseDto(saved);
        return new ResponseEntity<>(resp, HttpStatus.CREATED);
    }

    @PostMapping("/update")
    public ResponseEntity<RiskAssessmentResponseDto> update(
            @RequestParam String riskAssessmentId,
            @RequestBody RiskAssessmentUpdateDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        RiskAssessment existing = existingOpt.get();
        existing.setFinancialPeriod(dto.getFinancialPeriod());
        existing.setDepartmentId(dto.getDepartmentId());
        existing.setDepartmentName(dto.getDepartmentName());
        existing.setApproverId(dto.getApproverId());
        existing.setApproverName(dto.getApproverName());
        existing.setStatus(dto.getStatus());
        existing.setUpdatedBy(dto.getUpdatedBy());
        existing.setUpdatedDate(LocalDateTime.now());

        RiskAssessment saved = repository.save(existing);
        // persist a new history version
        persistHistory(saved, dto.getUpdatedBy() != null ? dto.getUpdatedBy() : "SYSTEM");
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @GetMapping
    public ResponseEntity<List<RiskAssessmentResponseDto>> getAll() {
        List<RiskAssessmentResponseDto> list = repository.findAll().stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/download-excel")
    public ResponseEntity<byte[]> downloadExcel(@RequestParam String username) {
        try {
            // Get all risk assessments
            List<RiskAssessment> riskAssessments = repository.findAll();

            // Create workbook
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("Risk Assessments");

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

            int rowNum = 0;

            // Row 0: Logo placeholder (left) and Export info (right)
            Row logoRow = sheet.createRow(rowNum++);
            Cell logoCell = logoRow.createCell(0);
            logoCell.setCellValue("[LOGO PLACEHOLDER]");
            logoCell.setCellStyle(titleStyle);

            // Export info in top right
            Cell exportByCell = logoRow.createCell(5);
            exportByCell.setCellValue("Exported By: " + username);
            exportByCell.setCellStyle(titleStyle);

            Row dateRow = sheet.createRow(rowNum++);
            Cell exportDateCell = dateRow.createCell(5);
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm:ss");
            exportDateCell.setCellValue("Exported Date: " + now.format(formatter));
            exportDateCell.setCellStyle(titleStyle);

            // Empty row for spacing
            rowNum++;

            // Create header row
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"S.No.", "Risk Assessment ID", "Financial Year", "Financial Period", 
                               "Department", "Approver", "Status"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Create data rows
            int sNo = 1;
            for (RiskAssessment ra : riskAssessments) {
                Row row = sheet.createRow(rowNum++);
                
                row.createCell(0).setCellValue(sNo++);
                row.createCell(1).setCellValue(ra.getRiskAssessmentId() != null ? ra.getRiskAssessmentId() : "");
                row.createCell(2).setCellValue(ra.getFinancialYear() != null ? ra.getFinancialYear() : "");
                row.createCell(3).setCellValue(ra.getFinancialPeriod() != null ? ra.getFinancialPeriod() : "");
                row.createCell(4).setCellValue(ra.getDepartmentName() != null ? ra.getDepartmentName() : "");
                row.createCell(5).setCellValue(ra.getApproverName() != null ? ra.getApproverName() : "");
                row.createCell(6).setCellValue(ra.getStatus() != null ? ra.getStatus() : "");
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // Write to byte array
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            workbook.close();

            // Set headers for file download
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            String filename = "Risk_Assessments_" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
            responseHeaders.setContentDispositionFormData("attachment", filename);

            return new ResponseEntity<>(outputStream.toByteArray(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/reviewlist")
    public ResponseEntity<List<RiskAssessmentResponseDto>> getAllSubmittedForReview() {

        List<RiskAssessmentResponseDto> list = repository
                .findByStatusNot("Initiated")
                .stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(list);
    }

    @GetMapping("/reviewlist/download-excel")
    public ResponseEntity<byte[]> downloadReviewListExcel(@RequestParam String username) {
        try {
            // Get risk assessments submitted for review (status not "Initiated")
            List<RiskAssessment> riskAssessments = repository.findByStatusNot("Initiated");

            // Create workbook
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("Risk Assessments - Review List");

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

            int rowNum = 0;

            // Row 0: Logo placeholder (left) and Export info (right)
            Row logoRow = sheet.createRow(rowNum++);
            Cell logoCell = logoRow.createCell(0);
            logoCell.setCellValue("[LOGO PLACEHOLDER]");
            logoCell.setCellStyle(titleStyle);

            // Export info in top right
            Cell exportByCell = logoRow.createCell(5);
            exportByCell.setCellValue("Exported By: " + username);
            exportByCell.setCellStyle(titleStyle);

            Row dateRow = sheet.createRow(rowNum++);
            Cell exportDateCell = dateRow.createCell(5);
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm:ss");
            exportDateCell.setCellValue("Exported Date: " + now.format(formatter));
            exportDateCell.setCellStyle(titleStyle);

            // Empty row for spacing
            rowNum++;

            // Create header row
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"S.No.", "Risk Assessment ID", "Financial Year", "Financial Period", 
                               "Department", "Approver", "Status"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Create data rows
            int sNo = 1;
            for (RiskAssessment ra : riskAssessments) {
                Row row = sheet.createRow(rowNum++);
                
                row.createCell(0).setCellValue(sNo++);
                row.createCell(1).setCellValue(ra.getRiskAssessmentId() != null ? ra.getRiskAssessmentId() : "");
                row.createCell(2).setCellValue(ra.getFinancialYear() != null ? ra.getFinancialYear() : "");
                row.createCell(3).setCellValue(ra.getFinancialPeriod() != null ? ra.getFinancialPeriod() : "");
                row.createCell(4).setCellValue(ra.getDepartmentName() != null ? ra.getDepartmentName() : "");
                row.createCell(5).setCellValue(ra.getApproverName() != null ? ra.getApproverName() : "");
                row.createCell(6).setCellValue(ra.getStatus() != null ? ra.getStatus() : "");
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // Write to byte array
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            workbook.close();

            // Set headers for file download
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            String filename = "Risk_Assessments_ReviewList_" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
            responseHeaders.setContentDispositionFormData("attachment", filename);

            return new ResponseEntity<>(outputStream.toByteArray(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
    
    @GetMapping("/approvelist/{approverId}")
    public ResponseEntity<List<RiskAssessmentResponseDto>> getAllReviewAccepted(@PathVariable String  approverId) {
        List<String> statuses = Arrays.asList(
                "Review Accepted",
                "Approved",
                "Rejected"
        );
        // filter by statuses and approverId
        List<RiskAssessmentResponseDto> list = repository
                .findByStatusIn(statuses)
                .stream()
                .filter(r -> approverId != null && approverId.equals(r.getApproverId()))
                .map(this::toResponseDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/approvelist/{approverId}/download-excel")
    public ResponseEntity<byte[]> downloadApproveListExcel(@PathVariable String approverId, @RequestParam String username) {
        try {
            List<String> statuses = Arrays.asList(
                    "Review Accepted",
                    "Approved",
                    "Rejected"
            );

            // Get risk assessments filtered by statuses and approverId
            List<RiskAssessment> riskAssessments = repository
                    .findByStatusIn(statuses)
                    .stream()
                    .filter(r -> approverId != null && approverId.equals(r.getApproverId()))
                    .collect(Collectors.toList());

            // Create workbook
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("Risk Assessments - Approve List");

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

            int rowNum = 0;

            // Row 0: Logo placeholder (left) and Export info (right)
            Row logoRow = sheet.createRow(rowNum++);
            Cell logoCell = logoRow.createCell(0);
            logoCell.setCellValue("[LOGO PLACEHOLDER]");
            logoCell.setCellStyle(titleStyle);

            // Export info in top right
            Cell exportByCell = logoRow.createCell(5);
            exportByCell.setCellValue("Exported By: " + username);
            exportByCell.setCellStyle(titleStyle);

            Row dateRow = sheet.createRow(rowNum++);
            Cell exportDateCell = dateRow.createCell(5);
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm:ss");
            exportDateCell.setCellValue("Exported Date: " + now.format(formatter));
            exportDateCell.setCellStyle(titleStyle);

            // Empty row for spacing
            rowNum++;

            // Create header row
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"S.No.", "Risk Assessment ID", "Financial Year", "Financial Period", 
                               "Department", "Approver", "Status"};
            
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Create data rows
            int sNo = 1;
            for (RiskAssessment ra : riskAssessments) {
                Row row = sheet.createRow(rowNum++);
                
                row.createCell(0).setCellValue(sNo++);
                row.createCell(1).setCellValue(ra.getRiskAssessmentId() != null ? ra.getRiskAssessmentId() : "");
                row.createCell(2).setCellValue(ra.getFinancialYear() != null ? ra.getFinancialYear() : "");
                row.createCell(3).setCellValue(ra.getFinancialPeriod() != null ? ra.getFinancialPeriod() : "");
                row.createCell(4).setCellValue(ra.getDepartmentName() != null ? ra.getDepartmentName() : "");
                row.createCell(5).setCellValue(ra.getApproverName() != null ? ra.getApproverName() : "");
                row.createCell(6).setCellValue(ra.getStatus() != null ? ra.getStatus() : "");
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // Write to byte array
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            workbook.close();

            // Set headers for file download
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            String filename = "Risk_Assessments_ApproveList_" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".xlsx";
            responseHeaders.setContentDispositionFormData("attachment", filename);

            return new ResponseEntity<>(outputStream.toByteArray(), responseHeaders, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
    
    @GetMapping("/by-id")
    public ResponseEntity<RiskAssessmentResponseDto> getById(@RequestParam String riskAssessmentId) {
        Optional<RiskAssessment> existing = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existing.isPresent()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toResponseDto(existing.get()));
    }

    @PostMapping("/approve/{approverId}")
    public ResponseEntity<RiskAssessmentResponseDto> approve(@PathVariable String approverId,
                                                              @RequestParam String riskAssessmentId,
                                                              @RequestBody RiskAssessmentApproveDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RiskAssessment existing = existingOpt.get();
        // only the configured approver can approve
        if (existing.getApproverId() == null || !existing.getApproverId().equals(approverId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // set approved fields and timestamp
        existing.setApprovedById(dto.getApprovedById());
        existing.setApprovedReason(dto.getApproveReason());
        existing.setApprovedAt(LocalDateTime.now());
        existing.setUpdatedBy(dto.getApprovedByName());
        existing.setUpdatedDate(LocalDateTime.now());
        existing.setStatus("Approved");
        RiskAssessment saved = repository.save(existing);
        // persist history for approval
        persistHistory(saved, dto.getApprovedByName() != null ? dto.getApprovedByName() : dto.getApprovedById());
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @PostMapping("/accept")
    public ResponseEntity<RiskAssessmentResponseDto> accept(@RequestParam String riskAssessmentId,
                                                              @RequestBody RiskAssessmentAcceptDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RiskAssessment existing = existingOpt.get();
        existing.setAcceptedById(dto.getAcceptedById());
        existing.setAcceptedReason(dto.getAcceptReason());
        existing.setAcceptedAt(LocalDateTime.now());
        existing.setUpdatedBy(dto.getAcceptedByName());
        existing.setUpdatedDate(LocalDateTime.now());
        existing.setStatus("Review Accepted");
        RiskAssessment saved = repository.save(existing);
        persistHistory(saved, dto.getAcceptedByName() != null ? dto.getAcceptedByName() : dto.getAcceptedById());
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @PostMapping("/reject")
    public ResponseEntity<RiskAssessmentResponseDto> reject(@RequestParam String riskAssessmentId,
                                                              @RequestBody RiskAssessmentRejectDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RiskAssessment existing = existingOpt.get();
        existing.setRiskAssementRejectedById(dto.getRejectedById());
        existing.setRejectedReason(dto.getRejectReason());
        existing.setRejectAt(LocalDateTime.now());
        existing.setUpdatedBy(dto.getRejectedByName());
        existing.setUpdatedDate(LocalDateTime.now());
        existing.setStatus("Rejected");
        RiskAssessment saved = repository.save(existing);
        // persist history for rejection
        persistHistory(saved, dto.getRejectedByName() != null ? dto.getRejectedByName() : dto.getRejectedById());
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @PostMapping("/decline")
    public ResponseEntity<RiskAssessmentResponseDto> decline(@RequestParam String riskAssessmentId,
                                                              @RequestBody RiskAssessmentDeclineDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RiskAssessment existing = existingOpt.get();
        existing.setDeclinedById(dto.getDeclinedById());
        existing.setDeclinedReason(dto.getDeclineReason());
        existing.setDeclinedAt(LocalDateTime.now());
        existing.setUpdatedBy(dto.getDeclinedByName());
        existing.setUpdatedDate(LocalDateTime.now());
        existing.setStatus("Review Declined");
        RiskAssessment saved = repository.save(existing);
        persistHistory(saved, dto.getDeclinedByName() != null ? dto.getDeclinedByName() : dto.getDeclinedById());
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @PostMapping("/active")
    public ResponseEntity<RiskAssessmentResponseDto> setActive(@RequestParam String riskAssessmentId,
                                                                @RequestBody RiskAssessmentActiveDto dto) {
        Optional<RiskAssessment> existingOpt = repository.findAll().stream()
                .filter(r -> riskAssessmentId.equals(r.getRiskAssessmentId()))
                .findFirst();
        if (!existingOpt.isPresent()) return ResponseEntity.notFound().build();

        RiskAssessment existing = existingOpt.get();
        existing.setIsActive(dto.getIsActive());
        existing.setUpdatedBy(dto.getUpdatedBy());
        existing.setUpdatedDate(LocalDateTime.now());

        RiskAssessment saved = repository.save(existing);
        persistHistory(saved, dto.getUpdatedBy() != null ? dto.getUpdatedBy() : "SYSTEM");
        return ResponseEntity.ok(toResponseDto(saved));
    }

    @GetMapping("/{sNo}/history")
    public ResponseEntity<?> getHistory(@PathVariable Integer sNo) {
        // fetch by risk_assessment_s_no
        List<RiskAssessmentHistory> histories = historyRepository.findByRiskAssessmentSNoOrderByVersionNoDesc(sNo);
        List<RiskAssessmentHistoryResponseDto> dtoList = histories.stream().map(h -> {
            RiskAssessmentHistoryResponseDto r = new RiskAssessmentHistoryResponseDto();
            r.setHistorySNo(h.getHistorySNo());
            r.setRiskAssessmentSNo(h.getRiskAssessmentSNo());
            r.setVersionNo(h.getVersionNo());
            r.setRiskAssessmentId(h.getRiskAssessmentId());
            r.setFinancialYear(h.getFinancialYear());
            r.setFinancialPeriod(h.getFinancialPeriod());
            r.setDepartmentId(h.getDepartmentId());
            r.setDepartmentName(h.getDepartmentName());
            r.setApproverId(h.getApproverId());
            r.setApproverName(h.getApproverName());
            r.setStatus(h.getStatus());
            r.setAcceptedById(h.getAcceptedById());
            r.setAcceptedReason(h.getAcceptedReason());
            r.setRiskAssementRejectedById(h.getRiskAssementRejectedById());
            r.setRejectedReason(h.getRejectedReason());

            r.setApprovedById(h.getApprovedById());
            r.setApprovedReason(h.getApprovedReason());
            r.setApprovedAt(h.getApprovedAt());

            r.setAcceptedAt(h.getAcceptedAt());
            r.setRejectAt(h.getRejectAt());

            r.setDeclinedById(h.getDeclinedById());
            r.setDeclinedReason(h.getDeclinedReason());
            r.setDeclinedAt(h.getDeclinedAt());

            r.setIsActive(h.getIsActive());

            r.setCreatedBy(h.getCreatedBy());
            r.setCreatedDate(h.getCreatedDate());
            r.setUpdatedBy(h.getUpdatedBy());
            r.setUpdatedDate(h.getUpdatedDate());
            r.setHistoryCreatedBy(h.getHistoryCreatedBy());
            r.setHistoryCreatedDate(h.getHistoryCreatedDate());
            return r;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(dtoList);
    }

    private void persistHistory(RiskAssessment ra, String historyCreatedBy) {
        // determine next version for this riskAssessmentSNo
        Integer sNo = ra.getSNo();
        int nextVersion = 1;
        List<RiskAssessmentHistory> existing = historyRepository.findByRiskAssessmentSNoOrderByVersionNoDesc(sNo);
        if (!existing.isEmpty()) {
            nextVersion = existing.get(0).getVersionNo() + 1;
        }

        RiskAssessmentHistory h = RiskAssessmentHistory.builder()
                .riskAssessmentSNo(ra.getSNo())
                .versionNo(nextVersion)
                .riskAssessmentId(ra.getRiskAssessmentId())
                .financialYear(ra.getFinancialYear())
                .financialPeriod(ra.getFinancialPeriod())
                .departmentId(ra.getDepartmentId())
                .departmentName(ra.getDepartmentName())
                .approverId(ra.getApproverId())
                .approverName(ra.getApproverName())
                .status(ra.getStatus())
                .acceptedById(ra.getAcceptedById())
                .acceptedReason(ra.getAcceptedReason())
                .riskAssementRejectedById(ra.getRiskAssementRejectedById())
                .rejectedReason(ra.getRejectedReason())

                .approvedById(ra.getApprovedById())
                .approvedReason(ra.getApprovedReason())
                .approvedAt(ra.getApprovedAt())

                .acceptedAt(ra.getAcceptedAt())
                .rejectAt(ra.getRejectAt())

                .declinedById(ra.getDeclinedById())
                .declinedReason(ra.getDeclinedReason())
                .declinedAt(ra.getDeclinedAt())

                .isActive(ra.getIsActive())

                .createdBy(ra.getCreatedBy())
                .createdDate(ra.getCreatedDate())
                .updatedBy(ra.getUpdatedBy())
                .updatedDate(ra.getUpdatedDate())
                .historyCreatedBy(historyCreatedBy != null ? historyCreatedBy : "SYSTEM")
                .historyCreatedDate(LocalDateTime.now())
                .build();

        historyRepository.save(h);
    }

    private RiskAssessmentResponseDto toResponseDto(RiskAssessment ra) {
        RiskAssessmentResponseDto dto = new RiskAssessmentResponseDto();
        dto.setSNo(ra.getSNo());
        dto.setRiskAssessmentId(ra.getRiskAssessmentId());
        dto.setFinancialYear(ra.getFinancialYear());
        dto.setFinancialPeriod(ra.getFinancialPeriod());
        dto.setDepartmentId(ra.getDepartmentId());
        dto.setDepartmentName(ra.getDepartmentName());
        dto.setApproverId(ra.getApproverId());
        dto.setApproverName(ra.getApproverName());
        dto.setStatus(ra.getStatus());
        dto.setCreatedBy(ra.getCreatedBy());
        dto.setCreatedDate(ra.getCreatedDate());
        dto.setUpdatedBy(ra.getUpdatedBy());
        dto.setUpdatedDate(ra.getUpdatedDate());
        dto.setAcceptedById(ra.getAcceptedById());
        dto.setAcceptedReason(ra.getAcceptedReason());
        dto.setRiskAssementRejectedById(ra.getRiskAssementRejectedById());
        dto.setRejectedReason(ra.getRejectedReason());

        dto.setApprovedById(ra.getApprovedById());
        dto.setApprovedReason(ra.getApprovedReason());
        dto.setApprovedAt(ra.getApprovedAt());

        dto.setAcceptedAt(ra.getAcceptedAt());
        dto.setRejectAt(ra.getRejectAt());

        dto.setDeclinedById(ra.getDeclinedById());
        dto.setDeclinedReason(ra.getDeclinedReason());
        dto.setDeclinedAt(ra.getDeclinedAt());

        dto.setIsActive(ra.getIsActive());
        return dto;
    }

    @PostMapping("/score-card/{risk_assessment_s_no}")
    public ResponseEntity<?> generateScoreCard(@PathVariable("risk_assessment_s_no") Integer raSNo) {
        // fetch risk assessment
        Optional<RiskAssessment> raOpt = repository.findById(raSNo);
        if (!raOpt.isPresent()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("RiskAssessment not found");
        RiskAssessment ra = raOpt.get();

        String raId = ra.getRiskAssessmentId();

        // fetch all risk details for this RA
        List<RaRiskDetails> details = raRiskDetailsRepository.findByRaSNo(raSNo);

        // map: mainScopeId -> (subScopeId -> list of residual risk ratings)
        Map<Integer, Map<Integer, List<String>>> scopeMap = new HashMap<>();

        for (RaRiskDetails d : details) {
            Integer mainId = d.getMainScopeId();
            Integer subId = d.getSubScopeId();
            String mainName = d.getMainScopeName();
            String subName = d.getSubScopeName();
            // get residual risk for this detail (if any)
            Optional<RaResidualRisk> resOpt = raResidualRiskRepository.findByRaRiskDetailsSNo(d.getSNo());
            if (!resOpt.isPresent()) continue; // skip if no residual risk
            RaResidualRisk res = resOpt.get();
            String rating = res.getResidualRiskRating(); // e.g., High, Medium-High, Medium, Low

            scopeMap.computeIfAbsent(mainId, k -> new HashMap<>());
            Map<Integer, List<String>> subMap = scopeMap.get(mainId);
            subMap.computeIfAbsent(subId, k -> new ArrayList<>());
            subMap.get(subId).add(rating);
        }

        // For each main/sub scope compute counts and upsert into ra_risk_score_sub_scope
        List<RiskScoreSubScopeDto> subScopeDtos = new ArrayList<>();

        for (Map.Entry<Integer, Map<Integer, List<String>>> mainEntry : scopeMap.entrySet()) {
            Integer mainId = mainEntry.getKey();
            Map<Integer, List<String>> subMap = mainEntry.getValue();
            for (Map.Entry<Integer, List<String>> subEntry : subMap.entrySet()) {
                Integer subId = subEntry.getKey();
                List<String> ratings = subEntry.getValue();

                int high = (int) ratings.stream().filter(r -> "High".equalsIgnoreCase(r)).count();
                int medHigh = (int) ratings.stream().filter(r -> "Medium-High".equalsIgnoreCase(r) || "Medium High".equalsIgnoreCase(r)).count();
                int med = (int) ratings.stream().filter(r -> "Medium".equalsIgnoreCase(r)).count();
                int low = (int) ratings.stream().filter(r -> "Low".equalsIgnoreCase(r)).count();

                // try to find existing sub-scope row by raSNo + mainScopeId + subScopeId
                List<RaRiskScoreSubScope> existingSub = raRiskScoreSubScopeRepository.findByRiskAssessmentSNo(raSNo).stream()
                        .filter(s -> Objects.equals(s.getMainScopeId(), mainId) && Objects.equals(s.getSubScopeId(), subId))
                        .collect(Collectors.toList());
                RaRiskScoreSubScope ss;
                if (!existingSub.isEmpty()) {
                    ss = existingSub.get(0);
                    ss.setRiskRatingHighCnt(high);
                    ss.setRiskRatingMediumHighCnt(medHigh);
                    ss.setRiskRatingMediumCnt(med);
                    ss.setRiskRatingLowCnt(low);
                } else {
                    ss = RaRiskScoreSubScope.builder()
                            .riskAssessmentSNo(raSNo)
                            .riskAssessmentId(raId)
                            .departmentName(ra.getDepartmentName())
                            .deparmentId(ra.getDepartmentId())
                            .mainScopeId(mainId)
                            .mainScopeName(details.stream().filter(d -> Objects.equals(d.getMainScopeId(), mainId)).findFirst().map(RaRiskDetails::getMainScopeName).orElse(null))
                            .subScopeId(subId)
                            .subScopeName(details.stream().filter(d -> Objects.equals(d.getSubScopeId(), subId)).findFirst().map(RaRiskDetails::getSubScopeName).orElse(null))
                            .riskRatingHighCnt(high)
                            .riskRatingMediumHighCnt(medHigh)
                            .riskRatingMediumCnt(med)
                            .riskRatingLowCnt(low)
                            .build();
                }
                raRiskScoreSubScopeRepository.save(ss);

                RiskScoreSubScopeDto ssDto = new RiskScoreSubScopeDto();
                ssDto.setSNo(ss.getSNo());
                ssDto.setRiskAssessmentSNo(ss.getRiskAssessmentSNo());
                ssDto.setRiskAssessmentId(ss.getRiskAssessmentId());
                ssDto.setDepartmentName(ss.getDepartmentName());
                ssDto.setDeparmentId(ss.getDeparmentId());
                ssDto.setMainScopeId(ss.getMainScopeId());
                ssDto.setMainScopeName(ss.getMainScopeName());
                ssDto.setSubScopeId(ss.getSubScopeId());
                ssDto.setSubScopeName(ss.getSubScopeName());
                ssDto.setRiskRatingHighCnt(ss.getRiskRatingHighCnt());
                ssDto.setRiskRatingMediumHighCnt(ss.getRiskRatingMediumHighCnt());
                ssDto.setRiskRatingMediumCnt(ss.getRiskRatingMediumCnt());
                ssDto.setRiskRatingLowCnt(ss.getRiskRatingLowCnt());
                subScopeDtos.add(ssDto);
            }
        }

        // Compute main scope ratings using the provided logic
        List<RiskScoreMainScopeDto> mainScopeDtos = new ArrayList<>();

        // for each main scope, aggregate the sub-scope rating counts
        for (Map.Entry<Integer, Map<Integer, List<String>>> mainEntry : scopeMap.entrySet()) {
            Integer mainId = mainEntry.getKey();
            Map<Integer, List<String>> subMap = mainEntry.getValue();

            int totalHigh = 0;
            int totalMedHigh = 0;
            int totalMed = 0;
            int totalLow = 0;

            for (List<String> ratings : subMap.values()) {
                totalHigh += ratings.stream().filter(r -> "High".equalsIgnoreCase(r)).count();
                totalMedHigh += ratings.stream().filter(r -> "Medium-High".equalsIgnoreCase(r) || "Medium High".equalsIgnoreCase(r)).count();
                totalMed += ratings.stream().filter(r -> "Medium".equalsIgnoreCase(r)).count();
                totalLow += ratings.stream().filter(r -> "Low".equalsIgnoreCase(r)).count();
            }

            String rating = "Low";
            int ratingVal = 4; // default Low = 4 maybe reversed but following request: 1..4

            // High Risk
            if (totalHigh >= 2 || totalMedHigh >= 5 || totalMed >= 8 || totalLow >= 12) {
                rating = "High";
                ratingVal = 1;
            }
            // Medium-High
            else if (totalMedHigh >= 2 || totalMed >= 5 || totalLow >= 8) {
                rating = "Medium-High";
                ratingVal = 2;
            }
            // Medium
            else if (totalMed >= 3 || totalLow >= 5) {
                rating = "Medium";
                ratingVal = 3;
            }
            // Low
            else if (totalLow >= 2) {
                rating = "Low";
                ratingVal = 4;
            }

            // upsert main scope row unless is_override == 1
            List<RaRiskScoreMainScope> existingMain = raRiskScoreMainScopeRepository.findByRiskAssessmentSNo(raSNo).stream()
                    .filter(m -> Objects.equals(m.getMainScopeId(), mainId))
                    .collect(Collectors.toList());
            RaRiskScoreMainScope ms;
            if (!existingMain.isEmpty()) {
                ms = existingMain.get(0);
                if (ms.getIsOverride() == null || ms.getIsOverride() == 0) {
                    ms.setRiskRating(rating);
                    ms.setRiskRatingVal(ratingVal);
                    raRiskScoreMainScopeRepository.save(ms);
                }
            } else {
                ms = RaRiskScoreMainScope.builder()
                        .riskAssessmentSNo(raSNo)
                        .riskAssessmentId(raId)
                        .departmentName(ra.getDepartmentName())
                        .deparmentId(ra.getDepartmentId())
                        .mainScopeId(mainId)
                        .mainScopeName(details.stream().filter(d -> Objects.equals(d.getMainScopeId(), mainId)).findFirst().map(RaRiskDetails::getMainScopeName).orElse(null))
                        .riskRating(rating)
                        .riskRatingVal(ratingVal)
                        .isOverride(0)
                        .build();
                raRiskScoreMainScopeRepository.save(ms);
            }

            RiskScoreMainScopeDto msDto = new RiskScoreMainScopeDto();
            msDto.setSNo(ms.getSNo());
            msDto.setRiskAssessmentSNo(ms.getRiskAssessmentSNo());
            msDto.setRiskAssessmentId(ms.getRiskAssessmentId());
            msDto.setDepartmentName(ms.getDepartmentName());
            msDto.setDeparmentId(ms.getDeparmentId());
            msDto.setMainScopeId(ms.getMainScopeId());
            msDto.setMainScopeName(ms.getMainScopeName());
            msDto.setRiskRating(ms.getRiskRating());
            msDto.setRiskRatingVal(ms.getRiskRatingVal());
            msDto.setIsOverride(ms.getIsOverride());
            msDto.setRemarksOverride(ms.getRemarksOverride());
            mainScopeDtos.add(msDto);
        }

        // Compute department rating using counts of main-scope ratings
        List<RaRiskScoreMainScope> allMainForRa = raRiskScoreMainScopeRepository.findByRiskAssessmentSNo(raSNo);
        int mainHigh = (int) allMainForRa.stream().filter(m -> "High".equalsIgnoreCase(m.getRiskRating())).count();
        int mainMedHigh = (int) allMainForRa.stream().filter(m -> "Medium-High".equalsIgnoreCase(m.getRiskRating())).count();
        int mainMed = (int) allMainForRa.stream().filter(m -> "Medium".equalsIgnoreCase(m.getRiskRating())).count();
        int mainLow = (int) allMainForRa.stream().filter(m -> "Low".equalsIgnoreCase(m.getRiskRating())).count();

        String deptRating = "Low";
        int deptRatingVal = 4;

        if (mainHigh >= 2 || mainMedHigh >= 5 || mainMed >= 8 || mainLow >= 12) {
            deptRating = "High";
            deptRatingVal = 1;
        } else if (mainMedHigh >= 2 || mainMed >= 5 || mainLow >= 8) {
            deptRating = "Medium-High";
            deptRatingVal = 2;
        } else if (mainMed >= 3 || mainLow >= 5) {
            deptRating = "Medium";
            deptRatingVal = 3;
        } else if (mainLow >= 2) {
            deptRating = "Low";
            deptRatingVal = 4;
        }

        // upsert department row unless is_override == 1
        List<RaRiskScoreDepartment> existingDept = raRiskScoreDepartmentRepository.findByRiskAssessmentSNo(raSNo);
        RaRiskScoreDepartment dept;
        if (!existingDept.isEmpty()) {
            dept = existingDept.get(0);
            if (dept.getIsOverride() == null || dept.getIsOverride() == 0) {
                dept.setRiskRating(deptRating);
                dept.setRiskRatingVal(deptRatingVal);
                raRiskScoreDepartmentRepository.save(dept);
            }
        } else {
            dept = RaRiskScoreDepartment.builder()
                    .riskAssessmentSNo(raSNo)
                    .riskAssessmentId(raId)
                    .departmentName(ra.getDepartmentName())
                    .deparmentId(ra.getDepartmentId())
                    .riskRating(deptRating)
                    .riskRatingVal(deptRatingVal)
                    .isOverride(0)
                    .build();
            raRiskScoreDepartmentRepository.save(dept);
        }

        RiskScoreDepartmentDto deptDto = new RiskScoreDepartmentDto();
        deptDto.setSNo(dept.getSNo());
        deptDto.setRiskAssessmentSNo(dept.getRiskAssessmentSNo());
        deptDto.setRiskAssessmentId(dept.getRiskAssessmentId());
        deptDto.setDepartmentName(dept.getDepartmentName());
        deptDto.setDeparmentId(dept.getDeparmentId());
        deptDto.setRiskRating(dept.getRiskRating());
        deptDto.setRiskRatingVal(dept.getRiskRatingVal());
        deptDto.setIsOverride(dept.getIsOverride());
        deptDto.setRemarksOverride(dept.getRemarksOverride());

        Map<String, Object> resp = new HashMap<>();
        resp.put("subScopes", subScopeDtos);
        resp.put("mainScopes", mainScopeDtos);
        resp.put("department", deptDto);

        return ResponseEntity.ok(resp);
    }

    @PutMapping("/score-card/{risk_assessment_s_no}")
    public ResponseEntity<?> updateScoreCard(@PathVariable("risk_assessment_s_no") Integer raSNo,
                                             @RequestBody ScoreCardUpdateDto dto) {
        // ensure RA exists
        Optional<RiskAssessment> raOpt = repository.findById(raSNo);
        if (!raOpt.isPresent()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("RiskAssessment not found");

        // Update main scopes provided in DTO
        if (dto.getMainScopes() != null) {
            for (RiskScoreMainScopeDto msDto : dto.getMainScopes()) {
                if (msDto.getMainScopeId() == null) continue; // skip invalid
                Optional<RaRiskScoreMainScope> existingOpt = raRiskScoreMainScopeRepository.findByRiskAssessmentSNoAndMainScopeId(raSNo, msDto.getMainScopeId());
                RaRiskScoreMainScope ms;
                if (existingOpt.isPresent()) {
                    ms = existingOpt.get();
                    // don't update if override
                    if (msDto.getIsOverride()==1) {
                        ms.setRiskRating(msDto.getRiskRating());
                        ms.setRiskRatingVal(msDto.getRiskRatingVal());
                        ms.setIsOverride(msDto.getIsOverride() != null ? msDto.getIsOverride() : 0);
                        if (msDto.getRemarksOverride() != null) ms.setRemarksOverride(msDto.getRemarksOverride());
                        raRiskScoreMainScopeRepository.save(ms);
                    }
                } else {
                    // insert new main scope record
                    ms = RaRiskScoreMainScope.builder()
                            .riskAssessmentSNo(raSNo)
                            .riskAssessmentId(raOpt.get().getRiskAssessmentId())
                            .departmentName(raOpt.get().getDepartmentName())
                            .deparmentId(raOpt.get().getDepartmentId())
                            .mainScopeId(msDto.getMainScopeId())
                            .mainScopeName(msDto.getMainScopeName())
                            .riskRating(msDto.getRiskRating())
                            .riskRatingVal(msDto.getRiskRatingVal())
                            .isOverride(msDto.getIsOverride() != null ? msDto.getIsOverride() : 0)
                            .remarksOverride(msDto.getRemarksOverride())
                            .build();
                    raRiskScoreMainScopeRepository.save(ms);
                }
            }
        }

        // Update department
        if (dto.getDepartment() != null) {
            RiskScoreDepartmentDto dDto = dto.getDepartment();
            List<RaRiskScoreDepartment> existingDept = raRiskScoreDepartmentRepository.findByRiskAssessmentSNo(raSNo);
            RaRiskScoreDepartment dept;
            if (!existingDept.isEmpty()) {
                dept = existingDept.get(0);
                if (dept.getIsOverride() == null || dept.getIsOverride() == 0) {
                    dept.setRiskRating(dDto.getRiskRating());
                    dept.setRiskRatingVal(dDto.getRiskRatingVal());
                    if (dDto.getRemarksOverride() != null) dept.setRemarksOverride(dDto.getRemarksOverride());
                    raRiskScoreDepartmentRepository.save(dept);
                }
            } else {
                dept = RaRiskScoreDepartment.builder()
                        .riskAssessmentSNo(raSNo)
                        .riskAssessmentId(raOpt.get().getRiskAssessmentId())
                        .departmentName(raOpt.get().getDepartmentName())
                        .deparmentId(raOpt.get().getDepartmentId())
                        .riskRating(dDto.getRiskRating())
                        .riskRatingVal(dDto.getRiskRatingVal())
                        .isOverride(dDto.getIsOverride() != null ? dDto.getIsOverride() : 0)
                        .remarksOverride(dDto.getRemarksOverride())
                        .build();
                raRiskScoreDepartmentRepository.save(dept);
            }
        }

        return ResponseEntity.ok(Collections.singletonMap("status", "updated"));
    }

}
