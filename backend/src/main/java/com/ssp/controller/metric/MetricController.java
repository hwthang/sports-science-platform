package com.ssp.controller.metric;

import com.ssp.common.annotation.Authorize;
import com.ssp.common.constant.Permission;
import com.ssp.dto.metric.CreateMetricRequestDto;
import com.ssp.dto.metric.MetricResponseDto;
import com.ssp.service.metric.MetricService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/metrics")
@RequiredArgsConstructor
public class MetricController {
    private final MetricService metricService;

    @PostMapping("")
    @Authorize(Permission.USER_GET_ME)
    public ResponseEntity<MetricResponseDto> create(@Valid @RequestBody CreateMetricRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(metricService.create(dto));
    }

    @GetMapping("")
    @Authorize(Permission.USER_GET_ME)
    public ResponseEntity<Page<MetricResponseDto>> list(@PageableDefault(size = 10, sort = "code") Pageable pageable) {
        return ResponseEntity.ok(metricService.list(pageable));
    }
}
