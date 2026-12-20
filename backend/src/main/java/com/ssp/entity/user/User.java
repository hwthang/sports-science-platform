package com.ssp.entity.user;

import com.ssp.common.constant.Permission;
import com.ssp.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLRestriction;

import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@SQLRestriction("deleted_at is null")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {
    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private boolean enabled = true;

    @ElementCollection
    @CollectionTable(name = "user_permissions", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "permission", nullable = false)
    @Enumerated(EnumType.STRING)
    @Getter(AccessLevel.NONE)
    private Set<String> permissions = new HashSet<>();

    public Set<String> getPermissions() {
        return Collections.unmodifiableSet(permissions);
    }

    @Builder
    private User(String username, String email, String passwordHash) {
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public void disable() {
        if (!enabled) {
            return;
        }
        enabled = false;
    }

    public void enable() {
        if (enabled) {
            return;
        }
        enabled = true;
    }

    public void grant(String permission) {
        this.permissions.add(permission);
    }

    public void revoke(String permission) {
        this.permissions.remove(permission);
    }

    public void replacePermissions(Set<String> permissions) {
        this.permissions.retainAll(permissions);
    }
}
