import {Injectable} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {OldProductionData} from '@src/Model/OldTools/OldProductionData';

@Injectable({providedIn: 'root'})
export class OldToolsShareService
{
	public extractShareKey(text: string): string | null
	{
		const fromLink = text.match(/[?&]share=([A-Za-z0-9]+)/);
		if (fromLink) {
			return fromLink[1];
		}
		const bareKey = text.trim().match(/^[A-Za-z0-9]{8,}$/);
		return bareKey ? bareKey[0] : null;
	}

	public parseShareKeyList(text: string | null): string[]
	{
		if (text === null) {
			return [];
		}
		return [...new Set(text.split(',').map(part => this.extractShareKey(part)).filter((key): key is string => key !== null))];
	}

	public fetchShare(_shareKey: string): Observable<OldProductionData>
	{
		return throwError(() => new Error('离线版不支持抓取旧站分享链接，请使用本地 .sft 文件导入。'));
	}
}
