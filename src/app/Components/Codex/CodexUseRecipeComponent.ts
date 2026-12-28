import {Component, ChangeDetectionStrategy, Input, computed, signal} from '@angular/core';
import {FaIconComponent} from '@fortawesome/angular-fontawesome';
import {faCheck} from '@fortawesome/free-solid-svg-icons';
import {CodexPlanRequests} from '@src/Components/Codex/CodexPlanRequests';
import {Recipe} from '@src/Model/Data/Entities/Recipe';

/** "Use this recipe": turns the recipe on in the plan the codex belongs to. */
@Component({
	selector: 'codex-use-recipe',
	template: `
		@if (target(); as target) {
			@if (recipe(); as recipe) {
				<div class="d-flex align-items-center flex-wrap column-gap-3 row-gap-1">
					@if (isOn()) {
						<span class="text-success small"><fa-icon [icon]="faCheck" class="me-1"></fa-icon>已在“{{ planName() }}”中启用</span>
					} @else if (editable()) {
						<button type="button" class="btn btn-sm btn-success" (click)="use()">使用此配方</button>
						<span class="small text-secondary">在“{{ planName() }}”中启用此配方，可随时撤销。</span>
					} @else {
						<span class="small text-secondary">“{{ planName() }}”的配方由所属文件夹或父方案统一设置。</span>
					}
				</div>
			}
		}
	`,
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [FaIconComponent],
	styles: `
		:host {
			display: block;
		}
	`,
})
export class CodexUseRecipeComponent
{

	public readonly faCheck = faCheck;

	private readonly recipeSignal = signal<Recipe | null>(null);

	@Input({required: true})
	public set recipeEntity(value: Recipe)
	{
		this.recipeSignal.set(value);
	}

	protected readonly target = computed(() => this.requests.target());

	/** Only machine recipes go into a plan. */
	protected readonly recipe = computed(() => {
		const recipe = this.recipeSignal();
		return recipe !== null && recipe.producedIn.length > 0 && !recipe.inBuildGun ? recipe : null;
	});

	protected readonly isOn = computed(() => {
		const target = this.target();
		const recipe = this.recipe();
		return target !== null && recipe !== null && this.requests.isRecipeOn(recipe, target.plan);
	});

	protected readonly editable = computed(() => {
		const target = this.target();
		return target !== null && this.requests.recipesEditable(target.plan);
	});

	public constructor(private readonly requests: CodexPlanRequests)
	{
	}

	protected planName(): string
	{
		return this.target()?.plan.name || '未命名方案';
	}

	protected use(): void
	{
		const recipe = this.recipe();
		if (recipe !== null) {
			this.requests.useRecipe(recipe.className);
		}
	}

}
