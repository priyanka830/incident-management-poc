package com.oracle.incidentmgmt.controller;

import com.oracle.incidentmgmt.model.JiraIncident;
import com.oracle.incidentmgmt.service.JiraService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/incidents")
public class IncidentController {

    @Autowired
    private JiraService jiraService;

    @GetMapping("/search")
    public ResponseEntity<List<JiraIncident>> searchIncidents(
            @RequestParam(required = false) String product,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        // Parse severities
        List<String> severities = null;
        if (severity != null && !severity.isEmpty()) {
            severities = Arrays.asList(severity.split(","));
        }

        // Default date range if not provided (last 30 days)
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        List<JiraIncident> incidents = jiraService.searchIncidents(product, severities, startDate, endDate);
        return ResponseEntity.ok(incidents);
    }

    @GetMapping("/recent")
    public ResponseEntity<List<JiraIncident>> getRecentIncidents(
            @RequestParam(defaultValue = "7") int limit) {
        List<JiraIncident> incidents = jiraService.getRecentIncidents(limit);
        return ResponseEntity.ok(incidents);
    }
}
