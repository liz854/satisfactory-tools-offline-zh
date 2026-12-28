import {Injectable, Signal, signal} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {SharePayload} from '@src/Model/API/Schema/Shares/SharePayload';
import {Plan} from '@src/Model/Planner/Plan';

/** 离线版禁用在线分享加载，仅保留接口形状。 */
@Injectable({providedIn: 'root'})
export class ActiveShareManager
{
	public readonly shareId: Signal<string | null> = signal<string | null>(null).asReadonly();
	public readonly payload: Signal<SharePayload | null> = signal<SharePayload | null>(null).asReadonly();
	public readonly loadError: Signal<string | null> = signal<string | null>(null).asReadonly();
	public readonly active: Signal<boolean> = signal(false).asReadonly();
	public readonly rootPlan: Signal<Plan | null> = signal<Plan | null>(null).asReadonly();

	public prepare(_shareId: string): Observable<SharePayload>
	{
		return throwError(() => new Error('离线版不支持加载在线分享。'));
	}

	public open(_shareId: string): void
	{
	}

	public hydratedPlanId(_payloadPlanId: string): string | null
	{
		return null;
	}

	public activePayloadPlanId(): string | null
	{
		return null;
	}

	public selectPlan(_shareId: string, _payloadPlanId: string): void
	{
	}

	public close(): void
	{
	}

	public isShareVersionActive(_shareVersionId: string): boolean
	{
		return false;
	}

	public addToMyPlans(_shareId: string, _folderId: string | null = null): void
	{
	}
}
