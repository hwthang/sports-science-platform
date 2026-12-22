package com.ssp.service.metric;

import com.ssp.common.exception.DuplicateResourceException;
import com.ssp.dto.metric.CreateMetricRequestDto;
import com.ssp.dto.metric.MetricResponseDto;
import com.ssp.entity.metric.Metric;
import com.ssp.entity.metric.MetricStatus;
import com.ssp.mapper.metric.MetricMapper;
import com.ssp.repository.metric.MetricRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MetricService {
    private final MetricRepository metricRepository;
    private final MetricMapper metricMapper;

    @Transactional
    public MetricResponseDto create(CreateMetricRequestDto dto) {

        if (metricRepository.existsByCode(dto.code())) {
            throw new DuplicateResourceException("Code already exists");
        }

        Metric metric = Metric.builder()
                .code(dto.code())
                .name(dto.name())
                .description(dto.name())
                .betterDirection(dto.betterDirection())
                .dataType(dto.dataType())
                .minValue(dto.minValue())
                .maxValue(dto.maxValue())
                .status(MetricStatus.ACTIVE)
                .build();

        metricRepository.save(metric);

        return metricMapper.toResponse(metric);
    }

    @Transactional
    public Page<MetricResponseDto> list(Pageable pageable) {
        return metricRepository.findAll(pageable).map(metricMapper::toResponse);
    }
}
