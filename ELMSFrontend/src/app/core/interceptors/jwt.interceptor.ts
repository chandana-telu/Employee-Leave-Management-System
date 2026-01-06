import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  console.log('JWT Interceptor - Token from localStorage:', token);

  if (token) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('JWT Interceptor - Added Authorization header:', clonedReq.headers.get('Authorization'));
    return next(clonedReq);
  }

  console.log('JWT Interceptor - No token found, proceeding without Authorization header');
  return next(req);
};
