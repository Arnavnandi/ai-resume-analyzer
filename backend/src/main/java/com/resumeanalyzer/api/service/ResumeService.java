package com.resumeanalyzer.api.service;

import com.resumeanalyzer.api.model.Resume;
import com.resumeanalyzer.api.model.User;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

public interface ResumeService {
    Resume uploadResume(MultipartFile file, User user) throws IOException;
    List<Resume> getAllResumes(User user);
    Optional<Resume> getResumeById(Long id, User user);
    void deleteResume(Long id, User user);
}
