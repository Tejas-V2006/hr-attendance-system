package com.hr.attendance.service;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.client.util.DateTime;
import com.google.api.services.calendar.Calendar;
import com.google.api.services.calendar.CalendarScopes;
import com.google.api.services.calendar.model.Event;
import com.google.api.services.calendar.model.EventDateTime;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.GoogleCredentials;
import jakarta.annotation.PostConstruct;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.io.FileInputStream;
import java.io.IOException;
import java.security.GeneralSecurityException;
import java.time.LocalDate;
import java.util.List;

@Component
@ConfigurationProperties(prefix = "google.calendar")
public class GoogleCalendarService {

    private boolean enabled = true;
    private String id = "8a4401b7a1ef87c1e56e901beceb56861a86d491f0de8e7d1f0fac37c9cf9309@group.calendar.google.com";
    private String credentialsPath;
    private String applicationName = "HR Leave Management";

    private Calendar calendarClient;

    @PostConstruct
    public void init() throws IOException, GeneralSecurityException {
        if (!enabled || credentialsPath == null || credentialsPath.isBlank()) {
            return;
        }

        GoogleCredentials credentials = GoogleCredentials
                .fromStream(new FileInputStream(credentialsPath))
                .createScoped(List.of(CalendarScopes.CALENDAR));

        this.calendarClient = new Calendar.Builder(
                GoogleNetHttpTransport.newTrustedTransport(),
                GsonFactory.getDefaultInstance(),
                new HttpCredentialsAdapter(credentials)
        )
                .setApplicationName(applicationName)
                .build();
    }

    public boolean isReady() {
        return enabled && calendarClient != null;
    }

    public String upsertLeaveEvent(
            String existingEventId,
            String summary,
            String description,
            LocalDate startDate,
            LocalDate endDateInclusive
    ) throws IOException {
        if (!isReady()) {
            throw new IllegalStateException("Google Calendar client is not initialized.");
        }

        String targetCalendarId = (id != null && !id.isBlank())
                ? id
                : "8a4401b7a1ef87c1e56e901beceb56861a86d491f0de8e7d1f0fac37c9cf9309@group.calendar.google.com";

        Event event = new Event()
                .setSummary(summary)
                .setDescription(description)
                .setStart(new EventDateTime().setDate(new DateTime(startDate.toString())))
                .setEnd(new EventDateTime().setDate(new DateTime(endDateInclusive.plusDays(1).toString())));

        if (existingEventId == null || existingEventId.isBlank()) {
            Event created = calendarClient.events().insert(targetCalendarId, event).execute();
            return created.getId();
        }

        Event updated = calendarClient.events().patch(targetCalendarId, existingEventId, event).execute();
        return updated.getId();
    }

    public void deleteLeaveEvent(String eventId) throws IOException {
        if (!isReady() || eventId == null || eventId.isBlank()) {
            return;
        }

        String targetCalendarId = (id != null && !id.isBlank())
                ? id
                : "8a4401b7a1ef87c1e56e901beceb56861a86d491f0de8e7d1f0fac37c9cf9309@group.calendar.google.com";

        calendarClient.events().delete(targetCalendarId, eventId).execute();
    }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCredentialsPath() { return credentialsPath; }
    public void setCredentialsPath(String credentialsPath) { this.credentialsPath = credentialsPath; }

    public String getApplicationName() { return applicationName; }
    public void setApplicationName(String applicationName) { this.applicationName = applicationName; }
}