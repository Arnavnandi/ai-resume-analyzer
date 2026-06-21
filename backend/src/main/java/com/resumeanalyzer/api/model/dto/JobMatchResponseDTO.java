package com.resumeanalyzer.api.model.dto;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobMatchResponseDTO {
    private Long id;
    private Integer matchScore;
    private JsonNode missingKeywords;
    private JsonNode strengths;
    private JsonNode weaknesses;
    private String jobDescription;
    private LocalDateTime matchDate;
    private Long resumeId;
    private String resumeFilename;
}
