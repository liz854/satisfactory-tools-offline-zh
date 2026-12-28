import {EN_ALIASES_BY_ZH, ENTITY_ZH_DESC, ENTITY_ZH_NAME} from './EntityLocalizationData';

/** 按 className 返回官方简体中文显示名，找不到时回退到原始名称。 */
export function localizeEntityName(className: string, fallback: string): string
{
	return ENTITY_ZH_NAME[className] ?? fallback;
}

/** 按 className 返回中文简介，找不到时回退到原始简介。 */
export function localizeEntityDescription(className: string, fallback: string): string
{
	return ENTITY_ZH_DESC[className] ?? fallback;
}

/** 中文显示名对应的英文原名列表（用于英文查询与首字母缩写搜索）。 */
export function englishAliasesFor(zhName: string): readonly string[]
{
	return EN_ALIASES_BY_ZH[zhName] ?? [];
}

/** 全部英文原名，供拼写纠错词库使用。 */
export function allEnglishNames(): string[]
{
	const out: string[] = [];
	for (const aliases of Object.values(EN_ALIASES_BY_ZH)) {
		for (const alias of aliases) {
			out.push(alias);
		}
	}
	return out;
}
