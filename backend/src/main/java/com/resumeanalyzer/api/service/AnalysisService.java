package com.resumeanalyzer.api.service;

import com.resumeanalyzer.api.model.Analysis;
import com.resumeanalyzer.api.model.JobMatch;
import com.resumeanalyzer.api.model.User;

import java.util.List;

public interface AnalysisService {
    Analysis runAnalysis(Long resumeId, String targetRole, User user) throws Exception;
    JobMatch runJobMatch(Long resumeId, String jobDescription, User user) throws Exception;
    List<Analysis> getUserAnalysisHistory(User user);
    List<JobMatch> getUserJobMatches(User user);
    String chat(Long resumeId, String question, User user) throws Exception;
    String generateInterviewPrep(Long resumeId, String targetRole, User user) throws Exception;
    String generateCoverLetter(Long resumeId, String jobDescription, User user) throws Exception;
}
