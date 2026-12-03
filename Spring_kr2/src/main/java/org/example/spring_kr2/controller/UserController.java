package org.example.spring_kr2.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.spring_kr2.dto.*;
import org.example.spring_kr2.model.UserEntity;
import org.example.spring_kr2.repository.UserRepository;
import org.example.spring_kr2.service.UserService;
import org.example.spring_kr2.security.RefreshTokenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final RefreshTokenService refreshTokenService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<UserResponseRegisterDto> registerUser(@Valid @RequestBody UserRequestRegisterDto request) {
        UserResponseRegisterDto dto = userService.registerNewUser(request.login(), request.password(), request.fio(), request.email());
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    // штука, чекающая логин и пароль на существование
    @PostMapping("/register/validate-existance")
    public ResponseEntity<Void> validateBeforeAdd(@RequestBody UserValidationRequestDto request){
        userService.validateBeforeAdd(request.login(), request.email());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponseLoginDto> login(@RequestBody UserRequestLoginDto request) {
        UserResponseLoginDto response = userService.loginUser(request.login(), request.password());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AllUsersListDto> getAllUsers() {
        AllUsersListDto response = userService.getAllUsers();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/checkPasswordRemain")
    public ResponseEntity<UserPasswordRemainDto> checkPasswordRemain(Authentication auth) {
        return ResponseEntity.ok(userService.checkPasswordRemain(auth.getName()));
    }


    @PatchMapping("/{id}/block")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> blockUser(@PathVariable("id") Integer id) {
        userService.blockUser(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login/refresh")
    public ResponseEntity<TokenValidDto> refresh(@RequestBody RefreshRequestDto req) {
        return ResponseEntity.ok(refreshTokenService.rotate(req.refresh()));
    }

    @PatchMapping("/{id}/unblock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> unblockUser(@PathVariable("id") Integer id) {
        userService.unblockUser(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/changePassword")
    public ResponseEntity<Void> changeUserPassword(@RequestBody @Valid ChangePasswordRequestDto dto, Authentication auth) {
        String login = auth.getName();
        userService.changePassword(login, dto);
        return ResponseEntity.ok().build();
    }
    @GetMapping("/me")
    public ResponseEntity<UserMeResponse> getCurrentUser(Authentication authentication) {
        String login = authentication.getName();

        UserEntity user = userRepository.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден: " + login));

        UserMeResponse response = new UserMeResponse(
                user.getId(),
                user.getLogin(),
                user.getFio(),
                user.getEmail(),
                user.getRole(),
                user.getIsActive(),
                user.getPasswordUpdateDate()
        );

        return ResponseEntity.ok(response);
    }
}

