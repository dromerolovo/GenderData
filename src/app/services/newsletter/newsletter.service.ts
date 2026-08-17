import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NewsletterService {
  private http = inject(HttpClient);

  subscribe(email: string): Observable<unknown> {
    return this.http.post('/api/mailchimp/add-member', { email });
  }
}
