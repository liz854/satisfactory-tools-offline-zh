import {Injectable} from '@angular/core';
import {CalculatorTab} from '@src/Components/Planner/Panels/Calculator/CalculatorTab';
import {CalculatorTabBadge} from '@src/Components/Planner/Panels/Calculator/CalculatorTabBadge';
import {Data} from '@src/Model/Data/Data';
import {EnabledRecipesResolver} from '@src/Model/Planner/EnabledRecipesResolver';
import {Plan} from '@src/Model/Planner/Plan';
import {PlanSettings} from '@src/Model/Planner/PlanSettings';

@Injectable({providedIn: 'root'})
export class CalculatorTabBadgeResolver
{

	public constructor(private readonly enabledRecipes: EnabledRecipesResolver)
	{
	}

	public badge(tab: CalculatorTab, plan: Plan | null, settings: PlanSettings | null, data: Data | null): CalculatorTabBadge | null
	{
		if (!settings) {
			return null;
		}
		switch (tab) {
			case 'request':
				return plan ? this.count(plan.requests.filter(request => request.itemClassName !== '').length, 'item', '个生产目标物品') : null;
			case 'input':
				return plan ? this.count(plan.inputs.filter(input => input.itemClassName !== '').length, 'item', '个已有输入物品') : null;
			case 'recipes': {
				if (!data) return null;
				const enabled = this.enabledRecipes.resolve(settings, data);
				const recipes = data.getRecipesForMachines();
				return this.ratio(recipes.filter(recipe => enabled.has(recipe.className)).length, recipes.length, '个配方已启用');
			}
			case 'machines': {
				if (!data) return null;
				const disabled = new Set(settings.disabledMachines ?? []);
				const machines = data.getProductionMachines();
				return this.ratio(machines.filter(machine => !disabled.has(machine.className)).length, machines.length, '台机器已启用');
			}
			case 'byproducts': {
				if (!data) return null;
				const disabled = new Set(settings.disabledByproducts ?? []);
				const items = data.getAutomatableItems();
				return this.ratio(items.filter(item => !disabled.has(item.className)).length, items.length, '种副产物允许利用');
			}
			case 'resources': {
				if (!data) return null;
				const limits = settings.resourceLimits ?? {};
				const disabled = new Set(settings.disabledResources ?? []);
				const available = data.resources.filter(className =>
					!disabled.has(className) && (limits[className] === undefined || limits[className] > 0));
				return this.ratio(available.length, data.resources.length, '种原材料可用');
			}
			case 'power': {
				if (!data) return null;
				const enabled = settings.enabledFuels ?? {};
				let total = 0;
				let on = 0;
				data.getPowerGenerators().forEach(generator => {
					const fuels = enabled[generator.className] ?? [];
					generator.fuel.forEach(fuel => {
						total++;
						if (fuels.includes(fuel.item.className)) on++;
					});
				});
				// "0/17" read like an amount of power.
				return total > 0 && on === 0
					? {text: '关', description: '方案不自行发电'}
					: this.ratio(on, total, '种燃料已启用');
			}
			case 'sink': {
				if (!data) return null;
				const sinkable = data.items.filter(item => item.isSinkable());
				return this.ratio(settings.sinkableItems?.length ?? 0, sinkable.length, '种物品可投入回收器');
			}
			case 'sloops':
				return this.count(settings.maxSloops ?? 0, 'somersloop', '颗索莫晶体可用');
			case 'overclocking': {
				const overrides = (settings.recipeClockSpeeds?.length ?? 0) + (settings.machineClockSpeeds?.length ?? 0);
				const defaultClock = settings.defaultClockSpeed ?? 100;
				return overrides > 0
					? {text: `${defaultClock}% +${overrides}`, description: `机器默认以 ${defaultClock}% 运行，其中 ${overrides} 项配方或机器按各自超频速度运行`}
					: {text: `${defaultClock}%`, description: `所有机器以 ${defaultClock}% 默认速度运行`};
			}
			case 'optimisation': {
				const optimisation = settings.optimisation;
				const goals = [
					optimisation?.rawResources ?? true,
					optimisation?.inputs ?? true,
					optimisation?.power ?? true,
					optimisation?.machines ?? false,
				];
				return this.ratio(goals.filter(Boolean).length, goals.length, '个优化目标已启用');
			}
			default:
				return null;
		}
	}

	private count(value: number, noun: string, rest: string): CalculatorTabBadge
	{
		void noun;
		return {text: String(value), description: `${value} ${rest}`};
	}

	private ratio(part: number, total: number, rest: string): CalculatorTabBadge | null
	{
		void rest;
		return total > 0 ? {text: `${part}/${total}`, description: `${total} 项中启用 ${part} 项`} : null;
	}

}
