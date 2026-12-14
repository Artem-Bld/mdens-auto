import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3001/upload';

  uploadImages(files: File[]): Observable<{ paths: string[] }> {
    const formData = new FormData();

    files.forEach(file => {
      formData.append('images', file);
    });

    return this.http.post<{ paths: string[] }>(
      `${this.apiUrl}/images`,
      formData
    );
  }

  uploadVideo(file: File): Observable<{ path: string }> {
    const formData = new FormData();
    formData.append('video', file);

    return this.http.post<{ path: string }>(
      `${this.apiUrl}/video`,
      formData
    );
  }
}
