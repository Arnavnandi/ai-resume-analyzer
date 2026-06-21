package com.resumeanalyzer.api.service.impl;

import com.resumeanalyzer.api.model.Resume;
import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.repository.ResumeRepository;
import com.resumeanalyzer.api.service.ResumeService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ResumeServiceImpl implements ResumeService {

    @Autowired
    private ResumeRepository resumeRepository;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @Override
    @Transactional
    public Resume uploadResume(MultipartFile file, User user) throws IOException {
        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equalsIgnoreCase("application/pdf")) {
            throw new IllegalArgumentException("Only PDF resumes are allowed");
        }

        // Validate file size
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds limit of 5MB");
        }

        // Extract Text using Apache PDFBox
        String extractedText = extractTextFromPdf(file.getBytes());

        // Create Resume Entity
        Resume resume = Resume.builder()
                .filename(file.getOriginalFilename())
                .extractedText(extractedText)
                .uploadDate(LocalDateTime.now())
                .user(user)
                .build();

        return resumeRepository.save(resume);
    }

    @Override
    public List<Resume> getAllResumes(User user) {
        return resumeRepository.findByUserOrderByUploadDateDesc(user);
    }

    @Override
    public Optional<Resume> getResumeById(Long id, User user) {
        return resumeRepository.findByIdAndUser(id, user);
    }

    @Override
    @Transactional
    public void deleteResume(Long id, User user) {
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found or access denied"));
        resumeRepository.delete(resume);
    }

    private String extractTextFromPdf(byte[] pdfBytes) throws IOException {
        try (PDDocument document = PDDocument.load(pdfBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            if (text == null || text.trim().isEmpty()) {
                throw new IOException("Failed to extract text: PDF might be scanned or empty");
            }
            return text.trim();
        }
    }
}
