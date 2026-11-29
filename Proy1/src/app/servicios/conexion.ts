import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Conexion {
  private baseUrl = "https://tallerweb.uajms.edu.bo";

  constructor(private http: HttpClient) {}

  getUsuarios(xlogin: string, xpass: string): Observable<any> {
    const body = { username: xlogin, password: xpass };
    return this.http.post(this.baseUrl + '/auth/log-in', body);
  }

  getMovilidades(token: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.get(this.baseUrl + '/api/movilidad', { headers });
  }
}