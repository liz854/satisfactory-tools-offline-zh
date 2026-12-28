import {Injectable, Signal, signal} from '@angular/core';
import {ShareDialogTarget} from '@src/Components/Planner/Share/ShareDialogTarget';
import {ShareLinkKind} from '@src/Components/Planner/Share/ShareLinkKind';

/** 离线版禁用在线分享链接；保留接口签名以兼容现有组件引用。 */
@Injectable({providedIn: 'root'})
export class ShareDialogService
{
	public readonly target: Signal<ShareDialogTarget | null> = signal<ShareDialogTarget | null>(null).asReadonly();
	public readonly choice: Signal<ShareLinkKind | null> = signal<ShareLinkKind | null>(null).asReadonly();
	public readonly asked: Signal<boolean> = signal(false).asReadonly();
	public readonly creating: Signal<boolean> = signal(false).asReadonly();
	public readonly error: Signal<string | null> = signal<string | null>(null).asReadonly();
	public readonly copied: Signal<boolean> = signal(false).asReadonly();
	public readonly activeTarget: Signal<ShareDialogTarget | null> = signal<ShareDialogTarget | null>(null).asReadonly();
	public readonly windowVisible: Signal<boolean> = signal(false).asReadonly();
	public readonly working: Signal<boolean> = signal(false).asReadonly();
	public readonly hasOwnLink: Signal<boolean> = signal(false).asReadonly();
	public readonly link: Signal<string> = signal('').asReadonly();

	public openActive(): void
	{
	}

	public open(_target: ShareDialogTarget): void
	{
	}

	public chooseSnapshot(): void
	{
	}

	public chooseLive(): void
	{
	}

	public clearChoice(): void
	{
	}

	public copyLink(): void
	{
	}

	public close(): void
	{
	}

	public isEmptyFolder(_target: ShareDialogTarget): boolean
	{
		return false;
	}
}
