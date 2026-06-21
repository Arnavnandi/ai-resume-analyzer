package com.resumeanalyzer.api.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InterviewPrepRequest {
    @NotNull
    private Long resumeId;

    @NotBlank
    private String targetRole;
}
