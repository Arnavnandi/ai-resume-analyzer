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
public class AnalysisResponseDTO {
    private Long id;
    private Integer atsScore;
    private String summary;
    private JsonNode missingSkills;
    private JsonNode suggestions;
    private LocalDateTime analysisDate;
    private Long resumeId;
    private String resumeFilename;
}
