import {Injectable} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';

/** 离线版只放行同源静态资源，其余一切 HTTP 请求在发出前直接拦截。 */
@Injectable()
export class OfflineOnlyInterceptor implements HttpInterceptor
{

	public intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>>
	{
		const url = req.url;
		if (url.startsWith('/data/') || url.startsWith('/assets/') || url.startsWith('./data/') || url.startsWith('data/')) {
			return next.handle(req);
		}
		return throwError(() => new HttpErrorResponse({
			url,
			status: 0,
			error: '离线版已禁用外部网络请求。',
		}));
	}

}
