package com.resumeanalyzer.api.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupportTicketResponse {
    private Long id;
    private String subject;
    private String message;
    private LocalDateTime submittedDate;
    private Long userId;
    private String userName;
    private String userEmail;
}
