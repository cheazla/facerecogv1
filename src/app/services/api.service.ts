// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../constant';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) {}
 


  // recognize
  recognizeFace(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
  
    return this.http.post(`${API_BASE_URL}/recognize/`, formData);
  }


  // download & display
  downloadImage(imageName: string): Observable<Blob> {
    return this.http.get(`${API_BASE_URL}/download2/${imageName}`, {
      responseType: 'blob'  // Important: get response as Blob
    });
  }

  // landmark
  landmarkFace(file: File): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${API_BASE_URL}/landmark/`, formData, {
      responseType: 'blob', // Return image as Blob
    });
  }


  
}
