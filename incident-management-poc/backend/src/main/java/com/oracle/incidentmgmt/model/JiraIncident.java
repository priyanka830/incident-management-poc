package com.oracle.incidentmgmt.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JiraIncident {
    private String key;
    private String summary;
    private String product;
    private String severity;
    private LocalDateTime created;
    private String status;
    private String assignee;
    private LocalDateTime eventStart;
    private LocalDateTime eventEnd;
    private String description;
}
