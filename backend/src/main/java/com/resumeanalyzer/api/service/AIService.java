package com.resumeanalyzer.api.service;

public interface AIService {
    String analyzeResume(String resumeText, String targetRole) throws Exception;
    String matchJobDescription(String resumeText, String jobDescription) throws Exception;
    String chatAboutResume(String resumeText, String question) throws Exception;
    String generateInterviewQuestions(String resumeText, String targetRole) throws Exception;
    String generateCoverLetter(String resumeText, String jobDescription) throws Exception;
}
