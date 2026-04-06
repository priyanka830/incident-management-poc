package com.oracle.incidentmgmt.config;

import okhttp3.OkHttpClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
public class JiraConfig {

    @Value("${jira.base.url}")
    private String jiraBaseUrl;

    @Value("${jira.personal.access.token}")
    private String jiraToken;

    @Bean
    public OkHttpClient jiraHttpClient() {
        return new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .build();
    }

    public String getJiraBaseUrl() {
        return jiraBaseUrl;
    }

    public String getJiraToken() {
        return jiraToken;
    }
}
