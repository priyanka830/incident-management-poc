package com.oracle.incidentmgmt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IncidentFilterRequest {
    private String product;
    private List<String> severities;
    private LocalDate startDate;
    private LocalDate endDate;
    private String searchText;
}
