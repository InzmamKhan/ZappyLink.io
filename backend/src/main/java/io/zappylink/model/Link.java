package io.zappylink.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "links")
public class Link {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "l_id")
    private Long id;

    @Column(name = "original_link", columnDefinition = "TEXT", nullable = false)
    private String originalLink;

    @Column(name = "encoded_link", length = 64, nullable = false, unique = true)
    private String encodedLink;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private Account owner;

    @Column(name = "click_count", nullable = false)
    private long count = 0L;

    @Enumerated(EnumType.STRING)
    @Column(name = "encoding_tech", length = 16, nullable = false)
    private EncodingTech encodingTech;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant timestamp = Instant.now();

    protected Link() {
        // Required by JPA
    }

    public Link(String originalLink, String encodedLink, Account owner, EncodingTech encodingTech) {
        this.originalLink = originalLink;
        this.encodedLink = encodedLink;
        this.owner = owner;
        this.encodingTech = encodingTech;
        this.count = 0L;
        this.timestamp = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getOriginalLink() {
        return originalLink;
    }

    public void setOriginalLink(String originalLink) {
        this.originalLink = originalLink;
    }

    public String getEncodedLink() {
        return encodedLink;
    }

    public void setEncodedLink(String encodedLink) {
        this.encodedLink = encodedLink;
    }

    public Account getOwner() {
        return owner;
    }

    public long getCount() {
        return count;
    }

    public void incrementCount() {
        this.count += 1;
    }

    public EncodingTech getEncodingTech() {
        return encodingTech;
    }

    public void setEncodingTech(EncodingTech encodingTech) {
        this.encodingTech = encodingTech;
    }

    public Instant getTimestamp() {
        return timestamp;
    }
}
