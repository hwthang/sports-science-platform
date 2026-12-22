package com.ssp.entity.metric;

import com.ssp.entity.base.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

import java.math.BigDecimal;

@Entity
@Table(name = "metrics")
@SQLRestriction("deleted_at is null")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Metric extends BaseEntity {

    @Column(nullable = false)
    private String code;

    @Column(nullable = false)
    private String name;

    private String description;
    private String unit;

    @Column(nullable = false)
    private MetricDataType dataType;

    @Column(nullable = false)
    private MetricBetterDirection betterDirection;
    private BigDecimal minValue;
    private BigDecimal maxValue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MetricStatus status;

    @Builder
    private Metric(String code, String name, String description, String unit,
                   MetricDataType dataType, MetricBetterDirection betterDirection, BigDecimal minValue,
                   BigDecimal maxValue, MetricStatus status) {
        this.code = code;
        this.name = name;
        this.description = description;
        this.unit = unit;
        this.dataType = dataType;
        this.betterDirection = betterDirection;
        this.minValue = minValue;
        this.maxValue = maxValue;
        this.status = status;

    }

}
