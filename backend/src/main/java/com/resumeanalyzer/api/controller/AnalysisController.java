package com.resumeanalyzer.api.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeanalyzer.api.model.Analysis;
import com.resumeanalyzer.api.model.JobMatch;
import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.model.dto.*;
import com.resumeanalyzer.api.repository.UserRepository;
import com.resumeanalyzer.api.service.AnalysisService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analysis")
@CrossOrigin
public class AnalysisController {

    @Autowired
    private AnalysisService analysisService;

    @Autowired
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private User getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }

    private AnalysisResponseDTO mapToAnalysisDTO(Analysis a) {
        try {
            return AnalysisResponseDTO.builder()
                    .id(a.getId())
                    .atsScore(a.getAtsScore())
                    .summary(a.getSummary())
                    .missingSkills(objectMapper.readTree(a.getMissingSkills()))
                    .suggestions(objectMapper.readTree(a.getSuggestions()))
                    .analysisDate(a.getAnalysisDate())
                    .resumeId(a.getResume().getId())
                    .resumeFilename(a.getResume().getFilename())
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Error mapping Analysis entity to DTO", e);
        }
    }

    private JobMatchResponseDTO mapToJobMatchDTO(JobMatch m) {
        try {
            return JobMatchResponseDTO.builder()
                    .id(m.getId())
                    .matchScore(m.getMatchScore())
                    .missingKeywords(objectMapper.readTree(m.getMissingKeywords()))
                    .strengths(objectMapper.readTree(m.getStrengths()))
                    .weaknesses(objectMapper.readTree(m.getWeaknesses()))
                    .jobDescription(m.getJobDescription())
                    .matchDate(m.getMatchDate())
                    .resumeId(m.getResume().getId())
                    .resumeFilename(m.getResume().getFilename())
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Error mapping JobMatch entity to DTO", e);
        }
    }

    @PostMapping("/analyze/{resumeId}")
    public ResponseEntity<?> analyzeResume(
            @PathVariable Long resumeId,
            @RequestParam(value = "targetRole", defaultValue = "Software Developer") String targetRole) {
        try {
            User user = getAuthenticatedUser();
            Analysis analysis = analysisService.runAnalysis(resumeId, targetRole, user);
            return new ResponseEntity<>(mapToAnalysisDTO(analysis), HttpStatus.OK);
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "AI Analysis failed: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/job-match")
    public ResponseEntity<?> matchJob(@Valid @RequestBody JobMatchRequest request) {
        try {
            User user = getAuthenticatedUser();
            JobMatch jobMatch = analysisService.runJobMatch(request.getResumeId(), request.getJobDescription(), user);
            return ResponseEntity.ok(mapToJobMatchDTO(jobMatch));
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "AI Job matching failed: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<AnalysisResponseDTO>> getHistory() {
        User user = getAuthenticatedUser();
        List<Analysis> history = analysisService.getUserAnalysisHistory(user);
        List<AnalysisResponseDTO> response = history.stream()
                .map(this::mapToAnalysisDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/job-matches")
    public ResponseEntity<List<JobMatchResponseDTO>> getJobMatches() {
        User user = getAuthenticatedUser();
        List<JobMatch> matches = analysisService.getUserJobMatches(user);
        List<JobMatchResponseDTO> response = matches.stream()
                .map(this::mapToJobMatchDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@Valid @RequestBody ChatRequest request) {
        try {
            User user = getAuthenticatedUser();
            String answer = analysisService.chat(request.getResumeId(), request.getQuestion(), user);
            Map<String, String> response = new HashMap<>();
            response.put("answer", answer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Failed to get AI answer: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/interview-prep")
    public ResponseEntity<?> generateInterviewPrep(@Valid @RequestBody InterviewPrepRequest request) {
        try {
            User user = getAuthenticatedUser();
            String rawJson = analysisService.generateInterviewPrep(request.getResumeId(), request.getTargetRole(), user);
            // Parse raw JSON array into JsonNode so Spring Web serializes it as a native JSON array
            JsonNode questions = objectMapper.readTree(rawJson);
            return ResponseEntity.ok(questions);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Failed to generate interview prep: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/cover-letter")
    public ResponseEntity<?> generateCoverLetter(@Valid @RequestBody JobMatchRequest request) {
        try {
            User user = getAuthenticatedUser();
            String coverLetter = analysisService.generateCoverLetter(request.getResumeId(), request.getJobDescription(), user);
            Map<String, String> response = new HashMap<>();
            response.put("coverLetter", coverLetter);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Failed to generate cover letter: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
