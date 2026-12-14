
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CarService } from '../../services/car.service';
import { Car } from '../../models/car.model';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  private carService = inject(CarService);

  // Реактивный список автомобилей
  cars = signal<Car[]>([]);

  ngOnInit(): void {

    this.carService.getCars().subscribe({

      next: (data) => {
        this.cars.set(data);

        console.log('Автомобили получены:', this.cars());
      },

      error: (error) => {
        console.error('Ошибка получения автомобилей:', error);
      }

    });

  }

}
