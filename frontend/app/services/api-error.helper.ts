import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

export function handleHttpError(error: HttpErrorResponse) {
  let message = 'An unexpected error occurred while communicating with the server.';
  if (error.error) {
    if (typeof error.error === 'string') {
      message = error.error;
    } else if (typeof error.error === 'object') {
      message = error.error.message || error.error.error || message;
    }
  } else if (error.message) {
    message = error.message;
  }
  return throwError(() => new Error(message));
}
