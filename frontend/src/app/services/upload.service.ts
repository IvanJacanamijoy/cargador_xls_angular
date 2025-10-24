import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UploadService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) { }

  initUpload(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.API_URL}/upload/init`, formData);
  }

  processBatchById(batchId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/process/${batchId}`, {});
  }

  getBatches(): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/batches`);
  }

  getBatchData(batchId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/data/batch/${batchId}?limit=1000`);
  }

  processBatch(payload: { batchId: string | null; sheets: { name: string; data: any[][] }[] }): Observable<any> {
    return this.http.post(`${this.API_URL}/data/process/`, {});
  }
}
