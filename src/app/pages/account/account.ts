import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { CarService } from '../../services/car.service';

import { Car } from '../../models/car.model';
import { Favorite } from '../../models/favorite.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-account',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './account.html',
  styleUrl: './account.css'
})
export class Account implements OnInit {

  private authService = inject(AuthService);
  private favoriteService = inject(FavoriteService);
  private carService = inject(CarService);

  currentUser = this.authService.currentUser;

  mode = signal<'login' | 'register'>('login');

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  errorMessage = signal('');
  successMessage = signal('');
  loading = signal(false);

  favoriteCars = signal<Car[]>([]);
  favoriteRecords = signal<Favorite[]>([]);
  favoritesLoading = signal(false);

  ngOnInit(): void {
    this.loadFavorites();
  }

  setMode(mode: 'login' | 'register'): void {
    this.mode.set(mode);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  submit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.email.trim() || !this.password) {
      this.errorMessage.set('Заполни электронную почту и пароль.');
      return;
    }

    if (this.mode() === 'register') {
      if (!this.name.trim()) {
        this.errorMessage.set('Укажи своё имя.');
        return;
      }

      if (this.password.length < 6) {
        this.errorMessage.set('Пароль должен содержать минимум 6 символов.');
        return;
      }

      if (this.password !== this.confirmPassword) {
        this.errorMessage.set('Пароли не совпадают.');
        return;
      }
    }

    this.loading.set(true);

    const request = this.mode() === 'register'
      ? this.authService.register(
        this.name.trim(),
        this.email.trim(),
        this.password
      )
      : this.authService.login(
        this.email.trim(),
        this.password
      );

    request.subscribe({
      next: (_user: User) => {
        this.loading.set(false);

        this.successMessage.set(
          this.mode() === 'register'
            ? 'Регистрация успешно завершена!'
            : 'Вы успешно вошли в аккаунт!'
        );

        this.password = '';
        this.confirmPassword = '';

        this.loadFavorites();
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message ||
          error.message ||
          'Не удалось выполнить операцию.'
        );
      }
    });
  }

  loadFavorites(): void {
    const user = this.currentUser();

    if (!user) {
      this.favoriteCars.set([]);
      this.favoriteRecords.set([]);
      return;
    }

    this.favoritesLoading.set(true);

    this.favoriteService.getFavorites(user.id).subscribe({
      next: (records) => {
        this.favoriteRecords.set(records);

        if (records.length === 0) {
          this.favoriteCars.set([]);
          this.favoritesLoading.set(false);
          return;
        }

        this.carService.getCars().subscribe({
          next: (cars) => {
            const savedIds = records.map(item => item.carId);

            this.favoriteCars.set(
              cars.filter(car => savedIds.includes(car.id))
            );

            this.favoritesLoading.set(false);
          },
          error: (error) => {
            console.error('Ошибка загрузки автомобилей:', error);
            this.favoritesLoading.set(false);
          }
        });
      },
      error: (error) => {
        console.error('Ошибка загрузки избранного:', error);
        this.favoritesLoading.set(false);
      }
    });
  }

  removeFavorite(carId: number): void {
    const record = this.favoriteRecords().find(
      item => item.carId === carId
    );

    if (!record) {
      return;
    }

    this.favoriteService.deleteFavorite(record.id).subscribe({
      next: () => {
        this.favoriteRecords.update(records =>
          records.filter(item => item.id !== record.id)
        );

        this.favoriteCars.update(cars =>
          cars.filter(car => car.id !== carId)
        );
      },
      error: (error) => {
        console.error('Ошибка удаления из избранного:', error);
      }
    });
  }

  logout(): void {
    this.authService.logout();

    this.name = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';

    this.favoriteCars.set([]);
    this.favoriteRecords.set([]);

    this.successMessage.set('Вы вышли из аккаунта.');
  }
}
