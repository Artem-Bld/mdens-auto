import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import { Car } from '../../models/car.model';
import { CarService } from '../../services/car.service';

@Component({
  selector: 'app-car-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './car-details.html',
  styleUrl: './car-details.css'
})
export class CarDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private carService = inject(CarService);

  car = signal<Car | null>(null);
  selectedImage = signal<string>('');
  loading = signal(true);
  error = signal(false);

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        const id = Number(params.get('id'));
        return this.carService.getCarById(id);
      })
    ).subscribe({
      next: (data) => {
        this.car.set(data);
        this.selectedImage.set(data.images?.[0] ?? '');
        this.loading.set(false);
        this.error.set(false);
      },
      error: (err) => {
        console.error('Ошибка загрузки автомобиля:', err);
        this.loading.set(false);
        this.error.set(true);
      }
    });
  }

  selectImage(image: string): void {
    this.selectedImage.set(image);
  }
}
