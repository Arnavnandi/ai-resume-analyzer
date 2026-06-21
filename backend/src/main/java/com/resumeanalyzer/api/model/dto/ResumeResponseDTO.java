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
public class ResumeResponseDTO {
    private Long id;
    private String filename;
    private String extractedText;
    private LocalDateTime uploadDate;
}
