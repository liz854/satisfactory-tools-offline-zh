import {Injectable} from '@angular/core';
import {PlanFile} from '@src/Model/PlanFiles/PlanFile';
import {SftContainer} from '@src/Model/PlanFiles/SftContainer';

@Injectable({providedIn: 'root'})
export class PlanFileReader
{

	public async read(content: string): Promise<PlanFile>
	{
		const payload = SftContainer.payload(content);
		if (payload === '') {
			throw new Error('文件内容为空。');
		}
		if (payload.charAt(0) !== SftContainer.planFormat) {
			throw new Error(`不支持的导出格式版本“${payload.charAt(0)}”，文件可能来自更新版本的 Satisfactory Tools。`);
		}

		let parsed: Partial<PlanFile>;
		try {
			parsed = JSON.parse(await SftContainer.decode(payload)) as Partial<PlanFile>;
		} catch {
			throw new Error('文件已损坏，或不是 Satisfactory Tools 导出的方案文件。');
		}

		if (parsed.type !== 'sftools-plans' || !Array.isArray(parsed.roots) || typeof parsed.version?.id !== 'string') {
			throw new Error('文件内容不是方案导出数据。');
		}
		const roots = parsed.roots.filter(root => (root?.type === 'plan' || root?.type === 'folder') && typeof root.node?.id === 'string');
		if (roots.length === 0) {
			throw new Error('文件中没有可导入的方案。');
		}
		return {...parsed as PlanFile, roots};
	}

}
