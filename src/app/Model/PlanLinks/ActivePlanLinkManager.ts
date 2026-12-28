import {Injectable, Signal, signal} from '@angular/core';
import {PlanLinkPayload} from '@src/Model/API/Schema/Plans/PlanLinkPayload';
import {Plan} from '@src/Model/Planner/Plan';

/** 离线版不打开远端实时方案链接。 */
@Injectable({providedIn: 'root'})
export class ActivePlanLinkManager
{
	public readonly payload: Signal<PlanLinkPayload | null> = signal<PlanLinkPayload | null>(null).asReadonly();
	public readonly unavailable: Signal<boolean> = signal(false).asReadonly();
	public readonly active: Signal<boolean> = signal(false).asReadonly();

	public open(_planId: string): void
	{
	}

	public close(): void
	{
	}

	public dismissUnavailable(): void
	{
	}

	public plan(): Plan | null
	{
		return null;
	}

	public addToMyPlans(): void
	{
	}
}
