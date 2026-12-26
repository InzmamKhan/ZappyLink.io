package io.zappylink.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthRequests {

    private AuthRequests() {}

    public record SignUpRequest(
            @NotBlank(message = "Name is required.")
            @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters.")
            @Pattern(
                    regexp = "^[A-Za-z][A-Za-z\\s.'-]*$",
                    message = "Name must not contain numbers or invalid symbols."
            )
            @JsonAlias({"Name", "name", "fullName"})
            String name,

            @NotBlank(message = "Email is required.")
            @Email(message = "Please provide a valid email address containing '@'.")
            @Size(max = 180, message = "Email must not exceed 180 characters.")
            @JsonAlias({"mail", "email", "Email"})
            String mail,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters.")
            @Pattern(
                    regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
                    message = "Password must include at least one letter and one number."
            )
            String password,

            String purpose
    ) {}

    public record SignInRequest(
            @NotBlank(message = "Name or email is required.")
            @Size(max = 180, message = "Name or email must not exceed 180 characters.")
            @JsonAlias({"NameOrMail", "nameOrMail", "identifier"})
            String nameOrMail,

            @NotBlank(message = "Password is required.")
            @Size(min = 1, max = 72, message = "Password is invalid.")
            String password
    ) {}
}
