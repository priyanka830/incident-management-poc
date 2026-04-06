package com.oracle.incidentmgmt.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardMetrics {
    private int totalIncidents;
    private int sev1Count;
    private int sev2Count;
    private int sev3Count;
    private int sev4Count;
    private int rcaCompleted;
    private int rcaPending;
    private Map<String, Integer> productBreakdown;
}
