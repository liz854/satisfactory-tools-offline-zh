import {provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {RootComponent} from '@src/Components/Root/RootComponent';
import {AppStorage} from '@src/Model/Storage/AppStorage';
import {BrowserAppStorage} from '@src/Model/Storage/BrowserAppStorage';
import {config} from './config';

if (window.location.hash.startsWith('#!/')) {
	window.history.replaceState(null, '', window.location.hash.substring(2));
}

// ngx-bootstrap 的 dropdownToggle 不调用 preventDefault()；在 <base href="/"> 下，
// <a dropdownToggle href="#"> 的默认行为会把页面整页导航到根路径 "/"。这里只阻止默认跳转，菜单照常展开。
document.addEventListener('click', (event: MouseEvent) => {
	const target = event.target instanceof Element ? event.target.closest('a[dropdownToggle]') : null;
	if (target && (target.getAttribute('href') === '#' || target.getAttribute('href') === '')) {
		event.preventDefault();
	}
}, true);

const storage: AppStorage = new BrowserAppStorage();
bootstrapApplication(RootComponent, {
	...config,
	providers: [
		provideZoneChangeDetection(),
		...config.providers,
		{provide: AppStorage, useValue: storage},
	],
}).catch((err: unknown) => {
	console.error(err);
	document.dispatchEvent(new CustomEvent('sftools:boot-failed', {detail: err}));
});
