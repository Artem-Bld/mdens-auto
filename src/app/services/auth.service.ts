import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, tap } from 'rxjs';

import { User } from '../models/user.model';

type SessionUser = Omit<User, 'password'>;

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = 'https://mdens-auto-api.onrender.com/users';

  currentUser = signal<SessionUser | null>(this.restoreSession());

  private restoreSession(): SessionUser | null {
    const savedUser = localStorage.getItem('currentUser');

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser) as SessionUser;
    } catch {
      localStorage.removeItem('currentUser');
      return null;
    }
  }

  private saveSession(user: User): void {
    const { password, ...safeUser } = user;

    this.currentUser.set(safeUser);
    localStorage.setItem('currentUser', JSON.stringify(safeUser));
  }

  register(
    name: string,
    email: string,
    password: string
  ): Observable<User> {

    return this.http.get<User[]>(
      `${this.apiUrl}?email=${encodeURIComponent(email)}`
    ).pipe(
      switchMap(users => {
        if (users.length > 0) {
          throw new Error('Пользователь с такой почтой уже существует');
        }

        const newUser: Omit<User, 'id'> = {
          name,
          email,
          password,
          role: 'user'
        };

        return this.http.post<User>(this.apiUrl, newUser);
      }),
      tap(user => this.saveSession(user))
    );
  }

  login(email: string, password: string): Observable<User> {

    return this.http.get<User[]>(
      `${this.apiUrl}?email=${encodeURIComponent(email)}`
    ).pipe(
      map(users => {
        const user = users.find(item => item.password === password);

        if (!user) {
          throw new Error('Неверная почта или пароль');
        }

        return user;
      }),
      tap(user => this.saveSession(user))
    );
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem('currentUser');
  }
}
