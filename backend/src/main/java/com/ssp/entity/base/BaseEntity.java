package com.ssp.entity.base;

import com.ssp.common.exception.AlreadyDeletedException;
import jakarta.persistence.*;
import lombok.Getter;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Getter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private UUID uuid = UUID.randomUUID();

    @CreatedDate
    @Column(updatable = false)
    private Instant createdAt;

    @CreatedBy
    @Column(updatable = false)
    private Long createdBy;

    @LastModifiedDate
    private Instant updatedAt;

    @LastModifiedBy
    private Long updatedBy;

    private Instant deletedAt;

    private Long deletedBy;

    public boolean isDeleted(){
        return deletedAt != null;
    }

    public void softDelete(Long by){
        if(isDeleted()){
            throw new AlreadyDeletedException(getClass().getSimpleName(), uuid);
        }
        this.deletedBy = by;
        this.deletedAt = Instant.now();
    }
}
