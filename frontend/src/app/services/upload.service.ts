import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class UploadService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) { }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error);
    return throwError(() => new Error('Something bad happened; please try again later.'));
  }

  initUpload(formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/init`, formData)
      .pipe(catchError(this.handleError));
  }

  validateBatch(batchId: string, formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/validate/${batchId}`, formData)
      .pipe(catchError(this.handleError));
  }

  selectSheets(batchId: string, sheets: string[]): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/sheets/${batchId}`, sheets)
      .pipe(catchError(this.handleError));
  }

  transformBatch(batchId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/transform/${batchId}`, {})
      .pipe(catchError(this.handleError));
  }

  confirmBatch(batchId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/upload/confirm/${batchId}`, {})
      .pipe(catchError(this.handleError));
  }

  getBatchResult(batchId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/result/${batchId}`)
      .pipe(catchError(this.handleError));
  }

  getBatches(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API_URL}/upload/batches`)
      .pipe(catchError(this.handleError));
  }

  getBatchData(batchId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/data/batch/${batchId}?limit=1000`)
      .pipe(catchError(this.handleError));
  }

  getUploadSchema(): Observable<any> {
    return this.http.get(`${this.API_URL}/upload/schema`)
      .pipe(catchError(this.handleError));
  }
}
