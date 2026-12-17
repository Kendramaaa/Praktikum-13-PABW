import {
  Injectable,
  PayloadTooLargeException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { existsSync, unlinkSync } from 'node:fs';
import { catchError, throwError } from 'rxjs';

// Dipasang SEBELUM FileInterceptor. Jika request gagal (validasi 422, 401, dll.)
// setelah file sempat tersimpan, file tersebut dihapus agar tidak menumpuk.
// Error "file terlalu besar" dari Multer (413) diubah menjadi 422 seperti Laravel.
export function uploadCleanup(maxSizeMb, field) {
  @Injectable()
  class UploadCleanupInterceptor {
    intercept(context, next) {
      const request = context.switchToHttp().getRequest();
      return next.handle().pipe(
        catchError((error) => {
          const path = request.file?.path;
          if (path && existsSync(path)) unlinkSync(path);

          if (error instanceof PayloadTooLargeException) {
            const message = `Ukuran file maksimal ${maxSizeMb} MB.`;
            return throwError(
              () =>
                new UnprocessableEntityException({
                  message,
                  errors: { [field]: [message] },
                }),
            );
          }
          return throwError(() => error);
        }),
      );
    }
  }
  return UploadCleanupInterceptor;
}
