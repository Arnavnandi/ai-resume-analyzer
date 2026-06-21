package com.resumeanalyzer.api.controller;

import com.resumeanalyzer.api.model.SupportTicket;
import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.model.dto.SupportTicketRequest;
import com.resumeanalyzer.api.model.dto.SupportTicketResponse;
import com.resumeanalyzer.api.repository.SupportTicketRepository;
import com.resumeanalyzer.api.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/support")
@CrossOrigin
public class SupportController {

    @Autowired
    private SupportTicketRepository supportTicketRepository;

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }

    private SupportTicketResponse mapToResponseDTO(SupportTicket ticket) {
        return SupportTicketResponse.builder()
                .id(ticket.getId())
                .subject(ticket.getSubject())
                .message(ticket.getMessage())
                .submittedDate(ticket.getSubmittedDate())
                .userId(ticket.getUser().getId())
                .userName(ticket.getUser().getName())
                .userEmail(ticket.getUser().getEmail())
                .build();
    }

    @PostMapping("/ticket")
    public ResponseEntity<?> submitTicket(@Valid @RequestBody SupportTicketRequest request) {
        try {
            User user = getAuthenticatedUser();
            SupportTicket ticket = SupportTicket.builder()
                    .subject(request.getSubject())
                    .message(request.getMessage())
                    .submittedDate(LocalDateTime.now())
                    .user(user)
                    .build();

            SupportTicket saved = supportTicketRepository.save(ticket);
            Map<String, Object> msg = new HashMap<>();
            msg.put("message", "Support ticket submitted successfully");
            msg.put("ticketId", saved.getId());
            return new ResponseEntity<>(msg, HttpStatus.CREATED);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Failed to submit ticket: " + e.getMessage());
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SupportTicketResponse>> getAllTickets() {
        List<SupportTicket> tickets = supportTicketRepository.findAllByOrderBySubmittedDateDesc();
        List<SupportTicketResponse> response = tickets.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }
}
