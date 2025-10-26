import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UploadService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) { }

  initUpload(formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/init`, formData);
  }

  validateBatch(batchId: string, formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/validate/${batchId}`, formData);
  }

  selectSheets(batchId: string, sheets: string[]): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/sheets/${batchId}`, sheets);
  }

  transformBatch(batchId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/transform/${batchId}`, {});
  }

  confirmBatch(batchId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/confirm/${batchId}`, {});
  }

  getBatchResult(batchId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/result/${batchId}`);
  }

  getBatches(): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/batches`);
  }

  getBatchData(batchId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/data/batch/${batchId}?limit=1000`);
  }

  getUploadSchema(): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/schema`);
  }
}
