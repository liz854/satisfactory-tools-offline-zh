import {Injectable} from '@angular/core';
import {OldProductionData} from '@src/Model/OldTools/OldProductionData';
import {SftContainer} from '@src/Model/PlanFiles/SftContainer';

@Injectable({providedIn: 'root'})
export class SftFileParser
{

	public async parse(content: string): Promise<OldProductionData[]>
	{
		const payload = SftContainer.payload(content);

		if (payload === '') {
			throw new Error('文件内容为空。');
		}
		if (payload.charAt(0) !== SftContainer.oldToolsFormat) {
			throw new Error(`不支持的导出格式版本“${payload.charAt(0)}”。`);
		}

		let parsed: {type?: string; tabs?: OldProductionData[]};
		try {
			// The old tools deflated with pako's default (zlib) format, which DecompressionStream('deflate') reads.
			parsed = JSON.parse(await SftContainer.decode(payload)) as typeof parsed;
		} catch {
			throw new Error('文件不是有效的 Satisfactory Tools 导出文件。');
		}

		if (parsed.type !== 'tabs' || !Array.isArray(parsed.tabs)) {
			throw new Error('文件不是生产线导出数据。');
		}
		return parsed.tabs.filter(tab => !!tab?.metadata && !!tab?.request);
	}

}
