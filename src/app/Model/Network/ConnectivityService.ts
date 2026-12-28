import {Injectable, Signal, signal} from '@angular/core';

/** 纯离线版：本地静态资源始终可用，不做服务器连通性探测。 */
@Injectable({providedIn: 'root'})
export class ConnectivityService
{
	public readonly online: Signal<boolean> = signal(true).asReadonly();

	public reportReachable(): void
	{
	}

	public reportUnreachable(): void
	{
	}

	public check(): void
	{
	}
}
