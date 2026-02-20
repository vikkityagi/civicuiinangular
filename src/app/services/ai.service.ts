import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AiService {

  apiUrl = 'http://127.0.0.1:8000/predict';

  constructor(private http: HttpClient) { }

  sendMessage(text: string, userId: string) {
  return this.http.post<any>("http://localhost:8000/predict", {
    text: text,
    user_id: userId
  });
}


}
