package com.resumeanalyzer.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeanalyzer.api.model.Analysis;
import com.resumeanalyzer.api.model.JobMatch;
import com.resumeanalyzer.api.model.Resume;
import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.repository.AnalysisRepository;
import com.resumeanalyzer.api.repository.JobMatchRepository;
import com.resumeanalyzer.api.repository.ResumeRepository;
import com.resumeanalyzer.api.service.AIService;
import com.resumeanalyzer.api.service.AnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AnalysisServiceImpl implements AnalysisService {

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private JobMatchRepository jobMatchRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private AIService aiService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    @Transactional
    public Analysis runAnalysis(Long resumeId, String targetRole, User user) throws Exception {
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));

        String aiResultString = aiService.analyzeResume(resume.getExtractedText(), targetRole);

        int atsScore = 75;
        String summary = "";
        String missingSkillsJson = "[]";
        String suggestionsJson = "{}";

        try {
            JsonNode root = objectMapper.readTree(aiResultString);
            atsScore = root.path("atsScore").asInt(75);
            summary = root.path("summary").asText("");
            
            if (root.has("missingSkills")) {
                missingSkillsJson = objectMapper.writeValueAsString(root.path("missingSkills"));
            }
            if (root.has("suggestions")) {
                suggestionsJson = objectMapper.writeValueAsString(root.path("suggestions"));
            }
        } catch (Exception e) {
            // Fallback parsing if formatting fails slightly
            summary = "Error parsing AI response structure. Detailed raw response: " + aiResultString;
        }

        Analysis analysis = Analysis.builder()
                .atsScore(atsScore)
                .summary(summary)
                .missingSkills(missingSkillsJson)
                .suggestions(suggestionsJson)
                .analysisDate(LocalDateTime.now())
                .resume(resume)
                .build();

        return analysisRepository.save(analysis);
    }

    @Override
    @Transactional
    public JobMatch runJobMatch(Long resumeId, String jobDescription, User user) throws Exception {
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));

        String aiResultString = aiService.matchJobDescription(resume.getExtractedText(), jobDescription);

        int matchScore = 70;
        String missingKeywordsJson = "[]";
        String strengthsJson = "[]";
        String weaknessesJson = "[]";

        try {
            JsonNode root = objectMapper.readTree(aiResultString);
            matchScore = root.path("matchScore").asInt(70);
            
            if (root.has("missingKeywords")) {
                missingKeywordsJson = objectMapper.writeValueAsString(root.path("missingKeywords"));
            }
            if (root.has("strengths")) {
                strengthsJson = objectMapper.writeValueAsString(root.path("strengths"));
            }
            if (root.has("weaknesses")) {
                weaknessesJson = objectMapper.writeValueAsString(root.path("weaknesses"));
            }
        } catch (Exception e) {
            strengthsJson = "[\"Error parsing AI response structure.\"]";
        }

        JobMatch jobMatch = JobMatch.builder()
                .matchScore(matchScore)
                .missingKeywords(missingKeywordsJson)
                .strengths(strengthsJson)
                .weaknesses(weaknessesJson)
                .jobDescription(jobDescription)
                .matchDate(LocalDateTime.now())
                .resume(resume)
                .user(user)
                .build();

        return jobMatchRepository.save(jobMatch);
    }

    @Override
    public List<Analysis> getUserAnalysisHistory(User user) {
        return analysisRepository.findByUserOrderByAnalysisDateDesc(user);
    }

    @Override
    public List<JobMatch> getUserJobMatches(User user) {
        return jobMatchRepository.findByUserOrderByMatchDateDesc(user);
    }

    @Override
    public String chat(Long resumeId, String question, User user) throws Exception {
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));
        return aiService.chatAboutResume(resume.getExtractedText(), question);
    }

    @Override
    public String generateInterviewPrep(Long resumeId, String targetRole, User user) throws Exception {
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));
        return aiService.generateInterviewQuestions(resume.getExtractedText(), targetRole);
    }

    @Override
    public String generateCoverLetter(Long resumeId, String jobDescription, User user) throws Exception {
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));
        return aiService.generateCoverLetter(resume.getExtractedText(), jobDescription);
    }
}
