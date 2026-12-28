import {ApplicationConfig, ErrorHandler, importProvidersFrom, provideBrowserGlobalErrorListeners} from '@angular/core';
import {HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi} from '@angular/common/http';
import {TitleStrategy, provideRouter, withComponentInputBinding, withInMemoryScrolling, withPreloading} from '@angular/router';
import {AppPositioningService} from '@src/AppPositioningService';
import {AppTooltipConfig} from '@src/AppTooltipConfig';
import {OfflineOnlyInterceptor} from '@src/Model/Network/OfflineOnlyInterceptor';
import {AppErrorHandler} from '@src/Model/Errors/AppErrorHandler';
import {AppTitleStrategy} from '@src/Model/Meta/AppTitleStrategy';
import {RouteList} from '@src/RouteList';
import {PreloadFlaggedRoutes} from '@src/Model/Routing/PreloadFlaggedRoutes';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {CollapseModule} from 'ngx-bootstrap/collapse';
import {BsDropdownModule} from 'ngx-bootstrap/dropdown';
import {PositioningService} from 'ngx-bootstrap/positioning';
import {TooltipConfig} from 'ngx-bootstrap/tooltip';

export const config: ApplicationConfig = {
	providers: [
		provideRouter(
			RouteList.routes,
			withComponentInputBinding(),
			withInMemoryScrolling({scrollPositionRestoration: 'enabled'}),
			withPreloading(PreloadFlaggedRoutes),
		),
		provideHttpClient(withFetch(), withInterceptorsFromDi()),
		{provide: HTTP_INTERCEPTORS, useClass: OfflineOnlyInterceptor, multi: true},
		{provide: TooltipConfig, useClass: AppTooltipConfig},
		{provide: PositioningService, useClass: AppPositioningService},
		{provide: TitleStrategy, useClass: AppTitleStrategy},
		importProvidersFrom([
			BrowserAnimationsModule,
			CollapseModule,
			BsDropdownModule,
		]),
		{provide: ErrorHandler, useClass: AppErrorHandler},
		provideBrowserGlobalErrorListeners(),
	],
};
