import {Injectable, Signal, signal} from '@angular/core';
import {TokenResponse} from '@src/Model/API/Schema/Auth/TokenResponse';
import {AppStorage} from '@src/Model/Storage/AppStorage';

/**
 * 离线版不登录任何账户：isAuthenticated 恒为 false，
 * SyncableService 因此始终使用浏览器本地存储（LocalStorageDataBackend）。
 */
@Injectable({providedIn: 'root'})
export class AuthService
{
	public readonly accessToken: Signal<string | null> = signal<string | null>(null).asReadonly();
	public readonly currentLogin: Signal<string | null> = signal<string | null>(null).asReadonly();
	public readonly isAuthenticated: Signal<boolean> = signal(false).asReadonly();
	public readonly displayName: Signal<string | null> = signal<string | null>(null).asReadonly();

	public constructor(private readonly storage: AppStorage)
	{
		this.clearStoredKeys();
	}

	public storeSession(_login: string, _response: TokenResponse): void
	{
	}

	public clearSession(): number
	{
		this.clearStoredKeys();
		return 0;
	}

	public getRefreshToken(): string | null
	{
		return null;
	}

	public isExpired(): boolean
	{
		return true;
	}

	private clearStoredKeys(): void
	{
		for (const key of ['auth.accessToken', 'auth.refreshToken', 'auth.expiresAt', 'auth.login']) {
			this.storage.removeItem(key);
		}
	}
}
