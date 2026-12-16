import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Car } from '../models/car.model';

@Injectable({
  providedIn: 'root'
})
export class CarService {

  private http = inject(HttpClient);

  private apiUrl = 'https://mdens-auto-api.onrender.com/cars';

  // Получение всех автомобилей
  getCars(): Observable<Car[]> {
    return this.http.get<Car[]>(this.apiUrl);
  }

  // Получение одного автомобиля по ID
  getCarById(id: number): Observable<Car> {
    return this.http.get<Car>(`${this.apiUrl}/${id}`);
  }

  // Добавление автомобиля
  addCar(car: Omit<Car, 'id'>): Observable<Car> {
    return this.http.post<Car>(this.apiUrl, car);
  }

  // Изменение автомобиля
  updateCar(id: number, car: Car): Observable<Car> {
    return this.http.put<Car>(`${this.apiUrl}/${id}`, car);
  }

  // Удаление автомобиля
  deleteCar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

}
