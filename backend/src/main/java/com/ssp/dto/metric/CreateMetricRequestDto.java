package com.ssp.dto.metric;

import com.ssp.entity.metric.MetricBetterDirection;
import com.ssp.entity.metric.MetricDataType;
import com.ssp.entity.metric.MetricStatus;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateMetricRequestDto(
        @NotBlank @Size(max = 50)
        String code,

        @NotBlank @Size(max = 255)
        String name,

        String description,
        String unit,
        @NotNull
        MetricDataType dataType,

        MetricBetterDirection betterDirection,
        @Digits(integer = 13, fraction = 6)
        BigDecimal minValue,
        @Digits(integer = 13, fraction = 6)
        BigDecimal maxValue,

        MetricStatus status
) {
}
