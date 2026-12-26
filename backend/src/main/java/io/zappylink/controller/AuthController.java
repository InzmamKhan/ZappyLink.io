package io.zappylink.controller;

import io.zappylink.dto.AuthRequests;
import io.zappylink.dto.AuthResponse;
import io.zappylink.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AccountService accountService;

    public AuthController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signUp(@Valid @RequestBody AuthRequests.SignUpRequest request) {
        AuthResponse response = accountService.signUp(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/signin")
    public ResponseEntity<AuthResponse> signIn(@Valid @RequestBody AuthRequests.SignInRequest request) {
        return ResponseEntity.ok(accountService.signIn(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse.AccountSummary> currentAccount(Authentication authentication) {
        String accId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(accountService.getCurrentAccount(accId));
    }
}
