import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  if (req.url.includes('/auth/')) {
    return next(req);
  }

  let token = '';

  try {
    const session = localStorage.getItem('currentUser');
    token = session ? JSON.parse(session).token ?? '' : '';
  } catch {
    token = '';
  }

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};