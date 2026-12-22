package com.ssp.dto.metric;

import com.ssp.entity.metric.MetricBetterDirection;
import com.ssp.entity.metric.MetricDataType;
import com.ssp.entity.metric.MetricStatus;

import java.math.BigDecimal;
import java.util.UUID;

public record MetricResponseDto(UUID uuid, String code, String name, String description, String unit,
                                MetricDataType dataType, MetricBetterDirection betterDirection, BigDecimal minValue,
                                BigDecimal maxValue, MetricStatus status) {

}
