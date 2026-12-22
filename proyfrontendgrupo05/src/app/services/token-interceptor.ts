import { HttpInterceptorFn } from "@angular/common/http";
import { LoginApi } from "./login-api";
import { inject } from "@angular/core";

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
    const loginApi = inject(LoginApi);
    const token = loginApi.getToken();

    if(token){
        const tokenizeReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(tokenizeReq);
    }
    return next(req);
}