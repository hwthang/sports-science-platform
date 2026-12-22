import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from '../common/config/api.config';
import { CreateMetricRequestDto, MetricDto, PageDto } from '../dto/metric.dto';

@Injectable({ providedIn: 'root' })
export class MetricService {
  private readonly METRIC = API_URL + '/metrics';

  private readonly http = inject(HttpClient);

  list(page = 0, size = 10, sort = 'code,asc') {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', sort);
    return this.http.get<PageDto<MetricDto>>(this.METRIC, { params });
  }

  create(req: CreateMetricRequestDto) {
    return this.http.post<MetricDto>(this.METRIC, req);
  }
}
