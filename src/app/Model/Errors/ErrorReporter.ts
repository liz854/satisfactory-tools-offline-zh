import {Injectable} from '@angular/core';

/** 离线版不向服务器上报错误。 */
@Injectable({providedIn: 'root'})
export class ErrorReporter
{

	public report(_message: string, _details: string, _build: string): Promise<boolean>
	{
		return Promise.resolve(false);
	}

}
