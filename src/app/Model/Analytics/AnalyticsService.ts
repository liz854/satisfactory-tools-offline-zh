import {Injectable} from '@angular/core';

/** 离线版不加载统计脚本、不上报任何事件。 */
@Injectable({providedIn: 'root'})
export class AnalyticsService
{

	public trackEvent(_category: string, _action: string, _name?: string, _value?: number): void
	{
	}

}
