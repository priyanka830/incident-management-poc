package com.oracle.incidentmgmt.service;

import com.oracle.incidentmgmt.model.DashboardMetrics;
import com.oracle.incidentmgmt.model.JiraIncident;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private JiraService jiraService;

    public DashboardMetrics getDashboardMetrics(String product, LocalDate startDate, LocalDate endDate) {
        List<JiraIncident> incidents = jiraService.searchIncidents(product, null, startDate, endDate);

        DashboardMetrics metrics = new DashboardMetrics();
        metrics.setTotalIncidents(incidents.size());

        // Count by severity
        long sev1 = incidents.stream().filter(i -> i.getSeverity() != null && i.getSeverity().contains("1")).count();
        long sev2 = incidents.stream().filter(i -> i.getSeverity() != null && i.getSeverity().contains("2")).count();
        long sev3 = incidents.stream().filter(i -> i.getSeverity() != null && i.getSeverity().contains("3")).count();
        long sev4 = incidents.stream().filter(i -> i.getSeverity() != null && i.getSeverity().contains("4")).count();

        metrics.setSev1Count((int) sev1);
        metrics.setSev2Count((int) sev2);
        metrics.setSev3Count((int) sev3);
        metrics.setSev4Count((int) sev4);

        // For RCA metrics, you would query CPROB project
        // Simplified for POC - using mock data
        metrics.setRcaCompleted(21);
        metrics.setRcaPending(9);

        // Product breakdown
        Map<String, Integer> productBreakdown = incidents.stream()
                .filter(i -> i.getProduct() != null)
                .collect(Collectors.groupingBy(
                        JiraIncident::getProduct,
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)
                ));

        metrics.setProductBreakdown(productBreakdown);

        return metrics;
    }

    public Map<String, Integer> getProductBreakdown(LocalDate startDate, LocalDate endDate) {
        List<JiraIncident> incidents = jiraService.searchIncidents(null, null, startDate, endDate);

        return incidents.stream()
                .filter(i -> i.getProduct() != null)
                .collect(Collectors.groupingBy(
                        JiraIncident::getProduct,
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)
                ));
    }
}
