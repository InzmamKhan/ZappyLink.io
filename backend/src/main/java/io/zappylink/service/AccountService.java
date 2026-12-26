package io.zappylink.service;

import io.zappylink.dto.AuthRequests;
import io.zappylink.dto.AuthResponse;
import io.zappylink.model.Account;
import io.zappylink.repository.AccountRepository;
import io.zappylink.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.List;

@Service
public class AccountService {

    private static final String ACC_ID_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    private static final int ACC_ID_LENGTH = 7;

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SecureRandom secureRandom = new SecureRandom();

    public AccountService(
            AccountRepository accountRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse signUp(AuthRequests.SignUpRequest request) {
        String normalizedEmail = request.mail().trim().toLowerCase();
        String trimmedName = request.name().trim();

        if (accountRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists. Please sign in instead."
            );
        }

        String accId = generateUniqueAccountId();
        String passwordHash = passwordEncoder.encode(request.password());

        Account account = new Account(accId, trimmedName, normalizedEmail, passwordHash);
        accountRepository.save(account);

        String token = jwtService.generateToken(account.getAccId(), account.getEmail(), account.getFullName());
        return toAuthResponse(token, account);
    }

    @Transactional(readOnly = true)
    public AuthResponse signIn(AuthRequests.SignInRequest request) {
        String identifier = request.nameOrMail().trim();
        String rawPassword = request.password();

        Account matchedAccount = findMatchingAccount(identifier, rawPassword);
        if (matchedAccount == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Either password is incorrect or account was not found."
            );
        }

        String token = jwtService.generateToken(
                matchedAccount.getAccId(),
                matchedAccount.getEmail(),
                matchedAccount.getFullName()
        );
        return toAuthResponse(token, matchedAccount);
    }

    @Transactional(readOnly = true)
    public AuthResponse.AccountSummary getCurrentAccount(String accId) {
        Account account = getAccountOrThrow(accId);
        return new AuthResponse.AccountSummary(
                account.getAccId(),
                account.getFullName(),
                account.getEmail()
        );
    }

    @Transactional(readOnly = true)
    public Account getAccountOrThrow(String accId) {
        return accountRepository.findById(accId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Account not found. Please sign in again."
                ));
    }

    private Account findMatchingAccount(String identifier, String rawPassword) {
        // Unique email check first
        if (identifier.contains("@")) {
            return accountRepository.findByEmailIgnoreCase(identifier)
                    .filter(account -> passwordEncoder.matches(rawPassword, account.getEncodedPassword()))
                    .orElse(null);
        }

        // Since only email is unique, check all accounts matching the provided name
        List<Account> candidates = accountRepository.findAllByFullNameIgnoreCase(identifier);
        for (Account candidate : candidates) {
            if (passwordEncoder.matches(rawPassword, candidate.getEncodedPassword())) {
                return candidate;
            }
        }
        return null;
    }

    private String generateUniqueAccountId() {
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder sb = new StringBuilder(ACC_ID_LENGTH);
            for (int i = 0; i < ACC_ID_LENGTH; i++) {
                sb.append(ACC_ID_CHARS.charAt(secureRandom.nextInt(ACC_ID_CHARS.length())));
            }
            String candidate = sb.toString();
            if (!accountRepository.existsByAccId(candidate)) {
                return candidate;
            }
        }
        throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Could not generate a unique account ID. Please try again."
        );
    }

    private AuthResponse toAuthResponse(String token, Account account) {
        return new AuthResponse(
                token,
                new AuthResponse.AccountSummary(
                        account.getAccId(),
                        account.getFullName(),
                        account.getEmail()
                )
        );
    }
}
