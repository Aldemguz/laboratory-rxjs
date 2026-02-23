import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getRandom(): Observable<{ valor: number; timestamp: string }> {
    return this.http.get<{ valor: number; timestamp: string }>(`${this.baseUrl}/random`);
  }

  getError(): Observable<{ mensaje: string; data: string }> {
    return this.http.get<{ mensaje: string; data: string }>(`${this.baseUrl}/error`);
  }

  getSlow(seconds: number): Observable<{ mensaje: string; timestamp: string }> {
    return this.http.get<{ mensaje: string; timestamp: string }>(`${this.baseUrl}/slow/${seconds}`);
  }
}
