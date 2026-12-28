'use strict';

/**
 * 幸福工厂工具（离线汉化版）本地静态服务器
 * 零第三方依赖（仅用 Node.js 内置模块）。
 * 只伺服当前目录下 app/ 内的本地静态文件，不提供任何后端 API，也不向外发起任何连接。
 * 仅监听 127.0.0.1（本机回环地址），外部机器无法访问。
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const {exec} = require('child_process');

const ROOT_DIR = path.resolve(__dirname, 'app');
if (!fs.existsSync(path.join(ROOT_DIR, 'index.html'))) {
	console.error('[错误] 找不到 app/index.html。请确认本脚本与 app 文件夹放在同一目录。');
	process.exit(1);
}

const MIME = {
	'.html': 'text/html; charset=utf-8',
	'.htm': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.cjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.map': 'application/json; charset=utf-8',
	'.wasm': 'application/wasm',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp',
	'.gif': 'image/gif',
	'.ico': 'image/x-icon',
	'.bmp': 'image/bmp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.ttf': 'font/ttf',
	'.otf': 'font/otf',
	'.txt': 'text/plain; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.webmanifest': 'application/manifest+json; charset=utf-8',
	'.sft': 'application/json; charset=utf-8',
	'.mp3': 'audio/mpeg',
	'.ogg': 'audio/ogg',
	'.mp4': 'video/mp4',
};

const CSP = "default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'none'; base-uri 'self'";

function parseArgs(argv) {
	const opts = {port: Number(process.env.SFT_PORT) || 8080, open: process.env.SFT_NO_OPEN !== '1'};
	for (let i = 2; i < argv.length; i++) {
		const a = argv[i];
		if (a === '--no-open') opts.open = false;
		else if (a === '--open') opts.open = true;
		else if (a === '--port' && argv[i + 1]) opts.port = Number(argv[++i]);
		else if (a.startsWith('--port=')) opts.port = Number(a.slice(7));
	}
	if (!Number.isInteger(opts.port) || opts.port < 1 || opts.port > 65535) opts.port = 8080;
	return opts;
}

function resolveFile(urlPath) {
	let decoded;
	try {
		decoded = decodeURIComponent(urlPath);
	} catch {
		return {error: 400};
	}
	if (decoded.includes('\0')) return {error: 400};
	// 统一分隔符并阻止路径穿越
	decoded = decoded.replace(/\\/g, '/').replace(/^\/+/, '');
	const fullPath = path.resolve(ROOT_DIR, decoded);
	const rootPrefix = ROOT_DIR.endsWith(path.sep) ? ROOT_DIR : ROOT_DIR + path.sep;
	if (fullPath !== ROOT_DIR && !fullPath.startsWith(rootPrefix)) {
		return {error: 403};
	}
	try {
		const stat = fs.statSync(fullPath);
		if (stat.isFile()) return {filePath: fullPath, size: stat.size, mtime: stat.mtimeMs};
		if (stat.isDirectory()) {
			const idx = path.join(fullPath, 'index.html');
			if (fs.existsSync(idx) && fs.statSync(idx).isFile()) {
				return {filePath: idx, size: fs.statSync(idx).size, mtime: fs.statSync(idx).mtimeMs};
			}
		}
	} catch {
		// fall through to SPA / 404
	}

	// SPA 回退：无扩展名的前端路由（如 /stable-23855724/planner、/help/getting-started）交给 index.html
	// 带扩展名的静态资源或 /data/、/assets/ 下不存在的文件一律返回 404，绝不返回 HTML 冒充数据。
	const lastSeg = decoded.split('/').pop() || '';
	const hasExt = /\.[A-Za-z0-9]{1,8}$/.test(lastSeg);
	if (!hasExt && !decoded.startsWith('data/') && !decoded.startsWith('assets/')) {
		const idx = path.join(ROOT_DIR, 'index.html');
		return {filePath: idx, size: fs.statSync(idx).size, mtime: fs.statSync(idx).mtimeMs};
	}
	return {error: 404};
}

function createServer(opts) {
	const server = http.createServer((req, res) => {
		const method = req.method || 'GET';
		if (method !== 'GET' && method !== 'HEAD') {
			res.writeHead(405, {'Content-Type': 'text/plain; charset=utf-8', 'Allow': 'GET, HEAD'});
			res.end('Method Not Allowed');
			return;
		}

		// 明确拒绝任何 API 请求，离线版不存在后端接口
		const pathname = (req.url || '/').split('?')[0].split('#')[0];
		if (pathname.startsWith('/v1/') || pathname.startsWith('/api/')) {
			res.writeHead(404, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
			res.end(JSON.stringify({error: 'offline', message: '离线版不提供网络 API。'}));
			return;
		}

		const resolved = resolveFile(pathname === '/' ? '/index.html' : pathname);
		if (resolved.error) {
			res.writeHead(resolved.error, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
			res.end(resolved.error === 404 ? 'Not Found (离线版本地文件不存在)' : 'Bad Request');
			return;
		}

		const ext = path.extname(resolved.filePath).toLowerCase();
		const mime = MIME[ext] || 'application/octet-stream';
		const etag = `"${resolved.size.toString(16)}-${Math.floor(resolved.mtime).toString(16)}"`;
		const headers = {
			'Content-Type': mime,
			'Content-Length': resolved.size,
			'ETag': etag,
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': CSP,
			'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
		};
		if (req.headers['if-none-match'] === etag) {
			res.writeHead(304, headers);
			res.end();
			return;
		}
		res.writeHead(200, headers);
		if (method === 'HEAD') {
			res.end();
			return;
		}
		const stream = fs.createReadStream(resolved.filePath);
		stream.on('error', () => {
			if (!res.headersSent) res.writeHead(500);
			res.end();
		});
		stream.pipe(res);
	});

	return server;
}

function tryListen(server, port, attempt) {
	server.once('error', (err) => {
		if (err && err.code === 'EADDRINUSE' && attempt < 20) {
			tryListen(server, port + 1, attempt + 1);
		} else {
			console.error('[错误] 无法启动本地端口：', err && err.message ? err.message : err);
			process.exit(1);
		}
	});
	server.listen(port, '127.0.0.1', () => {
		const actualPort = server.address().port;
		const url = `http://127.0.0.1:${actualPort}/`;
		console.log('');
		console.log('======================================================');
		console.log('  幸福工厂工具 · 离线汉化版 已启动');
		console.log(`  本地地址：${url}`);
		console.log(`  运行时：${process.execPath} (${process.version})`);
		console.log('  全部数据与计算均在本机完成，无任何联网请求。');
		console.log('  关闭本窗口（或按 Ctrl+C）即可停止服务。');
		console.log('======================================================');
		console.log('');
		if (opts.open) {
			exec(`start "" "${url}"`, {windowsHide: true}, () => {});
		}
	});
}

const opts = parseArgs(process.argv);
const server = createServer(opts);
tryListen(server, opts.port, 0);
