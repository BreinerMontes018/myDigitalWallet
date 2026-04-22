import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  private baseUrl = 'https://sendnotificationfirebase-production.up.railway.app';

  constructor(private http: HttpClient) {}

  async post(endpoint: string, body: any, headers?: Record<string, string>): Promise<any> {
    let httpHeaders = new HttpHeaders();

    if (headers) {
      Object.keys(headers).forEach(key => {
        httpHeaders = httpHeaders.set(key, headers[key]);
      });
    }

    return await firstValueFrom(
      this.http.post(`${this.baseUrl}${endpoint}`, body, { headers: httpHeaders })
    );
  }
}