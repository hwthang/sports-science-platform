package com.ssp.mapper.metric;

import com.ssp.dto.metric.MetricResponseDto;
import com.ssp.entity.metric.Metric;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface MetricMapper {
    MetricResponseDto toResponse(Metric metric);
}
