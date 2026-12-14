import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Car } from '../../models/car.model';
import { Favorite } from '../../models/favorite.model';
import { CarService } from '../../services/car.service';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';

@Component({
  selector: 'app-catalog',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class Catalog implements OnInit {

  private carService = inject(CarService);
  private authService = inject(AuthService);
  private favoriteService = inject(FavoriteService);

  cars = signal<Car[]>([]);
  favorites = signal<Favorite[]>([]);
  favoriteIds = signal<number[]>([]);

  currentUser = this.authService.currentUser;

  favoriteMessage = signal('');

  searchQuery = '';
  selectedBrand = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  ngOnInit(): void {
    this.carService.getCars().subscribe({
      next: (data) => {
        this.cars.set(data);
        console.log('Каталог: автомобили загружены', data);
      },
      error: (error) => {
        console.error('Ошибка загрузки каталога:', error);
      }
    });

    this.loadFavorites();
  }

  loadFavorites(): void {
    const user = this.currentUser();

    if (!user) {
      this.favorites.set([]);
      this.favoriteIds.set([]);
      return;
    }

    this.favoriteService.getFavorites(user.id).subscribe({
      next: (data) => {
        this.favorites.set(data);
        this.favoriteIds.set(data.map(item => item.carId));
      },
      error: (error) => {
        console.error('Ошибка загрузки избранного:', error);
      }
    });
  }

  get brands(): string[] {
    return [...new Set(this.cars().map(car => car.brand))];
  }

  get filteredCars(): Car[] {
    return this.cars().filter(car => {
      const search = this.searchQuery.toLowerCase();

      const matchesSearch =
        `${car.brand} ${car.model}`.toLowerCase().includes(search);

      const matchesBrand =
        !this.selectedBrand || car.brand === this.selectedBrand;

      const matchesMinPrice =
        this.minPrice === null || car.price >= this.minPrice;

      const matchesMaxPrice =
        this.maxPrice === null || car.price <= this.maxPrice;

      return matchesSearch &&
        matchesBrand &&
        matchesMinPrice &&
        matchesMaxPrice;
    });
  }

  toggleFavorite(carId: number): void {
    const user = this.currentUser();

    if (!user) {
      this.favoriteMessage.set(
        'Чтобы добавлять автомобили в избранное, войдите в аккаунт.'
      );
      return;
    }

    this.favoriteMessage.set('');

    const existingFavorite = this.favorites().find(
      item => item.carId === carId
    );

    if (existingFavorite) {
      this.favoriteService.deleteFavorite(existingFavorite.id).subscribe({
        next: () => {
          this.favorites.update(items =>
            items.filter(item => item.id !== existingFavorite.id)
          );

          this.favoriteIds.update(ids =>
            ids.filter(id => id !== carId)
          );
        },
        error: (error) => {
          console.error('Ошибка удаления из избранного:', error);
        }
      });

    } else {
      this.favoriteService.addFavorite(user.id, carId).subscribe({
        next: (favorite) => {
          this.favorites.update(items => [...items, favorite]);

          this.favoriteIds.update(ids => [...ids, carId]);
        },
        error: (error) => {
          console.error('Ошибка добавления в избранное:', error);
        }
      });
    }
  }

  isFavorite(carId: number): boolean {
    return this.favoriteIds().includes(carId);
  }
}
