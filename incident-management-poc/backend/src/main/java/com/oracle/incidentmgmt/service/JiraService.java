package com.oracle.incidentmgmt.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.oracle.incidentmgmt.config.JiraConfig;
import com.oracle.incidentmgmt.model.JiraIncident;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class JiraService {

    private static final Logger logger = LoggerFactory.getLogger(JiraService.class);

    @Autowired
    private OkHttpClient jiraHttpClient;

    @Autowired
    private JiraConfig jiraConfig;

    @Value("${jira.project.key}")
    private String projectKey;

    @Value("${jira.api.search.endpoint}")
    private String searchEndpoint;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<JiraIncident> searchIncidents(String product, List<String> severities,
                                              LocalDate startDate, LocalDate endDate) {
        try {
            String jql = buildJqlQuery(product, severities, startDate, endDate);
            logger.debug("Executing JQL query: {}", jql);

            String url = jiraConfig.getJiraBaseUrl() + searchEndpoint +
                    "?jql=" + URLEncoder.encode(jql, StandardCharsets.UTF_8) +
                    "&maxResults=1000&fields=key,summary,status,created,customfield_*,components";

            Request request = new Request.Builder()
                    .url(url)
                    .header("Authorization", "Bearer " + jiraConfig.getJiraToken())
                    .header("Content-Type", "application/json")
                    .get()
                    .build();

            try (Response response = jiraHttpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    logger.error("Jira API request failed: {}", response.code());
                    return new ArrayList<>();
                }

                String responseBody = response.body().string();
                return parseJiraResponse(responseBody);
            }
        } catch (Exception e) {
            logger.error("Error fetching incidents from Jira", e);
            return new ArrayList<>();
        }
    }

    private String buildJqlQuery(String product, List<String> severities,
                                 LocalDate startDate, LocalDate endDate) {
        StringBuilder jql = new StringBuilder();
        jql.append("project = \"").append(projectKey).append("\"");
        jql.append(" AND type in (Incident,Event)");

        if (product != null && !product.isEmpty() && !product.equalsIgnoreCase("all")) {
            jql.append(" AND component = \"").append(product).append("\"");
        }

        if (severities != null && !severities.isEmpty() &&
                !(severities.size() == 1 && severities.get(0).equalsIgnoreCase("all"))) {
            jql.append(" AND severity in (");
            jql.append(String.join(",", severities.stream()
                    .map(s -> "\"" + s + "\"")
                    .toList()));
            jql.append(")");
        }

        if (startDate != null) {
            jql.append(" AND \"Event Start\" >= \"").append(startDate.toString()).append("\"");
        }

        if (endDate != null) {
            jql.append(" AND \"Event Start\" <= \"").append(endDate.toString()).append("\"");
        }

        jql.append(" ORDER BY Severity, created DESC");

        return jql.toString();
    }

    private List<JiraIncident> parseJiraResponse(String responseBody) {
        List<JiraIncident> incidents = new ArrayList<>();

        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode issues = root.get("issues");

            if (issues != null && issues.isArray()) {
                for (JsonNode issue : issues) {
                    JiraIncident incident = new JiraIncident();

                    incident.setKey(issue.get("key").asText());

                    JsonNode fields = issue.get("fields");
                    if (fields != null) {
                        incident.setSummary(fields.has("summary") ? fields.get("summary").asText() : "");

                        // Parse status
                        if (fields.has("status") && fields.get("status").has("name")) {
                            incident.setStatus(fields.get("status").get("name").asText());
                        }

                        // Parse created date
                        if (fields.has("created")) {
                            String createdStr = fields.get("created").asText();
                            incident.setCreated(parseDateTime(createdStr));
                        }

                        // Parse component (product)
                        if (fields.has("components") && fields.get("components").isArray() &&
                                fields.get("components").size() > 0) {
                            incident.setProduct(fields.get("components").get(0).get("name").asText());
                        }

                        // Parse severity from custom field or labels
                        incident.setSeverity(extractSeverity(fields));

                        // Parse assignee
                        if (fields.has("assignee") && !fields.get("assignee").isNull() &&
                                fields.get("assignee").has("displayName")) {
                            incident.setAssignee(fields.get("assignee").get("displayName").asText());
                        } else {
                            incident.setAssignee("Unassigned");
                        }
                    }

                    incidents.add(incident);
                }
            }
        } catch (Exception e) {
            logger.error("Error parsing Jira response", e);
        }

        return incidents;
    }

    private String extractSeverity(JsonNode fields) {
        // Try to extract severity from custom fields or labels
        // Adjust field name based on your Jira configuration
        if (fields.has("customfield_10050")) {
            JsonNode severityField = fields.get("customfield_10050");
            if (!severityField.isNull()) {
                if (severityField.has("value")) {
                    return severityField.get("value").asText();
                } else {
                    return severityField.asText();
                }
            }
        }

        // Fallback: check labels
        if (fields.has("labels") && fields.get("labels").isArray()) {
            for (JsonNode label : fields.get("labels")) {
                String labelText = label.asText();
                if (labelText.matches("Sev-?[1-4]")) {
                    return labelText;
                }
            }
        }

        return "Sev-3"; // Default severity
    }

    private LocalDateTime parseDateTime(String dateTimeStr) {
        try {
            // Jira returns ISO 8601 format: 2024-01-15T10:30:00.000+0000
            return LocalDateTime.parse(dateTimeStr.substring(0, 19),
                    DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        } catch (Exception e) {
            logger.warn("Failed to parse datetime: {}", dateTimeStr);
            return LocalDateTime.now();
        }
    }

    public List<JiraIncident> getRecentIncidents(int limit) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(7);

        List<JiraIncident> incidents = searchIncidents(null, null, startDate, endDate);

        return incidents.stream()
                .limit(limit)
                .toList();
    }
}
