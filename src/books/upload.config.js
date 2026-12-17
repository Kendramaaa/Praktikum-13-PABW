import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname } from 'node:path';
import { diskStorage } from 'multer';

export const UPLOAD_DIR = 'uploads/books';
export const MAX_COVER_SIZE_MB = 2;
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

mkdirSync(UPLOAD_DIR, { recursive: true });

export function deleteStoredFile(filePath) {
  if (filePath && existsSync(filePath)) unlinkSync(filePath);
}

function fileError(message) {
  return new UnprocessableEntityException({ message, errors: { cover: [message] } });
}

// Sampul: jpg, jpeg, png, maksimal 2 MB, dikirim melalui field "cover"
export const coverFileOptions = {
  limits: { fileSize: MAX_COVER_SIZE_MB * 1024 * 1024, files: 1 },
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (request, file, callback) => {
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      callback(null, name + extname(file.originalname).toLowerCase());
    },
  }),
  fileFilter: (request, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(fileError('Sampul harus berupa file JPG, JPEG, atau PNG.'), false);
    }
    callback(null, true);
  },
};
