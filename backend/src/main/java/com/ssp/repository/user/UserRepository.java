package com.ssp.repository.user;

import com.ssp.entity.user.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, Long> {
    @EntityGraph(attributePaths = "permissions")
    Optional<User> findByUsername(String username);

    @EntityGraph(attributePaths = "permissions")
    Optional<User> findByUuid(UUID uuid);

    @EntityGraph(attributePaths = "permissions")
    Optional<User> findWithPermissionsById(Long id);

    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}
