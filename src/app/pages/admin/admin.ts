import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Car } from '../../models/car.model';
import { CarService } from '../../services/car.service';
import { UploadService } from '../../services/upload.service';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  private carService = inject(CarService);
  private uploadService = inject(UploadService);

  uploadingImages = signal(false);
  uploadingVideo = signal(false);
  uploadMessage = signal('');

  cars = signal<Car[]>([]);
  loading = signal(true);
  message = signal('');
  formVisible = signal(false);
  saving = signal(false);
  editingCarId = signal<number | null>(null);

  brand = '';
  model = '';
  year: number | null = null;
  price: number | null = null;
  mileage: number | null = null;
  drive = '';
  owners: number | null = null;
  engine = '';
  transmission = '';
  phone = '';
  imagesText = '';
  video = '';

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars(): void {
    this.loading.set(true);

    this.carService.getCars().subscribe({
      next: (data) => {
        this.cars.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Ошибка загрузки автомобилей:', error);
        this.message.set('Не удалось загрузить автомобили.');
        this.loading.set(false);
      }
    });
  }

  openForm(): void {
    this.resetForm();
    this.editingCarId.set(null);
    this.message.set('');
    this.formVisible.set(true);
  }

  closeForm(): void {
    this.formVisible.set(false);
    this.editingCarId.set(null);
    this.resetForm();
  }

  resetForm(): void {
    this.brand = '';
    this.model = '';
    this.year = null;
    this.price = null;
    this.mileage = null;
    this.drive = '';
    this.owners = null;
    this.engine = '';
    this.transmission = '';
    this.phone = '';
    this.imagesText = '';
    this.video = '';
    this.editingCarId.set(null);
  }


  addCar(): void {
    if (
      !this.brand.trim() ||
      !this.model.trim() ||
      !this.year ||
      !this.price ||
      this.mileage === null ||
      !this.drive.trim() ||
      this.owners === null ||
      !this.phone.trim() ||
      !this.imagesText.trim()
    ) {
      this.message.set(
        'Заполните все обязательные поля и добавьте хотя бы одну фотографию.'
      );
      return;
    }

    const images = this.imagesText
      .split('\n')
      .map(path => path.trim())
      .filter(path => path.length > 0);

    const carData: Omit<Car, 'id'> = {
      brand: this.brand.trim(),
      model: this.model.trim(),
      year: Number(this.year),
      price: Number(this.price),
      mileage: Number(this.mileage),
      drive: this.drive.trim(),
      owners: Number(this.owners),
      engine: this.engine.trim(),
      transmission: this.transmission.trim(),
      phone: this.phone.trim(),
      images,
      video: this.video.trim() || undefined
    };

    this.saving.set(true);
    this.message.set('');

    const editingId = this.editingCarId();

    if (editingId !== null) {
      const updatedCar: Car = {
        ...carData,
        id: editingId
      };

      this.carService.updateCar(editingId, updatedCar).subscribe({
        next: (result) => {
          this.cars.update(items =>
            items.map(item => item.id === editingId ? result : item)
          );

          this.saving.set(false);
          this.formVisible.set(false);
          this.resetForm();

          this.message.set('Информация об автомобиле успешно обновлена.');
        },
        error: (error) => {
          console.error('Ошибка редактирования:', error);
          this.saving.set(false);
          this.message.set('Не удалось сохранить изменения.');
        }
      });

    } else {
      this.carService.addCar(carData).subscribe({
        next: (createdCar) => {
          this.cars.update(items => [...items, createdCar]);

          this.saving.set(false);
          this.formVisible.set(false);
          this.resetForm();

          this.message.set('Автомобиль успешно добавлен в каталог.');
        },
        error: (error) => {
          console.error('Ошибка добавления автомобиля:', error);
          this.saving.set(false);
          this.message.set('Не удалось добавить автомобиль.');
        }
      });
    }
  }

  deleteCar(car: Car): void {
    const confirmed = confirm(
      `Удалить автомобиль ${car.brand} ${car.model}?`
    );

    if (!confirmed) return;

    this.carService.deleteCar(car.id).subscribe({
      next: () => {
        this.cars.update(items =>
          items.filter(item => item.id !== car.id)
        );
        this.message.set('Автомобиль успешно удалён.');
      },
      error: (error) => {
        console.error('Ошибка удаления:', error);
        this.message.set('Не удалось удалить автомобиль.');
      }
    });
  }

  editCar(car: Car): void {
    this.editingCarId.set(car.id);

    this.brand = car.brand;
    this.model = car.model;
    this.year = car.year;
    this.price = car.price;
    this.mileage = car.mileage;
    this.drive = car.drive;
    this.owners = car.owners;
    this.engine = car.engine ?? '';
    this.transmission = car.transmission ?? '';
    this.phone = car.phone;
    this.imagesText = car.images.join('\n');
    this.video = car.video ?? '';

    this.message.set('');
    this.formVisible.set(true);
  }

  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (files.length === 0) return;

    if (files.length > 20) {
      this.uploadMessage.set('Можно выбрать не более 20 фотографий за раз.');
      input.value = '';
      return;
    }

    this.uploadingImages.set(true);
    this.uploadMessage.set('Загружаем фотографии...');

    this.uploadService.uploadImages(files).subscribe({
      next: (result) => {
        const currentPaths = this.imagesText
          .split('\n')
          .map(path => path.trim())
          .filter(path => path.length > 0);

        this.imagesText = [...currentPaths, ...result.paths].join('\n');

        this.uploadingImages.set(false);
        this.uploadMessage.set(
          `Успешно загружено фотографий: ${result.paths.length}`
        );

        input.value = '';
      },
      error: (error) => {
        console.error('Ошибка загрузки фотографий:', error);
        this.uploadingImages.set(false);
        this.uploadMessage.set(
          error.error?.message || 'Не удалось загрузить фотографии.'
        );

        input.value = '';
      }
    });
  }

  onVideoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.uploadingVideo.set(true);
    this.uploadMessage.set('Загружаем видео...');

    this.uploadService.uploadVideo(file).subscribe({
      next: (result) => {
        this.video = result.path;
        this.uploadingVideo.set(false);
        this.uploadMessage.set('Видео успешно загружено.');

        input.value = '';
      },
      error: (error) => {
        console.error('Ошибка загрузки видео:', error);
        this.uploadingVideo.set(false);
        this.uploadMessage.set(
          error.error?.message || 'Не удалось загрузить видео.'
        );

        input.value = '';
      }
    });
  }
}
