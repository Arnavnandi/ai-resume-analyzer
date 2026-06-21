package com.resumeanalyzer.api.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "analyses")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Analysis {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ats_score", nullable = false)
    private Integer atsScore;

    @Column(columnDefinition = "TEXT")
    private String summary;

    // Stores JSON string or structured text of missing skills
    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    // Stores JSON string or structured text of suggestions (formatting, keyword, content, grammar)
    @Column(columnDefinition = "TEXT")
    private String suggestions;

    @Column(name = "analysis_date", nullable = false)
    private LocalDateTime analysisDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;
}
