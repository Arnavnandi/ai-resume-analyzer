package com.resumeanalyzer.api.controller;

import com.resumeanalyzer.api.model.Resume;
import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.model.dto.ResumeResponseDTO;
import com.resumeanalyzer.api.repository.UserRepository;
import com.resumeanalyzer.api.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/resume")
@CrossOrigin
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        try {
            User user = getAuthenticatedUser();
            Resume resume = resumeService.uploadResume(file, user);
            
            ResumeResponseDTO response = ResumeResponseDTO.builder()
                    .id(resume.getId())
                    .filename(resume.getFilename())
                    .uploadDate(resume.getUploadDate())
                    .extractedText(resume.getExtractedText())
                    .build();
            
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload and parse PDF: " + e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<ResumeResponseDTO>> getAllResumes() {
        User user = getAuthenticatedUser();
        List<Resume> resumes = resumeService.getAllResumes(user);
        
        List<ResumeResponseDTO> response = resumes.stream()
                .map(r -> ResumeResponseDTO.builder()
                        .id(r.getId())
                        .filename(r.getFilename())
                        .uploadDate(r.getUploadDate())
                        .extractedText(null) // Omit extracted text in list view for performance
                        .build())
                .collect(Collectors.toList());
                
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getResumeById(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        return resumeService.getResumeById(id, user)
                .map(r -> {
                    ResumeResponseDTO response = ResumeResponseDTO.builder()
                            .id(r.getId())
                            .filename(r.getFilename())
                            .uploadDate(r.getUploadDate())
                            .extractedText(r.getExtractedText())
                            .build();
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResume(@PathVariable Long id) {
        try {
            User user = getAuthenticatedUser();
            resumeService.deleteResume(id, user);
            Map<String, String> msg = new HashMap<>();
            msg.put("message", "Resume deleted successfully");
            return ResponseEntity.ok(msg);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete resume: " + e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
