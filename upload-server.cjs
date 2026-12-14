const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3001;

const uploadDir = path.join(__dirname, 'public', 'cars', 'uploads');

fs.mkdirSync(uploadDir, { recursive: true });
app.use('/cars/uploads', express.static(uploadDir));

app.use(cors({
  origin: 'http://localhost:4200'
}));

function createUploader(allowedTypes, maxSize) {
  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadDir);
    },
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      const filename = `${crypto.randomUUID()}${extension}`;
      callback(null, filename);
    }
  });

  return multer({
    storage,
    limits: { fileSize: maxSize },
    fileFilter: (_req, file, callback) => {
      if (allowedTypes.includes(file.mimetype)) {
        callback(null, true);
      } else {
        callback(new Error('Неподдерживаемый формат файла.'));
      }
    }
  });
}

const imageUploader = createUploader(
  ['image/jpeg', 'image/png', 'image/webp'],
  15 * 1024 * 1024
);

const videoUploader = createUploader(
  ['video/mp4', 'video/webm', 'video/quicktime'],
  100 * 1024 * 1024
);

app.post('/upload/images', imageUploader.array('images', 20), (req, res) => {
  const files = req.files || [];

  const paths = files.map(file =>
    `http://localhost:3001/cars/uploads/${file.filename}`
  );

  res.json({ paths });
});

app.post('/upload/video', videoUploader.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Видео не выбрано.' });
  }

  res.json({
    path: `http://localhost:3001/cars/uploads/${req.file.filename}`
  });
});

app.use((error, _req, res, _next) => {
  console.error('Ошибка загрузки:', error);

  res.status(400).json({
    message: error.message || 'Не удалось загрузить файл.'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер загрузки запущен: http://localhost:${PORT}`);
});
