import {Injectable, Signal, signal} from '@angular/core';

/** 离线版没有账户登录，永不弹出登录提醒。 */
@Injectable({providedIn: 'root'})
export class SignInPromptService
{
	public readonly visible: Signal<boolean> = signal(false).asReadonly();
	public readonly barHeight: Signal<number> = signal(0).asReadonly();
	public readonly enabled: Signal<boolean> = signal(false).asReadonly();

	public maybePrompt(): void
	{
	}

	public maybePromptForSavedPlan(): void
	{
	}

	public setBarHeight(_height: number): void
	{
	}

	public continueWithout(): void
	{
	}

	public hide(): void
	{
	}

	public disable(): void
	{
	}
}
