package io.zappylink.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "accounts")
public class Account {

    @Id
    @Column(name = "acc_id", length = 7, nullable = false, updatable = false)
    private String accId;

    @Column(name = "full_name", length = 120, nullable = false)
    private String fullName;

    @Column(name = "email", length = 180, nullable = false, unique = true)
    private String email;

    @Column(name = "encoded_password", length = 100, nullable = false)
    private String encodedPassword;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Account() {
        // Required by JPA
    }

    public Account(String accId, String fullName, String email, String encodedPassword) {
        this.accId = accId;
        this.fullName = fullName;
        this.email = email.toLowerCase();
        this.encodedPassword = encodedPassword;
        this.createdAt = Instant.now();
    }

    public String getAccId() {
        return accId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email.toLowerCase();
    }

    public String getEncodedPassword() {
        return encodedPassword;
    }

    public void setEncodedPassword(String encodedPassword) {
        this.encodedPassword = encodedPassword;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
