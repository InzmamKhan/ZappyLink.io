package io.zappylink.repository;

import io.zappylink.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, String> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByAccId(String accId);

    Optional<Account> findByEmailIgnoreCase(String email);

    List<Account> findAllByFullNameIgnoreCase(String fullName);
}
