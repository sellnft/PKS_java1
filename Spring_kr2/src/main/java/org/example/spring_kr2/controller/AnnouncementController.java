package org.example.spring_kr2.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.spring_kr2.dto.*;
import org.example.spring_kr2.exception.UserNotFoundException;
import org.example.spring_kr2.model.AnnouncementStatus;
import org.example.spring_kr2.model.UserEntity;
import org.example.spring_kr2.repository.UserRepository;
import org.example.spring_kr2.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.example.spring_kr2.service.AnnouncementService;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/announcements/")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;
    private final UserRepository userRepository;

    @PostMapping("/create")
    public ResponseEntity<AnnouncementResponseDto> createNewAnnouncement(@Valid @RequestBody AnnouncementAddedRequestDto request, Authentication authentication) {
        String login = authentication.getName();
        UserEntity currentUser = userRepository.findByLogin(login)
                .orElseThrow(() -> new UserNotFoundException("Пользователь не найден"));

        AnnouncementResponseDto dto = announcementService.addNewAnnouncement(
                currentUser.getId(),
                request.category(),
                request.title(),
                request.description()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<AnnouncementDetailResponseDto> getAnnouncementById(@PathVariable("id") Integer id) {
        AnnouncementDetailResponseDto dto = announcementService.findAnnouncementById(id);

        return ResponseEntity.status(HttpStatus.OK).body(dto);
    }

    @GetMapping("/all")
    public ResponseEntity<List<AnnouncementResponseDto>> getAllAnnouncements(Authentication authentication) {
        String login = authentication.getName();
        return ResponseEntity.ok(announcementService.getAllAnnouncements(login));
    }

    @PatchMapping("/{id}/setEmployee")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<AnnouncementSetEmployeeResponseDto> setEmployee(@PathVariable("id") Integer id, Authentication authentication) {
        Integer employeeId = userRepository.findByLogin(authentication.getName())
                .orElseThrow(() -> new UserNotFoundException("Пользователь не найден"))
                .getId();
        AnnouncementSetEmployeeResponseDto dto = announcementService.setEmployeeToAnnouncement(id, employeeId);

        return ResponseEntity.status(HttpStatus.OK).body(dto);
    }

//    @PatchMapping("/setCancelledStatus/{id}")
//    public ResponseEntity<AnnouncementCancelledStatusDto> setCancelStatus(@PathVariable("id") Integer id) {
//        AnnouncementCancelledStatusDto dto = announcementService.setCancelledStatus(id);
//        return ResponseEntity.status(HttpStatus.OK).body(dto);
//    }
//    @PatchMapping("/setDoneStatus/{id}")
//    public ResponseEntity<AnnouncementDoneStatusDto> setDoneStatus(@PathVariable("id") Integer id, @RequestParam("comment") String comment) {
//        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
//        System.out.println("РОЛИ: " + auth.getAuthorities());
//
//        AnnouncementDoneStatusDto dto = announcementService.setDoneStatusToAnnouncement(id, comment);
//        return ResponseEntity.status(HttpStatus.OK).body(dto);
//    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AnnouncementResponseDto> updateStatusAndComment(
            @PathVariable("id") Integer id,
            @RequestParam("status") String status,
            @RequestParam(value = "comment", required = false) String comment) {

        AnnouncementStatus newStatus;
        try {
            newStatus = AnnouncementStatus.valueOf(status);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Неизвестный статус: " + status);
        }

        AnnouncementResponseDto dto = announcementService.updateStatusAndComment(id, newStatus, comment);
        return ResponseEntity.ok(dto);
    }

}
