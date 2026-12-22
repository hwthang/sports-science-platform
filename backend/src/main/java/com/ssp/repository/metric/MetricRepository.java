package com.ssp.repository.metric;

import com.ssp.entity.metric.Metric;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MetricRepository extends JpaRepository<Metric, Long> {
    boolean existsByCode(String code);
}
