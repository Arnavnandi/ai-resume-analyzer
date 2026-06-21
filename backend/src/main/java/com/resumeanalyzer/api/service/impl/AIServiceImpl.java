package com.resumeanalyzer.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeanalyzer.api.service.AIService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.time.Instant;
import java.time.Duration;
import java.util.Arrays;
import java.util.stream.Collectors;

@Service
public class AIServiceImpl implements AIService {
    private static final Logger logger = LoggerFactory.getLogger(AIServiceImpl.class);
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Sliding window rate limiter state: max 15 requests in 60 seconds
    private final List<Instant> requestTimestamps = new CopyOnWriteArrayList<>();

    @Value("${app.ai.provider:gemini}")
    private String aiProvider;

    @Value("${app.ai.gemini.key:}")
    private String geminiApiKey;

    @Value("${app.ai.openai.key:}")
    private String openaiApiKey;

    @Value("${app.ai.openai.model:gpt-4o-mini}")
    private String openaiModel;

    private synchronized void checkRateLimit() {
        Instant now = Instant.now();
        // Remove timestamps older than 60 seconds
        requestTimestamps.removeIf(timestamp -> Duration.between(timestamp, now).getSeconds() > 60);

        if (requestTimestamps.size() >= 15) {
            throw new RuntimeException("Gemini API Rate Limit reached (max 15 Requests Per Minute). Please wait a moment before trying again.");
        }
        requestTimestamps.add(now);
    }

    private void verifyApiKey() {
        if ("gemini".equalsIgnoreCase(aiProvider)) {
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty() || geminiApiKey.startsWith("${")) {
                throw new IllegalStateException("Gemini API Key is missing. Please configure the GEMINI_API_KEY environment variable on your server to enable AI features.");
            }
        } else {
            if (openaiApiKey == null || openaiApiKey.trim().isEmpty() || openaiApiKey.startsWith("${")) {
                throw new IllegalStateException("OpenAI API Key is missing. Please configure the OPENAI_API_KEY environment variable on your server to enable AI features.");
            }
        }
    }

    private String cleanJsonResponse(String rawResponse) {
        if (rawResponse == null) {
            return "{}";
        }
        String trimmed = rawResponse.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    @Override
    public String analyzeResume(String resumeText, String targetRole) throws Exception {
        verifyApiKey();
        checkRateLimit();

        String sysPrompt = "You are an expert ATS (Applicant Tracking System) reviewer and hiring manager. " +
                "Analyze the following resume text. " +
                "If a target role is provided, analyze the resume specifically for the target role: " + targetRole + ". " +
                "Provide your response in JSON format matching this exact schema: \n" +
                "{\n" +
                "  \"atsScore\": 85, // integer out of 100 representing how well the resume matches the target role or overall quality\n" +
                "  \"summary\": \"A professional summary of the candidate's experience and skill highlights.\",\n" +
                "  \"missingSkills\": [\"Skill1\", \"Skill2\"],\n" +
                "  \"suggestions\": {\n" +
                "    \"content\": [\"Suggestion 1\", \"Suggestion 2\"],\n" +
                "    \"grammar\": [\"Suggestion 1\"],\n" +
                "    \"formatting\": [\"Suggestion 1\"],\n" +
                "    \"keywords\": [\"React\", \"Docker\"]\n" +
                "  }\n" +
                "}";

        String userPrompt = "Resume text:\n" + resumeText;

        String rawResult = callAi(sysPrompt, userPrompt, true);
        return cleanJsonResponse(rawResult);
    }

    @Override
    public String matchJobDescription(String resumeText, String jobDescription) throws Exception {
        verifyApiKey();
        checkRateLimit();

        String sysPrompt = "You are an expert HR Specialist. " +
                "Compare the following resume text against the job description. " +
                "Calculate the match percentage out of 100, identify missing keywords, highlight strengths, and highlight weaknesses. " +
                "Provide your response in JSON format matching this exact schema: \n" +
                "{\n" +
                "  \"matchScore\": 82, // integer out of 100\n" +
                "  \"missingKeywords\": [\"Keyword1\", \"Keyword2\"],\n" +
                "  \"strengths\": [\"Strength1\", \"Strength2\"],\n" +
                "  \"weaknesses\": [\"Weakness1\", \"Weakness2\"]\n" +
                "}";

        String userPrompt = "Resume text:\n" + resumeText + "\n\nJob Description:\n" + jobDescription;

        String rawResult = callAi(sysPrompt, userPrompt, true);
        return cleanJsonResponse(rawResult);
    }

    @Override
    public String chatAboutResume(String resumeText, String question) throws Exception {
        verifyApiKey();
        checkRateLimit();

        String sysPrompt = "You are a helpful AI Career Coach and Resume Assistant. The user has uploaded their resume. " +
                "Use the resume text to answer their question. Keep it concise, professional, and actionable.";

        String userPrompt = "Resume Text:\n" + resumeText + "\n\nUser Question: " + question;

        return callAi(sysPrompt, userPrompt, false);
    }

    @Override
    public String generateInterviewQuestions(String resumeText, String targetRole) throws Exception {
        verifyApiKey();
        checkRateLimit();

        String sysPrompt = "You are a Senior Technical Recruiter. " +
                "Based on the candidate's resume, generate 5 challenging technical and behavioral interview questions customized for the target role: " + targetRole + ". " +
                "For each question, provide a detailed 'sampleAnswer' demonstrating what a strong candidate should say. " +
                "Provide your response in JSON format matching this exact schema: \n" +
                "[\n" +
                "  {\n" +
                "    \"question\": \"Question text here\",\n" +
                "    \"type\": \"Technical\" or \"Behavioral\",\n" +
                "    \"sampleAnswer\": \"Detailed answer demonstrating concepts...\"\n" +
                "  }\n" +
                "]";

        String userPrompt = "Resume text:\n" + resumeText;

        String rawResult = callAi(sysPrompt, userPrompt, true);
        return cleanJsonResponse(rawResult);
    }

    @Override
    public String generateCoverLetter(String resumeText, String jobDescription) throws Exception {
        verifyApiKey();
        checkRateLimit();

        String sysPrompt = "You are a professional cover letter writer. " +
                "Generate a tailored cover letter based on the candidate's resume and target job description. " +
                "Use standard placeholders like [Date], [Company Name], [Hiring Manager Name] where necessary. " +
                "Respond with only the plain text of the cover letter, formatted nicely with paragraphs, separated by double newlines.";

        String userPrompt = "Resume text:\n" + resumeText + "\n\nJob Description:\n" + jobDescription;

        return callAi(sysPrompt, userPrompt, false);
    }

    private String callAi(String sysPrompt, String userPrompt, boolean requireJson) throws Exception {
        if ("gemini".equalsIgnoreCase(aiProvider)) {
            return callGemini(sysPrompt, userPrompt, requireJson);
        } else {
            return callOpenAi(sysPrompt, userPrompt, requireJson);
        }
    }

    private String callGemini(String sysPrompt, String userPrompt, boolean requireJson) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + geminiApiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Build Gemini prompt
        String fullPrompt = sysPrompt + "\n\nUser Input:\n" + userPrompt;

        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", fullPrompt);

        Map<String, Object> parts = new HashMap<>();
        parts.put("parts", new Object[]{textPart});

        Map<String, Object> contents = new HashMap<>();
        contents.put("contents", new Object[]{parts});

        if (requireJson) {
            Map<String, Object> responseConfig = new HashMap<>();
            responseConfig.put("responseMimeType", "application/json");
            contents.put("generationConfig", responseConfig);
        }

        String requestBody = objectMapper.writeValueAsString(contents);
        HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            JsonNode root = objectMapper.readTree(response.getBody());
            String extractedText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
            return extractedText.trim();
        } catch (Exception e) {
            logger.error("Gemini API call failed: {}", e.getMessage(), e);
            throw new RuntimeException("Gemini AI Analysis failed: " + e.getMessage());
        }
    }

    private String callOpenAi(String sysPrompt, String userPrompt, boolean requireJson) throws Exception {
        String url = "https://api.openai.com/v1/chat/completions";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + openaiApiKey);

        Map<String, Object> sysMessage = new HashMap<>();
        sysMessage.put("role", "system");
        sysMessage.put("content", sysPrompt);

        Map<String, Object> userMessage = new HashMap<>();
        userMessage.put("role", "user");
        userMessage.put("content", userPrompt);

        Map<String, Object> request = new HashMap<>();
        request.put("model", openaiModel);
        request.put("messages", new Object[]{sysMessage, userMessage});

        if (requireJson) {
            Map<String, String> responseFormat = new HashMap<>();
            responseFormat.put("type", "json_object");
            request.put("response_format", responseFormat);
        }

        String requestBody = objectMapper.writeValueAsString(request);
        HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            JsonNode root = objectMapper.readTree(response.getBody());
            String extractedText = root.path("choices").get(0).path("message").path("content").asText();
            return extractedText.trim();
        } catch (Exception e) {
            logger.error("OpenAI API call failed: {}", e.getMessage(), e);
            throw new RuntimeException("OpenAI Analysis failed: " + e.getMessage());
        }
    }
}
