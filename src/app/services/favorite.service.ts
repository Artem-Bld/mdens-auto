import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Favorite } from '../models/favorite.model';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private http = inject(HttpClient);

  private apiUrl = 'https://mdens-auto-api.onrender.com/favorites';

  getFavorites(userId: number): Observable<Favorite[]> {
    return this.http.get<Favorite[]>(
      `${this.apiUrl}?userId=${userId}`
    );
  }

  addFavorite(userId: number, carId: number): Observable<Favorite> {
    return this.http.post<Favorite>(this.apiUrl, {
      userId,
      carId
    });
  }

  deleteFavorite(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
