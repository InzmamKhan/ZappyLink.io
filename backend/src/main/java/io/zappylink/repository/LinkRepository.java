package io.zappylink.repository;

import io.zappylink.model.EncodingTech;
import io.zappylink.model.Link;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LinkRepository extends JpaRepository<Link, Long> {

    Optional<Link> findByEncodedLink(String encodedLink);

    boolean existsByEncodedLink(String encodedLink);

    Optional<Link> findByIdAndOwnerAccId(Long id, String accId);

    List<Link> findTop5ByOwnerAccIdOrderByCountDescTimestampDesc(String accId);

    List<Link> findAllByOwnerAccIdOrderByTimestampDesc(String accId);

    @Query("""
            SELECT l FROM Link l
            WHERE l.owner.accId = :accId
              AND (:tech IS NULL OR l.encodingTech = :tech)
              AND (
                :query IS NULL OR :query = ''
                OR LOWER(l.originalLink) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(l.encodedLink) LIKE LOWER(CONCAT('%', :query, '%'))
              )
            ORDER BY l.count DESC, l.timestamp DESC
            """)
    List<Link> searchByOwner(
            @Param("accId") String accId,
            @Param("tech") EncodingTech tech,
            @Param("query") String query
    );

    @Modifying
    @Query("UPDATE Link l SET l.count = l.count + 1 WHERE l.id = :id")
    int incrementClickCount(@Param("id") Long id);
}
