window.__ModuleLoader__.load({
	id: "@58fly/dsh-aoci-panel",
	factory: (require) => {
		var module = { exports: {} };
		let react = require("react");

		const CSS = [
			".aoci-panel{display:flex;flex-direction:column;min-height:100%;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}",
			".aoci-head{display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap;position:sticky;top:0;background:var(--dsw-alias-bg-base);z-index:2}",
			".aoci-title{font-weight:600;font-size:13px}",
			".aoci-spacer{flex:1}",
			".aoci-body{padding:12px 14px 168px;display:flex;flex-direction:column;gap:10px}",
			".aoci-card{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:8px;padding:10px 12px}",
			".aoci-card>h4{margin:0 0 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);font-weight:600}",
			".aoci-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px 12px}",
			".aoci-kv{display:flex;flex-direction:column;gap:1px;min-width:0}",
			".aoci-kv-row{display:flex;gap:6px;align-items:baseline;min-width:0}",
			".aoci-kv-row>.aoci-k{flex:0 0 96px}",
			".aoci-k{color:var(--dsw-alias-label-secondary);font-size:11px}",
			".aoci-v{word-break:break-all;font-variant-numeric:tabular-nums;font-size:12px}",
			".aoci-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
			".aoci-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:1px 8px;font-size:11px;background:var(--dsw-alias-bg-layer-2)}",
			".aoci-chip.ok{color:var(--dsw-alias-state-success-primary);border-color:currentColor}",
			".aoci-chip.bad{color:var(--dsw-alias-state-error-primary);border-color:currentColor}",
			".aoci-chip.warn{color:var(--dsw-alias-state-warn-primary);border-color:currentColor}",
			".aoci-btn{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;border-radius:6px;padding:3px 10px;font-size:12px;cursor:pointer}",
			".aoci-btn:hover{border-color:var(--dsw-alias-brand-primary)}",
			".aoci-card a.aoci-btn{display:inline-flex;align-items:center;text-decoration:none;color:inherit}",
			".aoci-btn:disabled{opacity:.5;cursor:default}",
			".aoci-btn.primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);border-color:transparent}",
			".aoci-input,.aoci-select{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;border-radius:6px;padding:3px 8px;font-size:12px;max-width:100%}",
			".aoci-inline-input{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;border-radius:6px;padding:3px 8px;font-size:12px;min-width:0;flex:1 1 180px}",
			".aoci-list{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;max-height:380px;overflow-y:auto}",
			".aoci-item{display:flex;gap:8px;padding:5px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);cursor:pointer;align-items:baseline}",
			".aoci-item:last-child{border-bottom:none}",
			".aoci-item:hover{background:var(--dsw-alias-bg-layer-2)}",
			".aoci-item.sel{background:var(--dsw-alias-bg-layer-2);box-shadow:inset 2px 0 0 var(--dsw-alias-brand-primary)}",
			".aoci-name{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;white-space:nowrap}",
			".aoci-tag{font-family:ui-monospace,monospace;font-size:11px;color:var(--dsw-alias-brand-primary)}",
			".aoci-f{color:var(--dsw-alias-label-secondary);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}",
			".aoci-detail{display:flex;flex-direction:column;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--dsw-alias-border-l1)}",
			".aoci-field{display:flex;gap:8px;align-items:baseline}",
			".aoci-field>b{flex:0 0 18px;color:var(--dsw-alias-brand-primary);font-family:ui-monospace,monospace;font-size:12px}",
			".aoci-field>span{flex:1;min-width:0;white-space:pre-wrap;word-break:break-word}",
			".aoci-empty{color:var(--dsw-alias-label-secondary);padding:16px;text-align:center}",
			".aoci-banner{border:1px solid var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);border-radius:8px;padding:7px 10px;font-size:12px}",
			".aoci-banner.bad{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}",
			".aoci-banner.ok{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}",
			".aoci-code{font-family:ui-monospace,monospace;font-size:11px;white-space:pre-wrap;word-break:break-all}",
			".aoci-intro{color:var(--dsw-alias-label-secondary);font-size:12px;margin:0 0 10px;white-space:pre-wrap}",
			".aoci-checks{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}",
			".aoci-check{display:flex;align-items:baseline;gap:6px;font-size:12px}",
			".aoci-check>.aoci-dot{flex:0 0 auto;font-weight:600}",
			".aoci-check.ok>.aoci-dot{color:var(--dsw-alias-state-success-primary)}",
			".aoci-check.bad>.aoci-dot{color:var(--dsw-alias-state-error-primary)}",
			".aoci-check.warn>.aoci-dot{color:var(--dsw-alias-state-warn-primary)}",
			".aoci-check .aoci-v{word-break:break-all}",
			".aoci-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px 14px;margin-bottom:10px}",
			".aoci-opt{display:flex;flex-direction:column;gap:3px;font-size:12px;min-width:0}",
			".aoci-opt>span{color:var(--dsw-alias-label-secondary);font-size:11px}",
			".aoci-opt-check{flex-direction:row;align-items:center;gap:6px;flex-wrap:wrap}",
			".aoci-pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;white-space:pre-wrap;word-break:break-all;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:8px 10px;max-height:220px;overflow:auto;margin:4px 0 8px}",
			".aoci-step{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 10px;margin-bottom:6px}",
			".aoci-step .aoci-bad{color:var(--dsw-alias-state-error-primary);font-size:12px;white-space:pre-wrap;word-break:break-word}",
			".aoci-guide-list{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:12px}",
			".aoci-guide-list li{margin:0}",
			".aoci-promptbox{display:flex;gap:6px;align-items:flex-start;margin-top:8px}",
			".aoci-promptbox .aoci-input{flex:1}",
			".aoci-sec{margin:10px 0 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);font-weight:600}",
			".aoci-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
			".aoci-subbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px}",
			".aoci-tabs{display:inline-flex;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden}",
			".aoci-tab{border:none;background:transparent;color:inherit;padding:4px 12px;font-size:12px;cursor:pointer}",
			".aoci-tab.active{background:var(--dsw-alias-bg-layer-2);font-weight:600;box-shadow:inset 0 -2px 0 var(--dsw-alias-brand-primary)}",
			".aoci-overview-list{display:flex;flex-direction:column;gap:8px}",
			".aoci-overview-row{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;cursor:pointer}",
			".aoci-overview-row:hover{background:var(--dsw-alias-bg-layer-2)}",
			".aoci-overview-row.sel{box-shadow:inset 2px 0 0 var(--dsw-alias-brand-primary)}",
			".aoci-bad{color:var(--dsw-alias-state-error-primary)}",
			".aoci-warn{color:var(--dsw-alias-state-warn-primary)}",
			".aoci-ok{color:var(--dsw-alias-state-success-primary)}",
			".aoci-timeline{display:flex;flex-direction:column;gap:2px;font-size:11px;font-family:ui-monospace,monospace}",
			".aoci-collapse-btn{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px;padding:0 4px}",
			".aoci-mini{font-size:11px;color:var(--dsw-alias-label-secondary)}",
			".aoci-prompt-card{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 8px;margin-bottom:6px;display:flex;flex-direction:column;gap:4px}",
			".aoci-scroll{overflow:auto;max-height:320px}",
			// 绑定诊断的层级：先结论、再生效层、最后细节。原来的实现把所有
			// 信息都渲染成同样重的横幅与清单，用户分不清哪条是要处理的问题。
			".aoci-verdict{display:flex;align-items:flex-start;gap:8px;border-radius:8px;padding:9px 11px;margin-bottom:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}",
			".aoci-verdict.ok{border-color:var(--dsw-alias-state-success-primary)}",
			".aoci-verdict.bad{border-color:var(--dsw-alias-state-error-primary)}",
			".aoci-verdict.warn{border-color:var(--dsw-alias-state-warn-primary)}",
			".aoci-verdict .mark{flex:0 0 auto;font-weight:700;font-size:13px;line-height:1.4}",
			".aoci-verdict.ok .mark{color:var(--dsw-alias-state-success-primary)}",
			".aoci-verdict.bad .mark{color:var(--dsw-alias-state-error-primary)}",
			".aoci-verdict.warn .mark{color:var(--dsw-alias-state-warn-primary)}",
			".aoci-verdict .body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
			".aoci-verdict .title{font-size:13px;font-weight:600;line-height:1.35}",
			".aoci-verdict .sub{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.45}",
			".aoci-layers{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}",
			".aoci-finding{border-left:2px solid var(--dsw-alias-border-l1);padding:1px 0 1px 9px;margin-bottom:8px;display:flex;flex-direction:column;gap:2px}",
			".aoci-finding.bad{border-left-color:var(--dsw-alias-state-error-primary)}",
			".aoci-finding.warn{border-left-color:var(--dsw-alias-state-warn-primary)}",
			".aoci-finding .head{font-size:12px;line-height:1.45;word-break:break-word}",
			".aoci-finding .code{font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.04em;color:var(--dsw-alias-label-secondary);text-transform:none}",
			".aoci-finding .fix{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.45}",
			".aoci-more{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px;padding:2px 0;text-align:left}",
			".aoci-more:hover{color:inherit}",
			".aoci-rowoff{opacity:.55}",
			".aoci-cog-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px}",
			".aoci-cog-card{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}",
			".aoci-cog-card .v{font-size:17px;font-weight:600;line-height:1.15;word-break:break-word}",
			".aoci-cog-card .l{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.35}",
			".aoci-cog-sub{display:inline-flex;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;margin-bottom:8px;flex-wrap:wrap}",
			".aoci-cog-sub button{border:none;background:transparent;color:inherit;padding:4px 10px;font-size:12px;cursor:pointer}",
			".aoci-cog-sub button.active{background:var(--dsw-alias-bg-layer-2);font-weight:600;box-shadow:inset 0 -2px 0 var(--dsw-alias-brand-primary)}",
			".aoci-cog-row{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 8px;margin-bottom:6px;display:flex;flex-direction:column;gap:3px}",
			".aoci-cog-row .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px}",
			".aoci-cog-row .f{font-size:12px;line-height:1.45;word-break:break-word}",
			".aoci-cog-bar{height:5px;border-radius:3px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;flex:1;min-width:40px}",
			".aoci-cog-bar i{display:block;height:100%;background:var(--dsw-alias-brand-primary)}",
			".aoci-cog-scroll{max-height:520px;overflow:auto;padding-right:4px}",
			".aoci-cog-dir{font-family:ui-monospace,monospace;font-size:11px;word-break:break-all}",
			".aoci-cog-table{display:flex;flex-direction:column;gap:4px;font-size:12px}",
			".aoci-cog-trow{display:flex;gap:8px;align-items:baseline;border-bottom:1px dashed var(--dsw-alias-border-l1);padding:4px 0}",
			".aoci-asset-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}",
			".aoci-asset-tab{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:inherit;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer}",
			".aoci-asset-tab.active{background:var(--dsw-alias-bg-layer-2);font-weight:600;box-shadow:inset 0 -2px 0 var(--dsw-alias-brand-primary)}",
			".aoci-asset-meta{display:flex;gap:12px;flex-wrap:wrap;align-items:baseline;font-size:12px;color:var(--dsw-alias-label-secondary);margin:2px 0 8px}",
			".aoci-asset-editor{width:100%;min-height:380px;box-sizing:border-box;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.55;padding:10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:inherit;resize:vertical;white-space:pre;tab-size:2}",
			".aoci-asset-ok{font-size:12px;color:var(--dsw-alias-state-success-primary);margin:2px 0 6px;word-break:break-word}",
			".aoci-asset-bad{font-size:12px;color:var(--dsw-alias-state-error-primary);margin:2px 0 6px;word-break:break-word}",
		].join("\n");

		function fmt(n) {
			const value = Number(n);
			if (!isFinite(value)) return "-";
			return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
		}

		function shortHash(value) {
			const s = String(value || "");
			return s.length > 16 ? s.slice(0, 16) + "…" : s;
		}

		function stamp(ms) {
			if (!ms) return "";
			try {
				return new Date(Number(ms)).toLocaleTimeString("zh-CN", { hour12: false });
			} catch (error) {
				return "";
			}
		}

		function stampFull(ms) {
			if (!ms) return "-";
			try {
				return new Date(Number(ms)).toLocaleString("zh-CN", { hour12: false });
			} catch (error) {
				return "-";
			}
		}

		function isoShort(value) {
			const s = String(value || "");
			if (!s) return "-";
			return s.replace("T", " ").replace(/\.\d+Z?$/, "");
		}

		/** 字节数人读格式（认知视图的资产清单用）。 */
		function bytes(n) {
			const value = Number(n);
			if (n === null || n === undefined || !isFinite(value)) return "—";
			if (value < 1024) return value + " B";
			if (value < 1024 * 1024) return (value / 1024).toFixed(1) + " KB";
			return (value / (1024 * 1024)).toFixed(1) + " MB";
		}

		/** git 的 iso-strict 时间戳压成「YYYY-MM-DD HH:mm」便于扫读。 */
		function isoMinute(value) {
			const text = String(value || "");
			if (!text) return "-";
			return text.replace("T", " ").slice(0, 16);
		}

		/** 同名同源只读端点调用；空参数不上送。 */
		function api(path, params) {
			const url = new URL(path, window.location.origin);
			const source = params || {};
			for (const key of Object.keys(source)) {
				const value = source[key];
				if (value === undefined || value === null || value === "") continue;
				url.searchParams.set(key, String(value));
			}
			return fetch(url.toString(), { headers: { accept: "application/json" } })
				.then((response) => response.json());
		}

		/**
		 * 端点 POST：宿主半为旧版时路径不存在，webServer 会回退到 SPA 的
		 * index.html（HTML 不是 JSON），把这种情况翻译成可行动的提示。
		 * 宿主半与本浏览器半随包同版发布，改端点或请求形状必须两端同步并同步 README。
		 */
		function postApi(path, payload) {
			return fetch(path, {
				method: "POST",
				headers: { "content-type": "application/json", accept: "application/json" },
				body: JSON.stringify(payload || {}),
			})
				.then((response) =>
					response.json().catch(() => ({
						error: "端点不可用：当前宿主半是旧版，请重启 DSH 加载新版 lib/index.js 后再试",
					})));
		}

		function fetchInstall(params) {
			const url = new URL("/aoci-panel/install", window.location.origin);
			const source = params || {};
			for (const key of Object.keys(source)) {
				const value = source[key];
				if (value === undefined || value === null || value === "") continue;
				url.searchParams.set(key, String(value));
			}
			return fetch(url.toString(), { headers: { accept: "application/json" } })
				.then((response) =>
					response.json().catch(() => ({
						error: "安装端点不可用：当前宿主半是旧版，请重启 DSH 加载新版 lib/index.js 后再试",
					})));
		}

		function postInstall(payload) {
			return postApi("/aoci-panel/install", payload);
		}

		/** 复制到剪贴板；不可用时降级为临时 textarea 选中复制。 */
		function copyText(text) {
			try {
				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(text);
					return;
				}
			} catch (error) {
				/* 降级处理 */
			}
			try {
				const box = document.createElement("textarea");
				box.value = text;
				box.style.position = "fixed";
				box.style.opacity = "0";
				document.body.appendChild(box);
				box.select();
				document.execCommand("copy");
				box.remove();
			} catch (error) {
				/* 忽略复制失败 */
			}
		}

		/** 环境检查行：ok / warn / bad 三态。 */
		function checkRow(state, text) {
			const tone = state === true ? "ok" : state === "warn" ? "warn" : "bad";
			return react.createElement("div", { className: "aoci-check " + tone },
				react.createElement("span", { className: "aoci-dot" }, tone === "ok" ? "✓" : tone === "warn" ? "!" : "✗"),
				react.createElement("span", { className: "aoci-v" }, text));
		}

		/** 复选框行。 */
		function optCheck(label, checked, onChange) {
			return react.createElement("label", { className: "aoci-opt aoci-opt-check" },
				react.createElement("input", { type: "checkbox", checked: checked, onChange: (event) => onChange(event.target.checked) }),
				react.createElement("span", { style: { color: "inherit", textTransform: "none", letterSpacing: "0" } }, label));
		}

		function Field(props) {
			return react.createElement("div", { className: "aoci-kv" },
				react.createElement("span", { className: "aoci-k" }, props.label),
				react.createElement("span", { className: "aoci-v" },
					props.value === "" || props.value === null || props.value === undefined ? "-" : String(props.value)));
		}

		function Chip(props) {
			return react.createElement("span", { className: "aoci-chip " + (props.tone || "") }, props.children);
		}

		/** 可折叠区块。 */
		function Collapse(props) {
			const state = react.useState(props.defaultOpen !== false);
			const open = state[0];
			const setOpen = state[1];
			return react.createElement("div", null,
				react.createElement("div", { className: "aoci-row", style: { cursor: "pointer" }, onClick: () => setOpen(!open) },
					react.createElement("span", { className: "aoci-collapse-btn" }, open ? "▾" : "▸"),
					react.createElement("span", { className: "aoci-k" }, props.title),
					props.extra || null),
				open ? props.children : null);
		}

		function countDrift(drift) {
			if (!drift) return [];
			const keys = [["missing", "缺失"], ["orphan", "孤儿"], ["stale", "陈旧"], ["unbaselined", "未基线"], ["line_ending_only", "仅行尾"], ["observed_new", "新增观察"], ["observed_changed", "变更观察"], ["observed_removed", "移除观察"]];
			const out = [];
			for (const pair of keys) {
				const list = drift[pair[0]];
				if (list && list.length > 0) out.push({ label: pair[1], count: list.length, files: list });
			}
			return out;
		}

		/** 把紧凑标签 `A+B+C+[D]+E` 按元卷词典解成中文含义。 */
		function decodeTag(tag, dictionary, domain) {
			const s = String(tag || "");
			if (s.length < 4) return null;
			const dict = dictionary && dictionary[domain] ? dictionary[domain] : null;
			const a = s.charAt(0);
			const b = s.charAt(1);
			const c = s.charAt(2);
			const e = s.charAt(s.length - 1);
			const d = s.length > 4 ? s.slice(3, s.length - 1) : "";
			const pick = (group, key) => {
				if (!dict || !dict[group]) return "";
				return dict[group][key] || "";
			};
			return [
				pick("A", a) ? pick("A", a) : a,
				pick("B", b) ? pick("B", b) : b,
				pick("C", c) ? pick("C", c) : c,
				d ? "D:" + d : "",
				pick("E", e) ? pick("E", e) : e,
			].filter((item) => item !== "");
		}

		/** 工作区行的治理徽章。 */
		function statusChips(item) {
			const chips = [];
			if (!item.hasIndex) {
				chips.push(react.createElement(Chip, { key: "no", tone: "warn" }, "未初始化"));
				return chips;
			}
			const gov = item.governance;
			const check = item.check;
			const status = item.status;
			const aligned = check ? check.governanceAligned : gov ? gov.governance_aligned === true : status ? null : null;
			if (aligned === true) chips.push(react.createElement(Chip, { key: "al", tone: "ok" }, "已对齐"));
			else if (aligned === false) chips.push(react.createElement(Chip, { key: "al", tone: "bad" }, "未对齐"));
			else chips.push(react.createElement(Chip, { key: "al", tone: "warn" }, item.cliError ? "无治理事实" : "…"));
			if (gov) {
				if (gov.recovery_pending) chips.push(react.createElement(Chip, { key: "rec", tone: "bad" }, "Recovery 待处理"));
				if (Number(gov.pending_transactions) > 0) chips.push(react.createElement(Chip, { key: "tx", tone: "bad" }, "事务 " + fmt(gov.pending_transactions)));
				if (gov.budget) chips.push(react.createElement(Chip, { key: "bud", tone: gov.budget.status === "healthy" ? "ok" : "warn" }, "预算 " + gov.budget.status));
			}
			if (status && status.reports_pending > 0) chips.push(react.createElement(Chip, { key: "rep", tone: "warn" }, "报告 " + fmt(status.reports_pending)));
			return chips;
		}

		/** 工作区行的卷状态。 */
		function volumeText(item) {
			const states = item.volumeStates || {};
			const keys = Object.keys(states);
			if (keys.length === 0) return "-";
			return keys.map((key) => key + ":" + states[key]).join(" ");
		}

		/** 按 DSH home 取可选补丁目标（新旧 home 兼容）。 */
		function patchTargetsOf(dsh) {
			const targets = (dsh && dsh.targets) || [{ target: "home", label: "DSH home（全局生效）" }];
			return targets.map((item) => item.target);
		}

		function patchTargetLabels(dsh) {
			const targets = (dsh && dsh.targets) || [{ target: "home", label: "DSH home（全局生效）" }];
			return targets.map((item) => item.label || item.target);
		}

		/**
		 * 安装向导：仓库尚无 aoci.txt 时的引导式安装。
		 * 环境预检 → 选项 → 动作预览 → 执行（aoci init / scan / DSH 补丁行）→ 后续步骤。
		 */
		function InstallWizard(props) {
			const repo = String(props.repo || "");
			const bin = String(props.bin || "");
			const [plan, setPlan] = react.useState(null);
			const [planErr, setPlanErr] = react.useState("");
			const [planBusy, setPlanBusy] = react.useState(true);
			const [binDirInput, setBinDirInput] = react.useState("");
			const [dshHomeInput, setDshHomeInput] = react.useState("");
			const [dirty, setDirty] = react.useState(false);
			const [opts, setOpts] = react.useState(null);
			const [installing, setInstalling] = react.useState(false);
			const [result, setResult] = react.useState(null);

			function fetchPlan() {
				setPlanBusy(true);
				setPlanErr("");
				setResult(null);
				fetchInstall({
					repo: repo,
					bin: bin,
					binDir: dirty ? binDirInput : "",
					dshHome: dirty ? dshHomeInput : "",
				}).then((res) => {
					setPlanBusy(false);
					if (!res || res.error) {
						setPlanErr(String((res && res.error) || "预检失败"));
						setPlan(null);
						return;
					}
					setPlan(res);
					setBinDirInput(res.binDir || "");
					setDshHomeInput((res.dsh && res.dsh.home) || "");
					setDirty(false);
					if (props.onBinDir && res.binDir) props.onBinDir(res.binDir);
					setOpts({
						locale: res.defaults && res.defaults.locale ? res.defaults.locale : "zh-CN",
						scopeProfile: res.defaults && res.defaults.scopeProfile ? res.defaults.scopeProfile : "production",
						hooks: !!(res.defaults && res.defaults.hooks),
						agent: res.defaults && res.defaults.agent ? res.defaults.agent : "",
						integrateDsh: res.defaults ? res.defaults.integrateDsh !== false : true,
						runScan: !(res.defaults && res.defaults.runScan === false),
						patchTarget: (res.defaults && res.defaults.patchTarget) || ((res.dsh && res.dsh.target) || "home"),
					});
				}).catch((error) => {
					setPlanBusy(false);
					setPlanErr(String(error && error.message ? error.message : error));
				});
			}

			react.useEffect(() => {
				fetchPlan();
			}, [repo, bin]);

			function onInstall() {
				if (!plan || plan.hasIndex || installing) return;
				setInstalling(true);
				postInstall({
					repo: repo,
					bin: plan.bin || bin,
					locale: opts.locale,
					scopeProfile: opts.scopeProfile,
					hooks: opts.hooks,
					agent: opts.agent,
					integrateDsh: opts.integrateDsh,
					runScan: opts.runScan,
					patchTarget: opts.patchTarget,
					dshHome: dshHomeInput,
				}).then((res) => {
					setInstalling(false);
					setResult(res || { error: "空响应" });
				}).catch((error) => {
					setInstalling(false);
					setResult({ error: String(error && error.message ? error.message : error) });
				});
			}

			const kids = [];
			kids.push(react.createElement("p", { className: "aoci-intro", key: "intro" },
				"AOCI 是模型生成、模型读取的仓库级认知层（aoci.txt 索引 + .aoci/ 治理资产）。安装会在该仓库生成索引骨架、治理配置与 AGENTS.md 认知契约区块（不伪造任何项目条目），可选建立基线指纹，并接入 DSH 会话工具。"));
			if (plan && plan.aociCliVersion) {
				kids.push(react.createElement("div", { className: "aoci-mini", key: "cliver" }, "aoci CLI：" + plan.aociCliVersion));
			}

			if (planBusy) kids.push(react.createElement("div", { className: "aoci-empty", key: "busy" }, "正在检测安装环境…"));
			if (planErr) kids.push(react.createElement("div", { className: "aoci-banner bad", key: "perr" }, planErr));

			// 这一页只做一件事：给「当前选中的这个仓库」建立 AOCI 索引。
			// CLI 装没装、索引建没建是两个独立判据 —— 混在一个绿勾里，
			// 已装 CLI 的人会以为按钮在问「要不要装 aoci」。
			if (plan && !plan.hasIndex) {
				const checks = [];
				checks.push(checkRow(true, "目标仓库：" + plan.repo + "（此仓库尚未建立 AOCI 索引）"));
				checks.push(checkRow(!!plan.bin, plan.bin
					? "aoci CLI 已就绪（全局）：" + plan.bin
					: "未探测到 aoci 可执行文件；可修改目录后重新检测（CLI 来自官方仓库 aoci-spec/aoci-code）"));
				const dsh = plan.dsh || {};
				if (!dsh.home) {
					checks.push(checkRow("warn", "未定位到 DSH home；可在下方填写"));
				} else if (dsh.integrated) {
					checks.push(checkRow(true, "DSH 已接入该仓库（补丁行 id=" + dsh.integratedRowId + "，serverName=" + (dsh.integratedServerName || "?") + "）"));
				} else {
					checks.push(checkRow(true, "DSH home：" + dsh.home + (dsh.patchExists ? "" : "（补丁文件将新建）")));
				}
				if (dsh.homes && dsh.homes.length > 1) {
					checks.push(checkRow("warn", "检测到多个 DSH home（新旧并存）：" + dsh.homes.join(" 、 ") + " —— 写入默认第一个，旧 home 只读兼容不改写"));
				}
				kids.push(react.createElement("div", { key: "checks" },
					react.createElement("div", { className: "aoci-sec" }, "环境检查"),
					react.createElement("div", { className: "aoci-checks" }, checks),
					react.createElement("div", { className: "aoci-row" },
						react.createElement("input", {
							className: "aoci-inline-input",
							placeholder: "aoci 可执行目录",
							value: binDirInput,
							onChange: (event) => { setBinDirInput(event.target.value); setDirty(true); },
						}),
						react.createElement("input", {
							className: "aoci-inline-input",
							placeholder: "DSH home（默认自动探测）",
							value: dshHomeInput,
							onChange: (event) => { setDshHomeInput(event.target.value); setDirty(true); },
						}),
						react.createElement("button", { className: "aoci-btn", disabled: planBusy || !dirty, onClick: fetchPlan }, "重新检测"))));

				if (opts) {
					const sel = (key, values, labels) => react.createElement("div", { className: "aoci-opt" },
						react.createElement("span", null, labels.title),
						react.createElement("select", {
							className: "aoci-select",
							value: opts[key],
							onChange: (event) => setOpts(Object.assign({}, opts, { [key]: event.target.value })),
						}, values.map((value, index) => react.createElement("option", { key: value, value: value }, labels.items[index]))));
					kids.push(react.createElement("div", { key: "opts" },
						react.createElement("div", { className: "aoci-sec" }, "安装选项"),
						react.createElement("div", { className: "aoci-opts" },
							sel("locale", ["zh-CN", "en-US"], { title: "项目 Locale", items: ["zh-CN 简体中文", "en-US English"] }),
							sel("scopeProfile", ["production", "full"], { title: "Managed Scope 配置", items: ["production（默认）", "full"] }),
							sel("agent", ["", "claude", "codex", "cursor", "opencode", "qoder", "all"], { title: "其他 Agent 接入（可选）", items: ["不接入", "claude（.mcp.json）", "codex（.codex/config.toml）", "cursor", "opencode", "qoder", "all"] }),
							sel("patchTarget", patchTargetsOf(dsh), { title: "DSH 补丁目标", items: patchTargetLabels(dsh) })),
						react.createElement("div", { className: "aoci-opts" },
							optCheck("接入 DSH：向补丁目标追加该仓库的 aoci MCP 服务器行（写前备份；重启 DSH 后生效）", opts.integrateDsh, (value) => setOpts(Object.assign({}, opts, { integrateDsh: value }))),
							optCheck("安装后执行 aoci scan 建立基线指纹（.aoci/baseline.json）", opts.runScan, (value) => setOpts(Object.assign({}, opts, { runScan: value }))),
							optCheck("同时安装宿主支持的生命周期 hook（Claude 写前 / Codex 压缩）", opts.hooks, (value) => setOpts(Object.assign({}, opts, { hooks: value }))))));

					const lines = [];
					lines.push("aoci init --repo <仓库> --locale " + opts.locale + " --scope-profile " + opts.scopeProfile + (opts.hooks ? " --hooks" : "") + (opts.agent ? " --agent " + opts.agent : ""));
					if (opts.runScan) lines.push("aoci scan --repo <仓库>");
					kids.push(react.createElement("div", { key: "preview" },
						react.createElement("div", { className: "aoci-sec" }, "将执行"),
						react.createElement("div", { className: "aoci-pre" }, lines.join("\n"))));
					if (opts.integrateDsh && dsh.block) {
						kids.push(react.createElement("div", { key: "previewYaml" },
							react.createElement("div", { className: "aoci-sec" }, "将追加到 " + (dsh.patchPath || "cordis.patch.yml")),
							react.createElement("div", { className: "aoci-pre" }, dsh.block)));
					}

					kids.push(react.createElement("div", { className: "aoci-row", key: "action" },
						react.createElement("button", { className: "aoci-btn primary", disabled: !plan.bin || installing, onClick: onInstall }, installing ? "初始化中…" : "为此仓库建立 AOCI 索引"),
						react.createElement("span", { className: "aoci-k" }, "安装只写入该仓库的 AOCI 资产" + (opts.integrateDsh ? " 与 DSH 组合补丁行" : "") + "，不触碰业务代码。")));
				}
			}

			if (plan && plan.hasIndex) {
				kids.push(react.createElement("div", { className: "aoci-empty", key: "done" }, "此仓库已经有 AOCI 索引，不需要再初始化。点顶部「刷新」查看当前状态。"));
			}

			if (result) {
				const rkids = [];
				if (result.error) rkids.push(react.createElement("div", { className: "aoci-banner bad", key: "rerr" }, String(result.error)));
				for (const step of result.steps || []) {
					const ok = step.ran && step.exitCode === 0;
					rkids.push(react.createElement("div", { className: "aoci-step", key: step.key },
						react.createElement("div", { className: "aoci-row" },
							react.createElement(Chip, { tone: ok ? "ok" : "bad" }, ok ? "✓ 完成" : (step.ran ? "✗ exit=" + String(step.exitCode) : "✗ 未执行")),
							react.createElement("span", { className: "aoci-k" }, step.title)),
						step.command ? react.createElement("div", { className: "aoci-code" }, step.command) : null,
						step.output ? react.createElement("div", { className: "aoci-pre" }, step.output) : null,
						step.error ? react.createElement("div", { className: "aoci-bad" }, String(step.error)) : null,
						step.yaml ? react.createElement("div", null,
							react.createElement("div", { className: "aoci-k" }, "自动追加失败；可手动把下段追加到补丁目标："),
							react.createElement("div", { className: "aoci-pre" }, step.yaml)) : null));
				}
				if (result.ok) {
					const promptText = result.prompt || "";
					rkids.push(react.createElement("div", { key: "guide" },
						react.createElement("div", { className: "aoci-sec" }, "后续步骤"),
						react.createElement("ol", { className: "aoci-guide-list" }, (result.guide || []).map((item, index) => react.createElement("li", { key: index }, item))),
						react.createElement("div", { className: "aoci-promptbox" },
							react.createElement("input", { className: "aoci-input", readOnly: true, value: promptText }),
							react.createElement("button", { className: "aoci-btn", onClick: () => copyText(promptText) }, "复制提示词")),
						react.createElement("div", { className: "aoci-row", style: { marginTop: "8px" } },
							react.createElement("button", { className: "aoci-btn", onClick: props.onInstalled }, "刷新面板"))));
				}
				kids.push(react.createElement("div", { key: "result" },
					react.createElement("div", { className: "aoci-sec" }, result.ok ? "安装结果" : "安装失败"),
					rkids));
			}

			return react.createElement("div", { className: "aoci-card" },
				react.createElement("h4", null, "初始化此仓库的 AOCI"),
				kids);
		}

		/** 多仓库批量初始化（0.3.0）。 */
		function BatchWizard(props) {
			const [plan, setPlan] = react.useState(null);
			const [checked, setChecked] = react.useState({});
			const [busy, setBusy] = react.useState(true);
			const [err, setErr] = react.useState("");
			const [opts, setOpts] = react.useState({ locale: "zh-CN", scopeProfile: "production", agent: "", hooks: false, runScan: true, integrateDsh: true, patchTarget: "home" });
			const [running, setRunning] = react.useState(false);
			const [result, setResult] = react.useState(null);

			react.useEffect(() => {
				setBusy(true);
				fetchInstall({ repo: "", bin: props.bin || "" }).then((res) => {
					setBusy(false);
					if (res && res.error) setErr(String(res.error));
					else {
						setPlan(res);
						setOpts((prev) => Object.assign({}, prev, {
							patchTarget: (res.dsh && res.dsh.target) || "home",
						}));
					}
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}, []);

			const repos = (props.repos || []).filter((item) => !item.hasIndex);
			const selected = Object.keys(checked).filter((key) => checked[key]);

			function onRun() {
				if (selected.length === 0 || running) return;
				setRunning(true);
				setResult(null);
				postInstall({
					repos: selected,
					bin: (plan && plan.bin) || props.bin || "",
					locale: opts.locale,
					scopeProfile: opts.scopeProfile,
					agent: opts.agent,
					hooks: opts.hooks,
					runScan: opts.runScan,
					integrateDsh: opts.integrateDsh,
					patchTarget: opts.patchTarget,
				}).then((res) => {
					setRunning(false);
					setResult(res || { error: "空响应" });
				}).catch((error) => {
					setRunning(false);
					setResult({ error: String(error && error.message ? error.message : error) });
				});
			}

			const kids = [];
			kids.push(react.createElement("p", { className: "aoci-intro", key: "intro" },
				"批量初始化：对多个未构建 AOCI 的工作区依次执行 aoci init（+scan）并各自接入 DSH。每个仓库使用独立的行 id / serverName（防碰撞），按顺序执行。"));
			if (plan && plan.aociCliVersion) {
				kids.push(react.createElement("div", { className: "aoci-mini", key: "cliver" }, "aoci CLI：" + plan.aociCliVersion));
			}
			if (busy) kids.push(react.createElement("div", { className: "aoci-empty", key: "busy" }, "正在检测…"));
			if (err) kids.push(react.createElement("div", { className: "aoci-banner bad", key: "err" }, err));
			if (plan && plan.error) kids.push(react.createElement("div", { className: "aoci-banner bad", key: "planerr" }, String(plan.error)));
			if (repos.length === 0) {
				kids.push(react.createElement("div", { className: "aoci-empty", key: "none" }, "所有注册工作区都已初始化 AOCI。"));
			} else {
				kids.push(react.createElement("div", { key: "pick" },
					react.createElement("div", { className: "aoci-sec" }, "选择工作区（" + selected.length + "/" + repos.length + "）"),
					react.createElement("div", { className: "aoci-checks" },
						repos.map((item) => optCheck(
							(item.title || item.path) + " —— " + item.path,
							!!checked[item.path],
							(value) => setChecked(Object.assign({}, checked, { [item.path]: value })))))));
				kids.push(react.createElement("div", { key: "opts" },
					react.createElement("div", { className: "aoci-sec" }, "统一选项"),
					react.createElement("div", { className: "aoci-opts" },
						react.createElement("div", { className: "aoci-opt" },
							react.createElement("span", null, "项目 Locale"),
							react.createElement("select", { className: "aoci-select", value: opts.locale, onChange: (e) => setOpts(Object.assign({}, opts, { locale: e.target.value })) },
								react.createElement("option", { value: "zh-CN" }, "zh-CN 简体中文"),
								react.createElement("option", { value: "en-US" }, "en-US English"))),
						react.createElement("div", { className: "aoci-opt" },
							react.createElement("span", null, "Managed Scope"),
							react.createElement("select", { className: "aoci-select", value: opts.scopeProfile, onChange: (e) => setOpts(Object.assign({}, opts, { scopeProfile: e.target.value })) },
								react.createElement("option", { value: "production" }, "production（默认）"),
								react.createElement("option", { value: "full" }, "full"))),
						react.createElement("div", { className: "aoci-opt" },
							react.createElement("span", null, "DSH 补丁目标"),
							react.createElement("select", { className: "aoci-select", value: opts.patchTarget, onChange: (e) => setOpts(Object.assign({}, opts, { patchTarget: e.target.value })) },
								patchTargetsOf(plan && plan.dsh).map((value, index) =>
									react.createElement("option", { key: value, value: value }, patchTargetLabels(plan && plan.dsh)[index]))))),
					react.createElement("div", { className: "aoci-opts" },
						optCheck("接入 DSH（每个仓库独立 serverName）", opts.integrateDsh, (v) => setOpts(Object.assign({}, opts, { integrateDsh: v }))),
						optCheck("执行 aoci scan 建立基线", opts.runScan, (v) => setOpts(Object.assign({}, opts, { runScan: v }))))));
				kids.push(react.createElement("div", { className: "aoci-row", key: "run" },
					react.createElement("button", { className: "aoci-btn primary", disabled: selected.length === 0 || running, onClick: onRun }, running ? "初始化中…" : "批量初始化 " + selected.length + " 个工作区"),
					react.createElement("span", { className: "aoci-k" }, "按顺序执行；单个失败不影响后续仓库。")));
			}
			if (result) {
				const rows = (result.results || []).map((item) => react.createElement("div", { className: "aoci-step", key: item.repo },
					react.createElement("div", { className: "aoci-row" },
						react.createElement(Chip, { tone: item.ok ? "ok" : "bad" }, item.ok ? "✓" : "✗"),
						react.createElement("span", { className: "aoci-k" }, item.repo)),
					item.error ? react.createElement("div", { className: "aoci-bad" }, String(item.error)) : null,
					item.integration ? react.createElement("div", { className: "aoci-mini" }, "serverName=" + item.integration.serverName) : null));
				kids.push(react.createElement("div", { key: "result" },
					react.createElement("div", { className: "aoci-sec" }, "批量结果（" + (result.okCount || 0) + "/" + (result.total || 0) + " 成功）"),
					rows,
					react.createElement("div", { className: "aoci-row", style: { marginTop: "8px" } },
						react.createElement("button", { className: "aoci-btn", onClick: props.onInstalled }, "刷新面板"))));
			}
			return react.createElement("div", { className: "aoci-card" },
				react.createElement("h4", null, "批量初始化 AOCI"),
				kids);
		}

		/** 绑定诊断卡片（0.3.0）。 */
		function BindingCard(props) {
			const repo = String(props.repo || "");
			const bin = String(props.bin || "");
			const sessionId = String(props.sessionId || "");
			const [dispatching, setDispatching] = react.useState(false);
			const [data, setData] = react.useState(null);
			const [busy, setBusy] = react.useState(true);
			const [err, setErr] = react.useState("");
			const [fixing, setFixing] = react.useState(false);
			const [fixNote, setFixNote] = react.useState("");
			// 健康检查与绑定诊断是两件事：绑定只回答「这一层有没有行」，
			// 健康还要回答「索引内容有没有漂」。前者能一键修，后者只能交给模型。
			const [health, setHealth] = react.useState(null);
			const [repairing, setRepairing] = react.useState(false);
			const [relocating, setRelocating] = react.useState(false);
			// 桌面宿主才有「在系统中定位文件」的能力；Web 端点了不会有反应，
			// 所以装载时先问一次，问不到就当作不可用，让按钮直接呈禁用态。
			const [revealOk, setRevealOk] = react.useState(false);

			react.useEffect(() => {
				let alive = true;
				const remote = props.remote;
				if (!remote || !remote.session || typeof remote.session.canOpenWorkspacePath !== "function") return () => { alive = false; };
				remote.session.canOpenWorkspacePath().then((result) => {
					if (!alive) return;
					setRevealOk(Boolean(result && result.ok && result.value));
				}).catch(() => {
					if (alive) setRevealOk(false);
				});
				return () => { alive = false; };
			}, []);

			function load() {
				setBusy(true);
				setErr("");
				setFixNote("");
				api("/aoci-panel/binding", { repo, bin }).then((res) => {
					setBusy(false);
					if (!res || res.error) setErr(String((res && res.error) || "诊断失败"));
					else setData(res);
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
				api("/aoci-panel/health", { repo, bin }).then((res) => {
					if (res && !res.error) setHealth(res);
				}).catch(() => {});
			}

			react.useEffect(() => {
				load();
			}, [repo, bin]);

			function onFix() {
				if (fixing) return;
				setFixing(true);
				setFixNote("");
				postApi("/aoci-panel/fix-binding", { repo, bin }).then((res) => {
					setFixing(false);
					if (!res || res.error) setFixNote(String((res && res.error) || "修复失败"));
					else {
						setFixNote(res.note || "已修复");
						load();
					}
				}).catch((error) => {
					setFixing(false);
					setFixNote(String(error && error.message ? error.message : error));
				});
			}

			// 一键修复：只提交机械可修的部分。修完重新拉一次，让用户看到
			// 「可修数归零、待撰写数不变」这个真实结果，而不是一句「已修复」。
			/**
			 * 把「撰写索引条目」这件事派给当前会话的 Agent。
			 *
			 * 索引条目只能由模型读完源码后撰写，脚本生成不了 —— 但 DSH 允许插件往活会话
			 * 投递一条 user 消息。于是这里不是一个假按钮，而是真的把任务交给 Agent 去做。
			 */
			function onDispatch() {
				if (dispatching) return;
				const prompt = String((health && health.rebuildPrompt) || "");
				if (!prompt) {
					setFixNote("没有可派发的提示词：先点「重新诊断」。");
					return;
				}
				setDispatching(true);
				setFixNote("");
				postApi("/aoci-panel/dispatch", { repo, sessionId, prompt }).then((res) => {
					setDispatching(false);
					if (!res || res.ok !== true) {
						setFixNote(String((res && (res.error || res.detail)) || "派发失败"));
						return;
					}
					setFixNote(String(res.note || "已交给 Agent。"));
				}).catch((error) => {
					setDispatching(false);
					setFixNote(String(error && error.message ? error.message : error));
				});
			}

			function onRepair() {
				if (repairing) return;
				setRepairing(true);
				setFixNote("");
				postApi("/aoci-panel/repair", { repo, bin }).then((res) => {
					setRepairing(false);
					if (!res || res.error) {
						setFixNote(String((res && res.error) || "修复失败"));
						return;
					}
					const done = (res.changes || []).length;
					const left = typeof res.remaining === "number" ? res.remaining : -1;
					const parts = [done > 0 ? "已修 " + done + " 项" : "没有可机械修的项"];
					if (left >= 0) parts.push("还有 " + left + " 项要 Agent 撰写");
					if ((res.errors || []).length > 0) parts.push((res.errors || []).length + " 项失败");
					setFixNote(parts.join(" · "));
					load();
				}).catch((error) => {
					setRepairing(false);
					setFixNote(String(error && error.message ? error.message : error));
				});
			}

			// 改写索引段根：把 ===C:/Users/.../repo/=== 换成中性根 ===/repo/===。
			// 这是跨平台迁移后唯一改补丁修不了的部分 —— 补丁里是 MCP 行的
			// --repo，索引里是文件在旧机器上的位置。命令本身是一次事务，
			// 段根已是中性根时不写任何内容，所以可以直接点。
			function onRelocate() {
				if (relocating) return;
				setRelocating(true);
				setFixNote("");
				postApi("/aoci-panel/relocate", { repo, bin }).then((res) => {
					setRelocating(false);
					if (!res || res.error) {
						setFixNote(String((res && res.error) || "改写段根失败"));
						return;
					}
					const parts = [];
					if (res.rewritten > 0) parts.push("改写了 " + res.rewritten + " 个段根");
					else parts.push("段根已是中性根，没有改动");
					if (res.dryRun) parts.push("（只报告，未写盘）");
					setFixNote(parts.join(" · "));
					load();
				}).catch((error) => {
					setRelocating(false);
					setFixNote(String(error && error.message ? error.message : error));
				});
			}

			const kids = [];
			if (busy) kids.push(react.createElement("div", { className: "aoci-empty", key: "busy" }, "正在诊断绑定…"));
			if (err) kids.push(react.createElement("div", { className: "aoci-banner bad", key: "err" }, err));
			if (fixNote) kids.push(react.createElement("div", { className: "aoci-banner ok", key: "fix" }, fixNote));
			if (data) {
				// 写入层是「修复绑定」真正落笔的那一层，用户必须一眼看到，
				// 否则会盯着 profile 层找自己刚写的行，以为修复没生效。
				// 结论先行：用户来这一页只问一件事 —— 本仓库现在能不能用上 aoci 工具。
				// 所以第一块必须是判定，而不是十行原始清单。
				const allRows = data.rows || [];
				const findings = data.findings || [];
				const bads = findings.filter((f) => f.tone === "bad");
				const warns = findings.filter((f) => f.tone !== "bad");
				const activeRows = allRows.filter((row) => row.active !== false);
				const dormantRows = allRows.filter((row) => row.active === false);
				const boundRows = activeRows.filter((row) => row.matches);
				const verdictTone = bads.length > 0 ? "bad" : warns.length > 0 ? "warn" : "ok";
				const verdictTitle = bads.length > 0
					? "本仓库的绑定有问题，会话里可能拿不到 aoci 工具"
					: boundRows.length > 0
						? "本仓库已接入，重启 DSH 后会话可用"
						: "还没有补丁行指向本仓库";
				const verdictSub = [
					"生效层：" + (data.activeProfile ? "home + profile:" + String(data.activeProfile) : "home"),
					"生效行 " + activeRows.length + " 条",
					boundRows.length > 0 ? "指向本仓库 " + boundRows.length + " 条" : "",
					dormantRows.length > 0 ? "另有 " + dormantRows.length + " 条在未加载的 profile 里（不影响当前会话）" : "",
				].filter(Boolean).join(" · ");
				kids.push(react.createElement("div", { className: "aoci-verdict " + verdictTone, key: "verdict" },
					react.createElement("span", { className: "mark" }, verdictTone === "ok" ? "✓" : verdictTone === "bad" ? "✕" : "!"),
					react.createElement("div", { className: "body" },
						react.createElement("div", { className: "title" }, verdictTitle),
						react.createElement("div", { className: "sub" }, verdictSub))));

				// 生效层摘要：把「哪些层此刻真的在加载」摊开，惰性层只报数量。
				// 没有这一层信息，用户会以为 6 个 profile 的重复名字是 6 个冲突。
				const layerChips = [react.createElement(Chip, { key: "home", tone: "ok" }, "home ·写入")];
				if (data.activeProfile) layerChips.push(react.createElement(Chip, { key: "profile", tone: "ok" }, "profile:" + String(data.activeProfile)));
				if (dormantRows.length > 0) layerChips.push(react.createElement(Chip, { key: "dormant" }, "未加载的 profile ×" + String(new Set(dormantRows.map((row) => row.target)).size)));
				kids.push(react.createElement("div", { className: "aoci-layers", key: "layers" }, layerChips));

				// 写入层：真正落笔的文件。定位按钮只在桌面宿主可用。
				if (data.writePath) {
					kids.push(react.createElement("div", { key: "reveal", style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" } },
						react.createElement("span", { className: "aoci-mini", style: { fontFamily: "ui-monospace,monospace", wordBreak: "break-all", flex: "1 1 240px" } },
							String(data.writePath)),
						react.createElement("button", {
							className: "aoci-btn",
							disabled: !(data.writeRevealable === true) || !revealOk,
							onClick: () => {
								if (!(data.writeRevealable === true) || !revealOk) return;
								const remote = props.remote;
								if (!remote || !remote.session) return;
								remote.session.openWorkspacePath({ path: String(data.writePath), action: "reveal" }).catch(() => {});
							},
						}, "在系统中定位"),
						data.writeNote ? react.createElement("span", { className: "aoci-mini" }, String(data.writeNote)) : null));
				}

				// 诊断项：错误在前、提示在后，每条只留一行结论 + 一行修法。
				if (findings.length > 0) {
					kids.push(react.createElement("div", { key: "findings" },
						react.createElement("div", { className: "aoci-sec" }, bads.length > 0 ? "需要处理" : "提示"),
						findings.map((finding, index) => react.createElement("div", {
							key: "f-" + finding.code + "-" + index,
							className: "aoci-finding " + (finding.tone === "bad" ? "bad" : "warn"),
						},
							react.createElement("div", { className: "head" }, finding.message),
							react.createElement("div", { className: "code" }, finding.code),
							finding.fix ? react.createElement("div", { className: "fix" }, finding.fix) : null))));
				}

				// 清单：生效层直接列，惰性层折起来。用户的注意力只该花在前者上。
				if (allRows.length === 0) {
					kids.push(react.createElement("div", { className: "aoci-mini", key: "norows" }, "未发现任何 dsh-mcp-client 补丁行。"));
				} else {
					const rowNode = (row, key) => react.createElement("div", {
						className: "aoci-item" + (row.active === false ? " aoci-rowoff" : ""),
						key,
						style: { cursor: "default" },
					},
						react.createElement(Chip, { tone: row.matches ? "ok" : "" }, row.target === data.writeTarget ? row.target + " ·写入" : row.target),
						react.createElement("span", { className: "aoci-name" }, row.id),
						react.createElement("span", { className: "aoci-tag" }, row.serverName ? "mcp__" + row.serverName + "__" : "(无 serverName)"),
						react.createElement("span", { className: "aoci-f" }, row.repo || row.command));
					kids.push(react.createElement("div", { key: "rows" },
						react.createElement("div", { className: "aoci-sec" }, "生效的补丁行 · " + activeRows.length),
						activeRows.length === 0
							? react.createElement("div", { className: "aoci-mini" }, "生效层里没有任何补丁行。")
							: react.createElement("div", { className: "aoci-list" }, activeRows.map((row, index) => rowNode(row, "a" + index)))));
					if (dormantRows.length > 0) {
						kids.push(react.createElement(Collapse, { key: "dormant", title: "未加载 profile 里的补丁行 · " + dormantRows.length, defaultOpen: false },
							react.createElement("div", { className: "aoci-mini", style: { margin: "4px 0 6px" } }, "这些文件当前不参与加载，里面的 serverName 与生效层重名不构成冲突。"),
							react.createElement("div", { className: "aoci-list" }, dormantRows.map((row, index) => rowNode(row, "d" + index)))));
					}
				}

				// 索引健康：这一块回答的是「索引内容有没有跟上代码」，
				// 与上面的绑定诊断是两个问题。可修项给按钮，待撰写项给提示词 ——
				// 混在一起报「N 个问题」会让用户点完按钮发现数字没变。
				if (health && (health.items || []).length >= 0) {
					const items = health.items || [];
					const canFix = items.filter((item) => item.kind === "repairable");

					const optional = items.filter((item) => item.kind === "optional");
					const byDomain = (list) => {
						const map = new Map();
						for (const item of list) {
							const key = String(item.domain || "code");
							map.set(key, (map.get(key) || 0) + 1);
						}
						return Array.from(map.entries()).map(([key, count]) => key + " " + count).join(" · ");
					};
					// 索引检查跑不起来时必须说出来。否则「0 处待撰写」会被读成「索引很干净」，
					// 而真相是根本没检查成功。
					const checkBroken = String(health.checkError || "").trim();
					// 结论口径由后端算（buildHealth 的 verdict）：这里只负责显示。
					// 前端各自判 tone 会得出「后端说 1 项可修、前端说没有」这种自相矛盾的界面。
					const verdict = health.verdict || {};
					const tone = String(verdict.tone || (canFix.length > 0 ? "warn" : "ok"));
					const title = String(verdict.title || "");
					const sub = String(verdict.sub || "");
					const summary = health.summary || {};
					const indexCodes = (summary.index && summary.index.codes) || [];
					const relocateItems = items.filter((item) => item.action === "relocate");
					const bindingFixItems = items.filter((item) => item.kind === "repairable" && item.action !== "relocate");
					kids.push(react.createElement("div", { key: "health", style: { marginTop: "12px" } },
						react.createElement("div", { className: "aoci-verdict " + tone },
							react.createElement("span", { className: "mark" }, tone === "ok" ? "✓" : tone === "bad" ? "✕" : "!"),
							react.createElement("div", { className: "body" },
								react.createElement("div", { className: "title" }, title),
								sub ? react.createElement("div", { className: "sub" }, sub) : null))));
					// 索引待撰写是常态：默认收起，且用「按类型」而不是「按条数」讲。
					if (indexCodes.length > 0) {
						kids.push(react.createElement(Collapse, { key: "indexcodes", title: "索引待 Agent 撰写 · " + String(summary.index.authoring || 0) + " 处", defaultOpen: false },
							react.createElement("div", { className: "aoci-mini", style: { margin: "4px 0 6px" } },
								"代码一改索引就会漂移，而条目只能由模型读代码后写，所以这里是常态待办，不阻断会话。"),
							react.createElement("div", { className: "aoci-list" }, indexCodes.map((row, index) => react.createElement("div", { className: "aoci-item", key: "ic" + index, style: { cursor: "default" } },
								react.createElement(Chip, null, String(row.label || row.code)),
								react.createElement("span", { className: "aoci-name" }, String(row.count) + " 处"),
								react.createElement("span", { className: "aoci-tag" }, String(row.code)))))));
					}
					if (bindingFixItems.length > 0) {
						kids.push(react.createElement("div", { className: "aoci-list", key: "canfix", style: { marginTop: "8px" } },
							bindingFixItems.slice(0, 8).map((item, index) => react.createElement("div", { className: "aoci-item", key: "cf" + index, style: { cursor: "default" } },
								react.createElement(Chip, { tone: "warn" }, String(item.action || "fix")),
								react.createElement("span", { className: "aoci-name" }, String(item.code)),
								react.createElement("span", { className: "aoci-f" }, String(item.target || "")),
								react.createElement("span", { className: "aoci-tag" }, String(item.hint || ""))))));
						if (bindingFixItems.length > 8) {
							kids.push(react.createElement("div", { className: "aoci-mini", key: "cfmore" }, "另有 " + (bindingFixItems.length - 8) + " 项同类问题，一并处理。"));
						}
					}
					// 段根单列：它改的是索引文件，不是补丁行，和上面的「一键修复」是两条命令。
					if (relocateItems.length > 0) {
						const root = relocateItems[0];
						kids.push(react.createElement("div", { className: "aoci-list", key: "relocate", style: { marginTop: "8px" } },
							react.createElement("div", { className: "aoci-item", style: { cursor: "default" } },
								react.createElement(Chip, null, "可选"),
								react.createElement("span", { className: "aoci-name" }, "索引段根还指向旧机器（可以顺手改）"),
								react.createElement("span", { className: "aoci-tag" }, String(root.detail || "")))));
					}
				}

				// 提示词是「下一步做什么」，不是诊断结果：默认收起，需要时再拿。
				if ((data.prompts || []).length > 0) {
					kids.push(react.createElement(Collapse, { key: "prompts", title: "给 Agent 的提示词 · " + data.prompts.length, defaultOpen: false },
						data.prompts.map((prompt) => react.createElement("div", { className: "aoci-prompt-card", key: prompt.key, style: { marginTop: "6px" } },
							react.createElement("div", { className: "aoci-k" }, prompt.title),
							react.createElement("div", { className: "aoci-pre", style: { margin: "0" } }, prompt.text),
							react.createElement("div", { className: "aoci-row" },
								react.createElement("button", { className: "aoci-btn", onClick: () => copyText(prompt.text) }, "复制"))))));
				}

				const fixableCount = health ? Number(health.bindingFix || 0) : 0;
				const relocateCount = health ? Number(health.relocate || 0) : 0;
				kids.push(react.createElement("div", { className: "aoci-row", key: "actions" },
					react.createElement("button", { className: "aoci-btn", onClick: load }, "重新诊断"),
					// 没有可修的绑定项就不渲染这个按钮：一个灰着的「没有可机械修的项」
					// 只会让人以为出了问题，而它表达的是「这里没事可做」。
					fixableCount > 0
						? react.createElement("button", { className: "aoci-btn primary", disabled: repairing, onClick: onRepair },
							repairing ? "修复中…" : "一键修复 " + fixableCount + " 项")
						: null,
					relocateCount > 0
						? react.createElement("button", { className: "aoci-btn", disabled: relocating, onClick: onRelocate },
							relocating ? "改写中…" : "改写索引段根")
						: null,
					// 索引条目只能由模型撰写，所以这里不是「一键重建索引」，
					// 而是把撰写任务真的投进当前会话，让 Agent 去调 aoci_maintain。
					health && Number(health.authoring || 0) > 0
						? react.createElement("button", { className: "aoci-btn primary", disabled: dispatching, onClick: onDispatch },
							dispatching ? "派发中…" : "交给 Agent 执行（" + Number(health.authoring || 0) + " 项）")
						: null,
					react.createElement("button", { className: "aoci-btn", disabled: fixing, onClick: onFix }, fixing ? "归一ing…" : "归一 command / --repo")));
			}
			return react.createElement("div", { className: "aoci-card" },
				react.createElement("h4", null, "绑定诊断"),
				kids);
		}

		/** 多工作区总览（0.3.0）。 */
		function OverviewList(props) {
			const [data, setData] = react.useState(null);
			const [busy, setBusy] = react.useState(true);
			const [err, setErr] = react.useState("");
			const [q, setQ] = react.useState("");
			const [sortKey, setSortKey] = react.useState("title");
			const [sel, setSel] = react.useState("");
			const [detail, setDetail] = react.useState(null);
			const [detailBusy, setDetailBusy] = react.useState(false);
			const [actionOut, setActionOut] = react.useState(null);
			const [actionBusy, setActionBusy] = react.useState("");
			const [timeline, setTimeline] = react.useState([]);

			function note(text) {
				setTimeline((prev) => [{ ts: Date.now(), text: String(text) }].concat(prev).slice(0, 12));
			}

			function load(force) {
				setBusy(true);
				setErr("");
				api("/aoci-panel/workspaces", {
					sessionId: props.sessionId || "",
					binDir: props.binDir || "",
					bin: props.bin || "",
					force: force ? "1" : "",
				}).then((res) => {
					setBusy(false);
					if (!res || res.error) setErr(String((res && res.error) || "读取失败"));
					else {
						setData(res);
						note("工作区总览已刷新（" + (res.workspaces || []).length + " 个工作区）");
					}
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			react.useEffect(() => {
				load(false);
			}, [props.bin]);

			function openDetail(item) {
				setSel(item.path);
				setDetailBusy(true);
				setDetail(null);
				setActionOut(null);
				api("/aoci-panel/state", {
					sessionId: props.sessionId || "",
					binDir: props.binDir || "",
					bin: props.bin || "",
					repo: item.path,
				}).then((res) => {
					setDetailBusy(false);
					setDetail(res && res.snapshot ? res.snapshot : { error: (res && res.error) || "无快照" });
					if (props.onPickRepo) props.onPickRepo(item.path);
				}).catch((error) => {
					setDetailBusy(false);
					setDetail({ error: String(error && error.message ? error.message : error) });
				});
			}

			function runQuick(action, repo) {
				if (actionBusy) return;
				setActionBusy(action);
				setActionOut(null);
				postApi("/aoci-panel/action", { repo, bin: props.bin || "", action }).then((res) => {
					setActionBusy("");
					setActionOut(res || { error: "空响应" });
					note("快捷动作 " + action + "：" + (res && res.ok ? "完成" : String((res && res.error) || "失败")));
					if (action === "verify" || action === "check") load(false);
				}).catch((error) => {
					setActionBusy("");
					setActionOut({ error: String(error && error.message ? error.message : error) });
				});
			}

			const workspaces = (data && data.workspaces) || [];
			const needle = q.trim().toLowerCase();
			const filtered = needle
				? workspaces.filter((item) =>
					String(item.title || "").toLowerCase().indexOf(needle) >= 0 ||
					String(item.path || "").toLowerCase().indexOf(needle) >= 0 ||
					String(item.project || "").toLowerCase().indexOf(needle) >= 0)
				: workspaces.slice();
			filtered.sort((a, b) => {
				if (sortKey === "entries") return (b.entryCount || 0) - (a.entryCount || 0);
				if (sortKey === "status") {
					const rank = (item) => (!item.hasIndex ? 0 : item.check && item.check.governanceAligned ? 2 : 1);
					return rank(a) - rank(b) || String(a.title).localeCompare(String(b.title));
				}
				return String(a.title || a.path).localeCompare(String(b.title || b.path));
			});

			const kids = [];
			kids.push(react.createElement("div", { className: "aoci-subbar", key: "bar" },
				react.createElement("input", {
					className: "aoci-input",
					style: { flex: "1 1 180px" },
					placeholder: "搜索工作区（标题 / 路径 / 项目）…",
					value: q,
					onChange: (event) => setQ(event.target.value),
				}),
				react.createElement("select", { className: "aoci-select", value: sortKey, onChange: (event) => setSortKey(event.target.value) },
					react.createElement("option", { value: "title" }, "按名称排序"),
					react.createElement("option", { value: "entries" }, "按条目数排序"),
					react.createElement("option", { value: "status" }, "按治理状态排序")),
				react.createElement("button", { className: "aoci-btn", disabled: busy, onClick: () => load(true) }, busy ? "刷新中…" : "刷新")));
			if (err) kids.push(react.createElement("div", { className: "aoci-banner bad", key: "err" }, err));
			if (busy && !data) kids.push(react.createElement("div", { className: "aoci-empty", key: "busy" }, "正在聚合各工作区状态…"));
			kids.push(react.createElement("div", { className: "aoci-overview-list", key: "list" },
				filtered.map((item) => react.createElement("div", {
					key: item.path,
					className: "aoci-overview-row" + (sel === item.path ? " sel" : ""),
					onClick: () => openDetail(item),
				},
					react.createElement("div", { className: "aoci-row" },
						react.createElement("b", null, item.title || item.path),
						item.isSession ? react.createElement(Chip, { tone: "ok" }, "当前会话") : null,
						statusChips(item),
						react.createElement("span", { className: "aoci-spacer" }),
						react.createElement("span", { className: "aoci-mini" }, "条目 " + fmt(item.entryCount) + " · " + volumeText(item))),
					react.createElement("div", { className: "aoci-mini" }, item.path),
					react.createElement("div", { className: "aoci-row" },
						react.createElement("span", { className: "aoci-mini" }, item.binding && item.binding.length > 0
							? item.binding.map((b) => (b.namespace || "(未命名)") + (b.conflict ? "⚠冲突" : "")).join("、")
							: "未绑定 aoci MCP"),
						react.createElement("span", { className: "aoci-spacer" }),
						react.createElement("span", { className: "aoci-mini" },
							"最后 verify：" + isoShort(item.offline && item.offline.lastVerify) +
							(item.offline && item.offline.lastVerifyResult ? "（" + item.offline.lastVerifyResult + "）" : "") +
							" · 数据 " + stamp(item.cachedAt)))))));
			if (sel && detailBusy) kids.push(react.createElement("div", { className: "aoci-empty", key: "db" }, "正在深取该仓库快照…"));
			if (sel && detail) {
				const dkids = [];
				if (detail.error) dkids.push(react.createElement("div", { className: "aoci-banner bad", key: "derr" }, String(detail.error)));
				if (detail.hasIndex === false) {
					dkids.push(react.createElement("div", { className: "aoci-empty", key: "dno" }, "该仓库没有 aoci.txt —— 在「单仓库」标签用安装向导初始化。"));
				} else if (detail.hasIndex) {
					const gov = detail.governance;
					const check = detail.check;
					dkids.push(react.createElement("div", { className: "aoci-grid", key: "dgrid" },
						react.createElement(Field, { label: "项目", value: detail.project }),
						react.createElement(Field, { label: "条目", value: fmt((detail.entries || []).length) }),
						react.createElement(Field, { label: "对齐", value: check ? (check.governanceAligned ? "是" : "否") : "-" }),
						react.createElement(Field, { label: "下一步", value: check ? check.nextAction : "-" }),
						react.createElement(Field, { label: "预算", value: gov && gov.budget ? gov.budget.status + " " + fmt(gov.budget.whole_index_tokens) + "/" + fmt(gov.budget.target_tokens) : "-" }),
						react.createElement(Field, { label: "Recovery", value: gov ? (gov.recovery_pending ? "待处理" : "无") : "-" })));
					if (gov) {
						const drift = countDrift(gov.code_drift);
						if (drift.length > 0) {
							dkids.push(react.createElement("div", { key: "ddrift", style: { marginTop: "6px" } },
								react.createElement("div", { className: "aoci-k" }, "Code 漂移"),
								react.createElement("div", { className: "aoci-row" }, drift.map((item) => react.createElement(Chip, { key: item.label, tone: "bad" }, item.label + " " + fmt(item.count))))));
						}
					}
					dkids.push(react.createElement("div", { key: "dquick" },
						react.createElement("div", { className: "aoci-sec" }, "快捷动作"),
						react.createElement("div", { className: "aoci-row" },
							["verify", "check", "status", "doctor", "guide"].map((action) =>
								react.createElement("button", {
									key: action,
									className: "aoci-btn",
									disabled: !!actionBusy,
									onClick: (event) => { event.stopPropagation(); runQuick(action, sel); },
								}, actionBusy === action ? action + "…" : action)))));
					if (actionOut) {
						if (actionOut.error) {
							dkids.push(react.createElement("div", { className: "aoci-banner bad", key: "aerr" }, String(actionOut.error)));
						} else if (actionOut.summary) {
							const s = actionOut.summary;
							dkids.push(react.createElement("div", { key: "asum" },
								react.createElement("div", { className: "aoci-banner ok" }, actionOut.action + "：" + s.headline),
								(s.explain || []).map((item, index) => react.createElement("div", { key: index, className: "aoci-mini" }, "· " + item.text + (item.fix ? "（修复：" + item.fix + "）" : ""))),
								s.next ? react.createElement("div", { className: "aoci-mini", style: { marginTop: "4px" } }, "下一步：" + s.next) : null));
							dkids.push(react.createElement(Collapse, { key: "araw", title: "动作原始输出（JSON）", defaultOpen: false },
								react.createElement("div", { className: "aoci-pre" }, JSON.stringify(actionOut.json, null, 2))));
						}
					}
				}
				kids.push(react.createElement("div", { className: "aoci-card", key: "detail", style: { marginTop: "4px" } },
					react.createElement("h4", null, "仓库详情 · " + sel),
					dkids));
			}
			kids.push(react.createElement(Collapse, { key: "timeline", title: "最近操作时间线（本面板）", defaultOpen: false },
				react.createElement("div", { className: "aoci-timeline" },
					timeline.length === 0
						? react.createElement("div", { className: "aoci-mini" }, "暂无操作")
						: timeline.map((item, index) => react.createElement("div", { key: index }, stamp(item.ts) + "  " + item.text)))));
			return kids;
		}

		/** 常驻引导卡片：AOCI 概念、生命周期、面板说明与常用命令。 */
		function GuideCard() {
			return react.createElement("div", { className: "aoci-card" },
				react.createElement("h4", null, "AOCI 引导"),
				react.createElement("div", { className: "aoci-sec" }, "AOCI 是什么"),
				react.createElement("p", { className: "aoci-intro" },
					"AOCI 为仓库维护一个稳定、可版本化、可增量维护的认知层：根清单 aoci.txt 与各卷文件按「每个受管对象一条 Entry」描述职责、关系、对外契约与关键约束，由模型生成、模型读取，跨任务复用对系统的理解。"),
				react.createElement("div", { className: "aoci-sec" }, "生命周期"),
				react.createElement("ol", { className: "aoci-guide-list" },
					react.createElement("li", null, "安装：aoci init 生成索引骨架、.aoci/ 治理配置与 AGENTS.md 认知契约；aoci scan 建立基线指纹。未初始化的仓库在本面板会直接进入安装向导（支持批量）。"),
					react.createElement("li", null, "构建：在该仓库的会话中让 Agent 建立完整索引 —— Agent 会先调 aoci_rules 取得运行合同，再按实时 Guide 的阶段与安全停点创作 Header 与 Entries（机器不生成语义）。"),
					react.createElement("li", null, "使用：新会话开始时 Agent 通过 aoci_overview 建立认知；局部不确定时用 aoci_search / aoci_get_entries 定向检索。"),
					react.createElement("li", null, "维护：受管对象变化后，Agent 在收尾时调 aoci_maintain 领取批次并经 aoci_update_entry 提交语义更新；本面板「校验」随时可跑 aoci verify。")),
				react.createElement("div", { className: "aoci-sec" }, "面板区块"),
				react.createElement("ol", { className: "aoci-guide-list" },
					react.createElement("li", null, "多工作区：一屏聚合所有注册工作区的治理状态、卷、绑定与最后 verify；点行展开详情与快捷动作。"),
					react.createElement("li", null, "单仓库：索引概览、治理状态、条目浏览（F/R/A/S 全文 + 标签解义）。"),
					react.createElement("li", null, "绑定诊断：MCP serverName / 工具命名空间 / 仓库指向核对，附修复动作与可复制提示词。"),
					react.createElement("li", null, "初始化：单仓库安装向导与多工作区批量初始化。")),
				react.createElement("div", { className: "aoci-sec" }, "常用命令"),
				react.createElement("div", { className: "aoci-pre" },
					"aoci status --json      # 对齐状态速览\n" +
					"aoci check --json       # 提交前聚合检查\n" +
					"aoci verify             # 校验治理状态\n" +
					"aoci doctor             # 环境与 agent 接入诊断\n" +
					"aoci index agent guide  # 任务协议阶段与下一步\n" +
					"aoci ui                 # 本地只读状态页"),
				react.createElement("div", { className: "aoci-k", style: { marginTop: "6px" } },
					"DSH 接入：在当前 DSH home 的 cordis.patch.yml（或指定 profile 补丁）保持一条 dsh-mcp-client 行，工具以 mcp__<serverName>__aoci_* 形式出现在会话中；同机多个仓库绑定并存时认准各自 serverName 前缀，改补丁后需重启 DSH。"));
		}

		/**
		 * 插件自身版本与更新卡片：展示当前版本、安装 profile、最新版本与一条
		 * 可复制的更新命令。更新动作不在页面内执行（改 profile 后必须重启 DSH），
		 * 面板只负责把命令准备好并说明生效方式。
		 */
		function AboutCard(props) {
			const about = (props && props.about) || {};
			const [copied, setCopied] = react.useState(false);
			const version = String(about.version || "?");
			const latest = about.latest ? String(about.latest) : "";
			const command = String(about.updateCommand || "");
			const enabled = about.enabled !== false;
			const updateAvailable = about.updateAvailable === true;
			const rows = [
				["当前版本", "v" + version],
				["安装 profile", String(about.profile || "desktop")],
				["aoci 目录", String((about.config && about.config.binDir) || "")],
				["缓存", about.config && about.config.cacheTtlMs > 0 ? Math.round(about.config.cacheTtlMs / 1000) + " 秒" : "进程内（显式刷新）"],
			];
			const kids = [
				react.createElement("h4", { key: "t" }, "插件版本与更新"),
				react.createElement("div", { className: "aoci-kv", key: "rows" },
					rows.map((pair) => react.createElement("div", { className: "aoci-kv-row", key: pair[0] },
						react.createElement("span", { className: "aoci-k" }, pair[0]),
						react.createElement("span", { className: "aoci-v" }, pair[1])))),
			];
			if (!enabled) {
				kids.push(react.createElement("div", { className: "aoci-mini", key: "off" }, "更新检查已关闭（config.updateCheck=false）。"));
			} else if (about.error) {
				kids.push(react.createElement("div", { className: "aoci-banner", key: "err" }, "检查更新失败：" + String(about.error) + "（不影响面板使用）"));
			} else if (latest) {
				kids.push(react.createElement("div", { className: "aoci-mini", key: "latest" },
					"最新版本 v" + latest + "（检查于 " + stamp(about.checkedAt) + "）" +
					(updateAvailable ? " · 有新版本可用" : " · 已是最新")));
			}
			if (updateAvailable && command) {
				kids.push(react.createElement("div", { className: "aoci-pre", key: "cmd" }, command));
				kids.push(react.createElement("div", { className: "aoci-row", key: "actions" },
					react.createElement("button", {
						className: "aoci-btn primary",
						onClick: () => {
							copyText(command);
							setCopied(true);
						},
					}, copied ? "已复制" : "复制更新命令"),
					react.createElement("button", {
						className: "aoci-btn",
						disabled: props.busy,
						onClick: () => props.onCheck && props.onCheck(true),
					}, props.busy ? "检查中…" : "重新检查"),
					react.createElement("a", {
						className: "aoci-btn",
						href: String(about.homepage || "https://github.com/58fly/dsh-aoci-panel"),
						target: "_blank",
						rel: "noreferrer",
					}, "项目主页")));
				kids.push(react.createElement("div", { className: "aoci-k", key: "note" },
					"更新会改写当前 profile 的依赖与 bundles；执行后必须重启 DSH，新的宿主半才会装载。"));
			} else {
				kids.push(react.createElement("div", { className: "aoci-row", key: "recheck" },
					react.createElement("button", {
						className: "aoci-btn",
						disabled: props.busy,
						onClick: () => props.onCheck && props.onCheck(true),
					}, props.busy ? "检查中…" : "检查更新")));
			}
			return react.createElement("div", { className: "aoci-card" }, kids);
		}

		/**
		 * 认知视图：把 AOCI 对仓库做的事翻译成开发者能读懂的五块——
		 * 价值卡（覆盖/缺口/预算/治理/最近更新）、变更账本、开发须知、
		 * 认知地图、健康时间线与资产清单。数据只读，来自宿主的
		 * /aoci-panel/cognition（解析逻辑见 lib/cognition.js，测试见
		 * scripts/test-cognition.mjs）：不写业务文件、不改 aoci 正式资产。
		 */
		function CognitionView(props) {
			const el = react.createElement;
			const repo = (props && props.repo) || "";
			const bin = (props && props.bin) || "";
			const binDir = (props && props.binDir) || "";
			const [data, setData] = react.useState(null);
			const [err, setErr] = react.useState("");
			const [busy, setBusy] = react.useState(true);
			const [sub, setSub] = react.useState("ledger");
			const [q, setQ] = react.useState("");
			const [openDirs, setOpenDirs] = react.useState({});

			function fetchData() {
				if (!repo) {
					setBusy(false);
					return;
				}
				setBusy(true);
				setErr("");
				api("/aoci-panel/cognition", { repo: repo, bin: bin, binDir: binDir }).then((res) => {
					setBusy(false);
					if (!res || res.error) {
						setErr(String((res && res.error) || "读取认知数据失败"));
						return;
					}
					setData(res);
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			react.useEffect(() => {
				fetchData();
			}, [repo, bin, binDir]);

			if (!repo) {
				return el("div", { className: "aoci-card" },
					el("h4", null, "认知"),
					el("p", { className: "aoci-intro" }, "先在「多工作区」或「单仓库」里选中一个仓库；这里会显示 AOCI 对该仓库的实际价值：记住了多少、缺哪些约束、改了什么东西。"));
			}
			if (busy && !data) {
				return el("div", { className: "aoci-card" }, el("p", { className: "aoci-intro" }, "载入认知数据…"));
			}
			if (err) {
				return el("div", { className: "aoci-card" },
					el("div", { className: "aoci-banner bad" }, err),
					el("div", { className: "aoci-row" }, el("button", { className: "aoci-btn", onClick: fetchData }, "重试")));
			}
			if (!data) return el("div", { className: "aoci-card" }, el("p", { className: "aoci-intro" }, "无数据"));
			if (data.hasIndex === false) {
				return el("div", { className: "aoci-card" },
					el("h4", null, "认知"),
					el("p", { className: "aoci-intro" }, "该仓库还没有 aoci.txt；可到「初始化」tab 接入后再回来看。"));
			}

			const m = data.metrics || {};
			const dash = (value, suffix) => (value === null || value === undefined ? "—" : String(value) + (suffix || ""));
			const cards = [
				{
					k: "记忆覆盖",
					v: dash(m.entryCount) + " / " + dash(m.sourceCount),
					d: "覆盖 " + dash(m.coveragePct, "%") + " · 盲区 " + dash(m.blindSpots),
				},
				{
					k: "约束缺口",
					v: dash(m.missingConstraints, " 条"),
					d: "高价值 " + dash(m.important) + " 条中缺 S · S 覆盖 " + dash(m.sPresent) + "/" + dash(m.sEntries),
				},
				{
					k: "索引预算",
					v: typeof m.budgetTokens === "number" && typeof m.budgetTarget === "number"
						? (m.budgetTokens / 1000).toFixed(1) + "K / " + (m.budgetTarget / 1000).toFixed(0) + "K"
						: "—",
					d: "已用 " + dash(m.budgetPct, "%") + " · " + String(m.budgetStatus || "—"),
				},
				{
					k: "治理状态",
					v: m.aligned === null || m.aligned === undefined ? "未知" : m.aligned ? "aligned" : "未对齐",
					d: "漂移 " + dash(m.driftCount) + " · 待办 " + dash(m.pendingTransactions) + " · 受管 " + dash(m.scopeIndex),
				},
				{
					k: "最近认知更新",
					v: m.latest ? m.latest.hash : "—",
					d: m.latest ? m.latest.subject : "暂无提交记录",
				},
			];

			const cardNodes = cards.map((card) =>
				el("div", { className: "aoci-cog-card", key: card.k },
					el("div", { className: "l" }, card.k),
					el("div", { className: "v" }, card.v),
					el("div", { className: "l" }, card.d)));

			const subTabs = [["ledger", "变更账本"], ["rules", "开发须知"], ["map", "认知地图"], ["health", "健康时间线"], ["assets", "资产清单"]];
			const subBar = el("div", { className: "aoci-cog-sub" },
				subTabs.map((pair) =>
					el("button", {
						key: pair[0],
						className: sub === pair[0] ? "active" : "",
						onClick: () => setSub(pair[0]),
					}, pair[1])));

			const body = [];

			if (sub === "ledger") {
				const commits = data.commits || [];
				if (commits.length === 0) {
					body.push(el("p", { className: "aoci-intro" }, "没有读到 aoci.code.txt 的提交记录（仓库可能未初始化 git，或本机没有 git）。"));
				}
				for (const commit of commits) {
					const adds = commit.ops.filter((op) => op.kind === "add").length;
					const ups = commit.ops.filter((op) => op.kind === "update").length;
					const dels = commit.ops.filter((op) => op.kind === "del").length;
					body.push(el("div", { className: "aoci-cog-row", key: commit.hash + commit.date },
						el("div", { className: "h" },
							el("span", { className: "aoci-tag" }, commit.hash),
							el("span", { className: "aoci-k" }, isoMinute(commit.date)),
							el("span", { className: "aoci-name" }, commit.subject),
							el("span", { className: "aoci-spacer" }),
							el("span", { className: "aoci-mini" }, "＋" + adds + " ～" + ups + " －" + dels)),
						commit.ops.map((op, index) =>
							el("div", {
								className: "f" + (op.kind === "add" ? " aoci-ok" : op.kind === "del" ? " aoci-bad" : ""),
								key: String(index),
							},
								(op.kind === "add" ? "＋ " : op.kind === "del" ? "－ " : "～ ") +
								(op.dir ? op.dir + "/" : "") + op.name +
								(op.tags ? "  [" + op.tags + "]" : "") +
								(op.f ? "  " + op.f : "")))));
				}
			}

			if (sub === "rules") {
				const constraints = data.constraints || [];
				const needle = q.trim().toLowerCase();
				const filtered = needle
					? constraints.filter((row) => (row.id + " " + row.tags + " " + row.s).toLowerCase().indexOf(needle) >= 0)
					: constraints;
				const groups = new Map();
				for (const row of filtered) {
					const key = row.dir || ".";
					if (!groups.has(key)) groups.set(key, []);
					groups.get(key).push(row);
				}
				body.push(el("div", { className: "aoci-subbar" },
					el("input", {
						className: "aoci-input",
						placeholder: "搜索文件路径 / 约束内容 / 标签…",
						value: q,
						onChange: (event) => setQ(event.target.value),
						style: { flex: "1", minWidth: "160px" },
					}),
					el("span", { className: "aoci-mini" }, filtered.length + " / " + constraints.length)));
				let index = 0;
				for (const pair of groups.entries()) {
					const dir = pair[0];
					const rows = pair[1];
					const open = openDirs[dir] === undefined ? (needle !== "" || index < 3) : openDirs[dir];
					index += 1;
					body.push(el("div", { className: "aoci-cog-row", key: "dir-" + dir },
						el("div", {
							className: "h",
							style: { cursor: "pointer" },
							onClick: () => setOpenDirs(Object.assign({}, openDirs, { [dir]: !open })),
						},
							el("span", { className: "aoci-k" }, open ? "▾" : "▸"),
							el("span", { className: "aoci-cog-dir" }, dir === "." ? "（仓库根）" : repo + "/" + dir),
							el("span", { className: "aoci-mini" }, rows.length + " 条约束")),
						open
							? rows.map((row) =>
								el("div", { className: "f", key: row.id },
									el("span", { className: "aoci-tag" }, "[" + row.tags + "]"),
									el("span", { className: "aoci-name" }, " " + row.name + "  "),
									el("span", null, row.s)))
							: null));
				}
				if (filtered.length === 0) body.push(el("p", { className: "aoci-intro" }, "没有匹配的约束。"));
			}

			if (sub === "map") {
				const dirs = data.dirs || [];
				const maxCount = dirs.reduce((best, row) => Math.max(best, row.count), 1);
				body.push(el("div", { className: "aoci-cog-table" },
					el("div", { className: "aoci-cog-trow", style: { fontWeight: "600" } },
						el("span", { style: { flex: "1" } }, "目录"),
						el("span", { style: { width: "42px", textAlign: "right" } }, "条目"),
						el("span", { style: { width: "110px" } }, "占比"),
						el("span", { style: { width: "66px", textAlign: "right" } }, "S 覆盖"),
						el("span", { style: { width: "58px", textAlign: "right" } }, "C9")),
					dirs.map((row) =>
						el("div", { className: "aoci-cog-trow", key: row.dir },
							el("span", { className: "aoci-cog-dir", style: { flex: "1" } }, row.dir === "." ? "（仓库根）" : repo + "/" + row.dir),
							el("span", { style: { width: "42px", textAlign: "right" } }, String(row.count)),
							el("span", { className: "aoci-cog-bar", style: { width: "110px" } },
								el("i", { style: { width: Math.max(4, Math.round((row.count / maxCount) * 100)) + "%" } })),
							el("span", { style: { width: "66px", textAlign: "right" } }, String(row.sCount)),
							el("span", { style: { width: "58px", textAlign: "right" } }, String(row.c9))))));
			}

			if (sub === "health") {
				const verifies = data.verifies || [];
				if (verifies.length === 0) body.push(el("p", { className: "aoci-intro" }, "还没有 verify 记录（.aoci/verify_history 为空）。"));
				body.push(el("div", { className: "aoci-timeline" },
					verifies.map((row) =>
						el("div", { className: "aoci-row", key: row.file },
							el("span", { className: "aoci-dot" }, "●"),
							el("span", { className: "aoci-k" }, stampFull(row.time)),
							el("span", null, row.result),
							el("span", { className: "aoci-mini" }, row.composite ? row.composite.slice(0, 12) + "…" : "")))));
			}

			if (sub === "assets") {
				const assets = data.assets || [];
				body.push(el("div", { className: "aoci-cog-table" },
					el("div", { className: "aoci-cog-trow", style: { fontWeight: "600" } },
						el("span", { style: { width: "150px" } }, "路径"),
						el("span", { style: { flex: "1" } }, "用途"),
						el("span", { style: { width: "80px", textAlign: "right" } }, "大小"),
						el("span", { style: { width: "120px", textAlign: "right" } }, "最后写入")),
					assets.map((row) =>
						el("div", { className: "aoci-cog-trow", key: row.path },
							el("span", { className: "aoci-cog-dir", style: { width: "150px" } }, row.path),
							el("span", { style: { flex: "1" } }, row.use),
							el("span", { style: { width: "80px", textAlign: "right" } }, row.exists ? bytes(row.size) : "缺失"),
							el("span", { className: "aoci-mini", style: { width: "120px", textAlign: "right" } }, row.mtime ? stampFull(row.mtime) : "—")))));
			}

			return el("div", null,
				(data.degraded
					? el("div", { className: "aoci-card" },
						el("p", { className: "aoci-intro" }, String(data.reason || "治理快照不可用：覆盖/预算/对齐等指标暂缺（不传 bin 参数时会出现）。")))
					: null),
				el("div", { className: "aoci-cog-cards" }, cardNodes),
				el("div", { className: "aoci-card" },
					el("div", { className: "aoci-row" },
						el("h4", { style: { margin: 0 } }, "AOCI 对项目做了什么"),
						el("span", { className: "aoci-spacer" }),
						el("button", { className: "aoci-btn", disabled: busy, onClick: fetchData }, busy ? "刷新中…" : "刷新认知数据")),
					el("p", { className: "aoci-intro" }, "解析 git log -p -- aoci.code.txt（变更账本）、aoci.code.txt（约束）、.aoci/verify_history（时间线）与仓库资产清单；只读，不修改任何 AOCI 资产。"),
					subBar,
					body));
		}

		function validationLine(file) {
			const v = file && file.validation ? file.validation : null;
			if (!v) return "";
			if (v.ok) {
				const stats = v.stats || {};
				return "结构校验通过（条目 " + String(stats.entries || 0) + " · 卷 " + String(stats.volumes || 0) + " · 字典 " + String(stats.dictionaries || 0) + "）";
			}
			return "结构校验未通过：" + (v.errors || []).join("；");
		}

		/**
		 * 索引文件管控：aoci.txt / aoci.meta.txt / aoci.code.txt 的可视化编辑。
		 *
		 * 纯前端组件：数据与写入都走宿主半 /aoci-panel/assets（GET 读取 + POST 保存）
		 * 与 /aoci-panel/assets/restore（备份恢复）。写入前宿主侧会做结构校验与 CAS，
		 * 失败不落盘；成功则在 .aoci/ 留时间戳备份，可一键回滚。
		 */
		function IndexAssetsView(props) {
			const repo = props && props.repo ? String(props.repo) : "";
			const onChanged = props && typeof props.onChanged === "function" ? props.onChanged : null;
			const el = react.createElement;
			const [data, setData] = react.useState(null);
			const [busy, setBusy] = react.useState(false);
			const [err, setErr] = react.useState("");
			const [note, setNote] = react.useState("");
			const [active, setActive] = react.useState("");
			const [draft, setDraft] = react.useState("");
			const [base, setBase] = react.useState("");
			const [backup, setBackup] = react.useState("");
			const [saving, setSaving] = react.useState(false);
			const [loadedRepo, setLoadedRepo] = react.useState("");

			function fileOf(list, name) {
				const files = list || [];
				for (let i = 0; i < files.length; i += 1) if (files[i].name === name) return files[i];
				return files[0] || null;
			}

			function adopt(file) {
				if (!file) return;
				setActive(file.name);
				setDraft(file.content || "");
				setBase(file.content || "");
				setBackup((file.backups || [])[0] || "");
			}

			function load() {
				if (!repo) return;
				setBusy(true);
				setErr("");
				api("/aoci-panel/assets", { repo })
					.then((res) => {
						setBusy(false);
						if (!res || res.error) {
							setErr(String((res && res.error) || "空响应"));
							return;
						}
						setData(res);
						adopt(fileOf(res.files, active));
					})
					.catch((error) => {
						setBusy(false);
						setErr(String(error && error.message ? error.message : error));
					});
			}

			// 只在仓库切换时重新取数：否则编辑中的草稿会被一次无谓的刷新覆盖。
			react.useEffect(() => {
				if (loadedRepo === repo) return;
				setLoadedRepo(repo);
				setData(null);
				setActive("");
				setDraft("");
				setBase("");
				load();
			}, [repo]);

			const files = (data && data.files) || [];
			const file = fileOf(files, active);
			const dirty = file !== null && draft !== (file.content || "");
			const valid = file && file.validation ? file.validation : null;

			function applyResult(res, okText) {
				setSaving(false);
				if (!res || res.ok !== true) {
					setErr(String((res && res.error) || "操作失败"));
					if (res && res.validation) setNote(validationLine(res));
					return;
				}
				setNote(okText(res));
				load();
				if (onChanged) onChanged();
			}

			function save() {
				if (!file || saving) return;
				setSaving(true);
				setErr("");
				setNote("");
				postApi("/aoci-panel/assets", {
					repo,
					name: file.name,
					content: draft,
					expectedSha256: file.sha256 || "",
				})
					.then((res) => applyResult(res, (ok) => "已保存 " + file.name + "（" + String(ok.bytes) + " B，旧内容已备份）" + (ok.hint ? " · " + ok.hint : "")))
					.catch((error) => {
						setSaving(false);
						setErr(String(error && error.message ? error.message : error));
					});
			}

			function restore() {
				if (!file || !backup || saving) return;
				const sure = typeof window !== "undefined" && typeof window.confirm === "function"
					? window.confirm("用备份 " + backup + " 覆盖当前 " + file.name + "？当前内容会先另存一份备份。")
					: true;
				if (!sure) return;
				setSaving(true);
				setErr("");
				setNote("");
				postApi("/aoci-panel/assets/restore", { repo, name: file.name, backup })
					.then((res) => applyResult(res, () => "已从备份恢复 " + file.name + "：" + backup))
					.catch((error) => {
						setSaving(false);
						setErr(String(error && error.message ? error.message : error));
					});
			}

			if (!repo) {
				return el("div", { className: "aoci-card" },
					el("h4", null, "索引文件"),
					el("p", { className: "aoci-intro" }, "先在「多工作区」或「单仓库」里选一个仓库，再在这里查看、编辑、备份与恢复 AOCI 的三个受管索引文件。"));
			}

			const kids = [];
			kids.push(el("div", { className: "aoci-card", key: "head" },
				el("div", { className: "aoci-row" },
					el("h4", { style: { margin: 0 } }, "索引文件管控"),
					el("span", { className: "aoci-spacer" }),
					el("button", { className: "aoci-btn", disabled: busy || saving, onClick: load }, busy ? "读取中…" : "重新载入")),
				el("p", { className: "aoci-intro" }, "aoci.txt（根清单）、aoci.meta.txt（标签字典）、aoci.code.txt（代码卷）是 AOCI 的正式受管资产。这里可直接编辑保存：写入前做结构校验，旧内容备份到 .aoci/<文件名>.<时间戳>.bak，可随时恢复。"),
				err ? el("div", { className: "aoci-banner bad" }, err) : null,
				note ? el("div", { className: "aoci-banner" }, note) : null));

			if (busy && data === null) {
				kids.push(el("div", { className: "aoci-empty", key: "loading" }, "正在读取索引文件…"));
			}

			if (data !== null) {
				kids.push(el("div", { className: "aoci-asset-tabs", key: "tabs" },
					files.map((item) =>
						el("button", {
							key: item.name,
							className: "aoci-asset-tab" + (item.name === active ? " active" : ""),
							onClick: () => {
								adopt(item);
								setErr("");
								setNote("");
							},
						},
							item.label,
							el("span", { className: "aoci-mini" }, item.exists ? " " + String(item.bytes) + "B" : " 缺失"),
							item.validation && !item.validation.ok ? el("span", { className: "aoci-bad" }, " ⚠") : null))));

				if (file === null) {
					kids.push(el("div", { className: "aoci-empty", key: "nofile" }, "没有可读取的索引文件。"));
				} else {
					const metas = [file.name, String(file.lines) + " 行", bytes(file.bytes), "EOL=" + String(file.eol || "none"), "sha=" + shortHash(file.sha256 || "")];
					if (file.modifiedAt) metas.push("修改 " + stampFull(file.modifiedAt));
					kids.push(el("div", { className: "aoci-asset-meta", key: "meta" },
						metas.map((text, index) => el("span", { key: "m" + String(index) }, text)),
						dirty ? el("span", { className: "aoci-warn" }, "● 有未保存修改") : el("span", { className: "aoci-ok" }, "✓ 已与磁盘一致")));
					if (valid) {
						kids.push(el("div", { className: valid.ok ? "aoci-asset-ok" : "aoci-asset-bad", key: "valid" },
							validationLine(file),
							(valid.warnings || []).length > 0 ? " · 警告：" + (valid.warnings || []).join("；") : "",
							valid.ok && valid.stats && valid.stats.dirs ? " · 目录 " + String(Object.keys(valid.stats.dirs).length) + " 个" : ""));
					}
					kids.push(el("textarea", {
						key: "editor",
						className: "aoci-asset-editor",
						spellCheck: false,
						value: draft,
						disabled: saving,
						onChange: (event) => setDraft(event.target.value),
					}));
					kids.push(el("div", { className: "aoci-row", key: "actions" },
						el("button", { className: "aoci-btn", disabled: !dirty || saving, onClick: save }, saving ? "保存中…" : "保存"),
						el("button", { className: "aoci-btn", disabled: !dirty || saving, onClick: () => setDraft(base) }, "放弃修改"),
						el("span", { className: "aoci-spacer" }),
						el("span", { className: "aoci-mini" }, "备份"),
						el("select", {
							className: "aoci-select",
							value: backup,
							onChange: (event) => setBackup(event.target.value),
						}, (file.backups || []).length === 0
							? el("option", { value: "" }, "暂无备份")
							: (file.backups || []).map((name) => el("option", { key: name, value: name }, name))),
						el("button", { className: "aoci-btn", disabled: !backup || saving, onClick: restore }, "从备份恢复")));
					kids.push(el("p", { className: "aoci-mini", key: "foot" }, "保存会归一为 LF 行尾并做结构校验，校验失败不会落盘；若文件已被 aoci 或别的编辑器改动，保存会被拒绝（sha 不一致），请先「重新载入」。"));
				}
			}

			return el("div", null, kids);
		}

		function AociPanel(props) {
			const sessionId = props && props.sessionId ? String(props.sessionId) : "";
			const [bins, setBins] = react.useState([]);
			const [bin, setBin] = react.useState("");
			const [binDir, setBinDir] = react.useState("");
			const [repos, setRepos] = react.useState([]);
			const [repo, setRepo] = react.useState("");
			const [snap, setSnap] = react.useState(null);
			const [busy, setBusy] = react.useState(true);
			const [err, setErr] = react.useState("");
			const [note, setNote] = react.useState("");
			const [q, setQ] = react.useState("");
			const [sel, setSel] = react.useState("");
			const [detail, setDetail] = react.useState(null);
			const [guideOpen, setGuideOpen] = react.useState(false);
			const [about, setAbout] = react.useState(null);
			const [aboutOpen, setAboutOpen] = react.useState(false);
			const [aboutBusy, setAboutBusy] = react.useState(false);
			const [tab, setTab] = react.useState("overview");
			// 单仓库页是用户看到红色提示的地方，派发按钮必须长在这里，
			// 而不是让他切到「绑定诊断」页去找。health 提供 rebuildPrompt。
			const [health, setHealth] = react.useState(null);
			const [dispatching, setDispatching] = react.useState(false);

			function applyState(res) {
				if (!res) {
					setErr("空响应");
					return;
				}
				if (res.error) {
					setErr(String(res.error));
					return;
				}
				setBins(res.bins || []);
				// 服务端已解析出路径就填上；否则退回候选列表第一项。
				// 早先这里完全不读 bin，所有动作都以空串发出，按钮静默失败。
				setBin((prev) => {
					if (prev) return prev;
					if (res.bin) return String(res.bin);
					const first = (res.bins || [])[0];
					return first && first.path ? String(first.path) : "";
				});
				setBinDir(res.binDir || "");
				setRepos(res.repos || []);
				if (res.repo) setRepo(res.repo);
				setSnap(res.snapshot || null);
			}

			function load(nextRepo, nextBin, force) {
				if (force) {
					setBusy(true);
					setNote("");
				}
				setErr("");
				api("/aoci-panel/state", {
					sessionId,
					binDir,
					repo: nextRepo,
					bin: nextBin,
					force: force ? "1" : "",
				}).then((res) => {
					setBusy(false);
					applyState(res);
					if (force) {
						setSel("");
						setDetail(null);
					}
					// 派发按钮需要 health.rebuildPrompt。绑定诊断页已经单独拉过一次，
					// 这里再拉是因为两个页签各自装载，不能指望对方先跑。
					const target = String((res && res.repo) || nextRepo || "");
					if (target) {
						api("/aoci-panel/health", { repo: target, bin: nextBin || "" }).then((healthRes) => {
							if (healthRes && !healthRes.error) setHealth(healthRes);
						}).catch(() => {});
					}
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			react.useEffect(() => {
				load("", "", false);
			}, []);

			function loadAbout(force) {
				if (force) setAboutBusy(true);
				api("/aoci-panel/about", { force: force ? "1" : "" }).then((res) => {
					setAboutBusy(false);
					if (res && !res.error) setAbout(res);
				}).catch(() => {
					setAboutBusy(false);
				});
			}

			react.useEffect(() => {
				loadAbout(false);
			}, []);

			function onVerify() {
				if (!repo) return;
				setBusy(true);
				setNote("");
				api("/aoci-panel/verify", { repo, bin }).then((res) => {
					setBusy(false);
					if (!res || res.error) {
						setErr(String((res && res.error) || "校验失败"));
						return;
					}
					setNote("verify " + String(res.result || "") + (res.governanceAligned ? "（已对齐）" : "（未对齐）"));
					load(repo, bin, true);
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			// 单仓库页的治理动作：只做「读」的三件（check / verify / guide）。
			// 写索引这件事只能走 aoci_maintain，由 Agent 执行，界面给提示词而不是假按钮。
			// 单仓库页的派发：把 health.rebuildPrompt 真的投进当前会话。
			// 脚本写不了索引条目，但可以把这个任务交出去——用户在这里按，
			// 就不用切页签、不用复制粘贴。
			function onDispatch() {
				if (dispatching) return;
				const prompt = health && health.rebuildPrompt ? String(health.rebuildPrompt) : "";
				if (!prompt) {
					setNote("没有可派发的提示词：先点「重新检查」让面板生成。");
					return;
				}
				setDispatching(true);
				setNote("");
				postApi("/aoci-panel/dispatch", { repo, sessionId, prompt }).then((res) => {
					setDispatching(false);
					if (!res || res.ok !== true) setErr(String((res && (res.error || res.detail)) || "派发失败"));
					else setNote(String(res.note || "已交给 Agent。"));
				}).catch((error) => {
					setDispatching(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			function onQuick(action) {
				if (!repo) return;
				setBusy(true);
				setNote("");
				postApi("/aoci-panel/action", { repo, bin, action }).then((res) => {
					setBusy(false);
					if (!res || res.error) {
						setErr(String((res && res.error) || action + " 失败"));
						return;
					}
					const head = res.summary && res.summary.headline ? String(res.summary.headline) : "";
					setNote(action + "：" + (head || "完成"));
					load(repo, bin, true);
				}).catch((error) => {
					setBusy(false);
					setErr(String(error && error.message ? error.message : error));
				});
			}

			function onPick(id) {
				if (sel === id) {
					setSel("");
					setDetail(null);
					return;
				}
				setSel(id);
				setDetail(null);
				api("/aoci-panel/entry", { repo, id }).then((res) => {
					setDetail(res || null);
				}).catch((error) => {
					setDetail({ error: String(error && error.message ? error.message : error) });
				});
			}

			const entries = (snap && snap.entries) || [];
			const needle = q.trim().toLowerCase();
			const filtered = needle
				? entries.filter((item) => item.id.toLowerCase().indexOf(needle) >= 0 || item.tags.toLowerCase().indexOf(needle) >= 0 || item.f.toLowerCase().indexOf(needle) >= 0)
				: entries;
			const shown = filtered.slice(0, 300);
			const cli = (snap && snap.cli) || {};

			const head = react.createElement("div", { className: "aoci-head" },
				react.createElement("span", { className: "aoci-title" }, "AOCI 认知"),
				react.createElement("div", { className: "aoci-tabs" },
					[["overview", "多工作区"], ["repo", "单仓库"], ["assets", "索引文件"], ["cognition", "认知"], ["binding", "绑定诊断"], ["init", "初始化"]].map((pair) =>
						react.createElement("button", {
							key: pair[0],
							className: "aoci-tab" + (tab === pair[0] ? " active" : ""),
							onClick: () => setTab(pair[0]),
						}, pair[1]))),
				react.createElement("span", { className: "aoci-spacer" }),
				react.createElement("button", {
					className: "aoci-btn",
					onClick: () => setGuideOpen(!guideOpen),
				}, guideOpen ? "收起引导" : "引导"),
				react.createElement("button", {
					className: "aoci-btn",
					title: "插件版本与更新",
					onClick: () => {
						setAboutOpen(!aboutOpen);
						if (!about) loadAbout(false);
					},
				}, "v" + (about && about.version ? about.version : "…") + (about && about.updateAvailable ? " · 新版本" : "")),
				bins.length > 1 ? react.createElement("select", {
					className: "aoci-select",
					title: "aoci 二进制（rc 版本降序，rc19+ 优先）",
					value: bin,
					onChange: (event) => {
						const next = event.target.value;
						setBin(next);
						if (repo) load(repo, next, true);
					},
				}, bins.map((item) => react.createElement("option", { key: item.path, value: item.path }, item.name))) : null,
				snap && snap.cachedAt ? react.createElement("span", { className: "aoci-k" }, "数据 " + stamp(snap.cachedAt)) : null,
				react.createElement("button", {
					className: "aoci-btn",
					disabled: busy || !repo,
					onClick: () => load(repo, bin, true),
				}, busy ? "载入中…" : "刷新"),
				react.createElement("button", {
					className: "aoci-btn",
					disabled: busy || !repo,
					onClick: onVerify,
				}, "校验"));

			const bodyChildren = [];
			if (err) bodyChildren.push(react.createElement("div", { className: "aoci-banner bad", key: "err" }, err));
			if (note) bodyChildren.push(react.createElement("div", { className: "aoci-banner", key: "note" }, note));
			if (guideOpen) bodyChildren.push(react.createElement(GuideCard, { key: "guide" }));
			if (aboutOpen) bodyChildren.push(react.createElement(AboutCard, {
				key: "about",
				about: about,
				busy: aboutBusy,
				onCheck: loadAbout,
			}));

			if (tab === "overview") {
				bodyChildren.push(react.createElement("div", { key: "ov" },
					react.createElement(OverviewList, {
						sessionId: sessionId,
						bin: bin,
						binDir: binDir,
						onPickRepo: (next) => {
							setRepo(next);
							load(next, bin, false);
							setTab("repo");
						},
					})));
			}

			if (tab === "assets") {
				bodyChildren.push(react.createElement(IndexAssetsView, {
					key: "assets",
					repo: repo,
					onChanged: () => load(repo, bin, true),
				}));
			}

			if (tab === "binding") {
				bodyChildren.push(react.createElement(BindingCard, { key: "binding", repo: repo, bin: bin, remote: props.remote, sessionId: sessionId }));
			}

			if (tab === "cognition") {
				// bin 未选时回退到已发现的最新二进制：治理指标（覆盖/预算/对齐）只有
				// 在能跑 aoci check 时才拿得到，空 bin 会退化成「治理不可用」。
				const cogBin = bin || (bins.length > 0 ? bins[0].path : "");
				bodyChildren.push(react.createElement(CognitionView, { key: "cog", repo: repo, bin: cogBin, binDir: binDir }));
			}

			if (tab === "init") {
				if (snap && snap.hasIndex === false) {
					bodyChildren.push(react.createElement(InstallWizard, {
						key: "wizard",
						repo: repo,
						bin: bin,
						onBinDir: (dir) => setBinDir(dir),
						onInstalled: () => load(repo, "", true),
					}));
				} else {
					bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "initinfo" },
						react.createElement("h4", null, "初始化"),
						react.createElement("p", { className: "aoci-intro" },
							"当前仓库已初始化 AOCI。若要为其他未初始化的工作区构建 AOCI，请用下方批量向导。"),
						react.createElement("div", { className: "aoci-row" },
							react.createElement("button", { className: "aoci-btn", onClick: () => load("", "", true) }, "切换仓库后自动出现单仓库向导"))));
				}
				bodyChildren.push(react.createElement(BatchWizard, {
					key: "batch",
					repos: repos,
					bin: bin,
					onInstalled: () => load(repo, "", true),
				}));
			}

			if (tab === "repo") {
				bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "repopick" },
					react.createElement("div", { className: "aoci-subbar", style: { marginBottom: "0" } },
						react.createElement("select", {
							className: "aoci-select",
							value: repo,
							disabled: busy,
							onChange: (event) => {
								const next = event.target.value;
								setRepo(next);
								load(next, bin, false);
							},
						}, repos.map((item) => react.createElement("option", { key: item.path, value: item.path },
							(item.title || item.path) + (item.hasIndex ? "" : "（无索引）")))),
						react.createElement("span", { className: "aoci-mini" }, "来自 DSH 注册工作区；默认自动定位到当前会话项目"))));
			}

			if (tab === "repo" && snap && snap.hasIndex === false) {
				bodyChildren.push(react.createElement(InstallWizard, {
					key: "wizard",
					repo: repo,
					bin: bin,
					onBinDir: (dir) => setBinDir(dir),
					onInstalled: () => load(repo, "", true),
				}));
			}

			if (tab === "repo" && snap && snap.hasIndex) {
				const status = snap.status || {};
				const governance = snap.governance;
				const check = snap.check;
				const aligned = check ? check.governanceAligned : (governance ? governance.governance_aligned === true : null);

				bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "overview" },
					react.createElement("h4", null, "索引概览"),
					react.createElement("div", { className: "aoci-grid" },
						react.createElement(Field, { key: "project", label: "项目", value: snap.project }),
						react.createElement(Field, { key: "layout", label: "布局", value: status.layout_mode || snap.formatVersion }),
						react.createElement(Field, { key: "entries", label: "索引条目", value: fmt(status.index_entries !== undefined ? status.index_entries : entries.length) }),
						react.createElement(Field, { key: "volumes", label: "卷", value: (snap.volumes || []).map((item) => item.id + (item.present ? "✓" : "✗")).join(" ") }),
						react.createElement(Field, { key: "composite", label: "composite_identity", value: shortHash(status.composite_identity) }),
						react.createElement(Field, { key: "baseline", label: "基线文件", value: status.baseline_exists ? fmt(status.baseline_files) : (status.baseline_exists === false ? "无" : "-") }),
						react.createElement(Field, { key: "baselineAt", label: "基线更新时间", value: status.baseline_updated || "-" }),
						react.createElement(Field, { key: "lastVerify", label: "最近 verify", value: status.last_verify || "-" }),
						react.createElement(Field, { key: "reports", label: "待处理报告", value: status.reports_pending === undefined ? "-" : fmt(status.reports_pending) })),
					(status.recent_ops || []).length > 0 ? react.createElement("div", { style: { marginTop: "8px" } },
						react.createElement("div", { className: "aoci-k" }, "最近操作"),
						react.createElement("div", { className: "aoci-code" }, status.recent_ops.slice(-5).reverse().join("\n"))) : null));

				const govChildren = [];
				govChildren.push(react.createElement("div", { className: "aoci-row", key: "line1" },
					aligned === null
						? react.createElement(Chip, { tone: "warn" }, "未取得治理事实")
						: (aligned ? react.createElement(Chip, { tone: "ok" }, "已对齐") : react.createElement(Chip, { tone: "bad" }, "未对齐")),
					check ? react.createElement(Chip, { tone: check.ok ? "ok" : "bad" }, "check " + (check.ok ? "ok" : "failed")) : null,
					check && check.nextAction ? react.createElement(Chip, { tone: check.nextAction === "none" ? "ok" : "warn" }, "下一步：" + check.nextAction) : null,
					governance ? react.createElement(Chip, { tone: Number(governance.pending_transactions) === 0 ? "ok" : "bad" }, "待处理事务 " + fmt(governance.pending_transactions)) : null,
					governance ? react.createElement(Chip, { tone: governance.recovery_pending ? "bad" : "ok" }, "Recovery " + (governance.recovery_pending ? "待处理" : "无")) : null,
					governance && governance.budget ? react.createElement(Chip, { tone: governance.budget.status === "healthy" ? "ok" : "warn" }, "预算 " + governance.budget.status + " " + fmt(governance.budget.whole_index_tokens) + "/" + fmt(governance.budget.target_tokens)) : null));

				if (governance) {
					const scope = governance.managed_scope || {};
					govChildren.push(react.createElement("div", { className: "aoci-grid", key: "grid" },
						react.createElement(Field, { key: "scopeAligned", label: "Scope 对齐", value: scope.aligned ? "是" : "否" }),
						react.createElement(Field, { key: "scopeChange", label: "需变更 Scope", value: scope.scope_change_required ? "是" : "否" }),
						react.createElement(Field, { key: "idx", label: "index 规则", value: fmt(scope.index_count) }),
						react.createElement(Field, { key: "obs", label: "observe 规则", value: fmt(scope.observe_count) }),
						react.createElement(Field, { key: "exc", label: "exclude 规则", value: fmt(scope.exclude_count) }),
						react.createElement(Field, { key: "pending", label: "待裁决观察", value: fmt(scope.observed_pending_review) }),
						react.createElement(Field, { key: "srcCount", label: "业务源文件", value: fmt(governance.code_source_count) }),
						react.createElement(Field, { key: "entryCount", label: "Code 条目", value: fmt(governance.code_entry_count) })));
					const drift = countDrift(governance.code_drift);
					govChildren.push(react.createElement("div", { key: "drift", style: { marginTop: "8px" } },
						react.createElement("div", { className: "aoci-k" }, "Code 漂移"),
						drift.length === 0
							? react.createElement("div", { className: "aoci-row" }, react.createElement(Chip, { tone: "ok" }, "无漂移"))
							: react.createElement("div", { className: "aoci-row" }, drift.map((item) => react.createElement(Chip, { key: item.label, tone: item.label === "仅行尾" ? "warn" : "bad" }, item.label + " " + fmt(item.count)))),
						drift.length > 0 ? react.createElement("div", { className: "aoci-code", style: { marginTop: "6px", maxHeight: "110px", overflow: "auto" } },
							drift.reduce((acc, item) => acc.concat(item.files.map((file) => "[" + item.label + "] " + file)), []).join("\n")) : null));
				}

				const findings = (check && check.findings) || (governance && governance.findings) || [];
				if (findings.length > 0) {
					govChildren.push(react.createElement("div", { key: "findings", style: { marginTop: "8px" } },
						react.createElement("div", { className: "aoci-k" }, "Findings"),
						react.createElement("div", { className: "aoci-code" }, findings.map((item) => "- " + String(item.code || "") + (item.domain ? " [" + item.domain + "]" : "") + (item.cause ? " ← " + item.cause : "")).join("\n"))));
				}

				if (!governance && (snap.ledger || []).length > 0) {
					govChildren.push(react.createElement("div", { key: "ledger", style: { marginTop: "8px" } },
						react.createElement("div", { className: "aoci-k" }, "持久化审计（.aoci/ledger.jsonl，来自历次真实运行）"),
						react.createElement("div", { className: "aoci-code" }, snap.ledger.map((item) => item.ts + "  " + item.op + "  exit=" + String(item.exitCode) + (item.warnings === undefined ? "" : "  warn=" + String(item.warnings)) + "  [" + item.source + "]").join("\n"))));
				}

				govChildren.push(react.createElement("div", { key: "cli", className: "aoci-k", style: { marginTop: "8px" } },
					"CLI: " + (cli.bin || "（未探测到）")
					+ (cli.transport ? " · 通道=" + cli.transport : "")
					+ (cli.sandbox ? " · sandbox=" + cli.sandbox : "")
					+ ((cli.attempts || []).length ? " · 尝试=" + cli.attempts.join(",") : "")));
				if (cli.detail) {
					govChildren.push(react.createElement("div", { key: "cliDetail", className: "aoci-code", style: { marginTop: "4px", maxHeight: "90px", overflow: "auto" } }, String(cli.detail)));
				}

				// 红色提示本身不解释「为什么没有一键按钮」，用户只能看着红框发愁。
				// 这一块把「真问题」与「常态待办」分开，并给出唯一可行的下一步。
				const driftBad = governance ? countDrift(governance.code_drift).filter((item) => item.label !== "仅行尾") : [];
				const hasIndexDebt = driftBad.length > 0 || (check && check.ok === false);
				const repairChildren = [];
				repairChildren.push(react.createElement("div", { className: "aoci-k" }, "这些红色提示是什么"));
				repairChildren.push(react.createElement("div", { className: "aoci-mini", style: { lineHeight: "1.6" } },
					hasIndexDebt
						? "索引与源码不同步：代码改了，索引条目没跟上。它不是故障，也不影响会话加载；AOCI 的治理要求是「索引跟上源码」，所以它一直红着直到被撰写。"
						: "当前索引与源码一致，没有需要处理的漂移。"));
				if (hasIndexDebt) {
					repairChildren.push(react.createElement("div", { className: "aoci-k", style: { marginTop: "10px" } }, "为什么没有「重建索引」按钮"));
					repairChildren.push(react.createElement("div", { className: "aoci-mini", style: { lineHeight: "1.6" } },
						"因为做不到。Managed Scope 下 aoci scan --force 会被拒绝，aoci update-entry 又强制要求 aoci_maintain 签发的源码指纹 —— 索引条目只能由模型读完源码后撰写，任何脚本（包括本插件）都生成不了。给一个按不动的按钮比不给更糟。"));
					repairChildren.push(react.createElement("div", { className: "aoci-k", style: { marginTop: "10px" } }, "能做的三件事"));
					repairChildren.push(react.createElement("div", { className: "aoci-row", style: { marginTop: "6px" } },
						react.createElement("button", { className: "aoci-btn", disabled: busy, onClick: () => onQuick("check") }, busy ? "…" : "重新检查"),
						react.createElement("button", { className: "aoci-btn", disabled: busy, onClick: () => onQuick("verify") }, busy ? "…" : "跑一次 verify"),
						react.createElement("button", { className: "aoci-btn", disabled: busy, onClick: () => onQuick("guide") }, busy ? "…" : "取 Agent Guide")));
					// 第四件事是唯一能真正推进索引的：把撰写任务派给 Agent。
					// 按钮就长在这一页——用户看到红框的地方，而不是另一个页签。
					repairChildren.push(react.createElement("div", { className: "aoci-k", style: { marginTop: "12px" } }, "让 Agent 去做"));
					repairChildren.push(react.createElement("div", { className: "aoci-mini", style: { lineHeight: "1.6" } },
						"索引条目只能由模型读完源码后撰写。点下面的按钮，把这段任务直接投进当前会话：Agent 会执行 aoci_maintain 领取批次、逐条撰写候选，直到 Whole-Index 对齐。"));
					repairChildren.push(react.createElement("div", { className: "aoci-row", style: { marginTop: "6px" } },
						react.createElement("button", {
							className: "aoci-btn primary",
							disabled: dispatching || !(health && health.rebuildPrompt),
							onClick: onDispatch,
						}, dispatching ? "派发中…" : "交给 Agent 执行" + (health && Number(health.authoring || 0) > 0 ? "（" + Number(health.authoring || 0) + " 项）" : "")),
						react.createElement("button", {
							className: "aoci-btn",
							disabled: !(health && health.rebuildPrompt),
							onClick: () => copyText(String((health && health.rebuildPrompt) || "")),
						}, "复制提示词")));
					if (health && health.rebuildNote) {
						repairChildren.push(react.createElement("div", { className: "aoci-mini", style: { marginTop: "8px", lineHeight: "1.6" } }, String(health.rebuildNote)));
					}
				}
				bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "repair" },
					react.createElement("h4", null, "怎么处理"),
					repairChildren));

				bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "gov" },
					react.createElement("h4", null, "治理状态"),
					govChildren));

				const listChildren = [];
				if (detail && !detail.error) {
					const decoded = decodeTag(detail.tags, snap.dictionary, detail.domain);
					listChildren.push(react.createElement("div", { className: "aoci-detail", key: "detail" },
						react.createElement("div", { className: "aoci-row" },
							react.createElement("span", { className: "aoci-name" }, detail.id),
							react.createElement("span", { className: "aoci-tag" }, "[" + detail.tags + "]"),
							react.createElement("span", { className: "aoci-spacer" }),
							react.createElement("button", { className: "aoci-btn", onClick: () => { setSel(""); setDetail(null); } }, "收起")),
						decoded ? react.createElement("div", { className: "aoci-row" }, decoded.map((item, index) => react.createElement(Chip, { key: index }, item))) : null,
						["f", "r", "a", "s"].map((key) => react.createElement("div", { className: "aoci-field", key },
							react.createElement("b", null, key.toUpperCase() + ":"),
							react.createElement("span", null, detail[key] && detail[key] !== "-" ? detail[key] : "—")))));
				} else if (detail && detail.error) {
					listChildren.push(react.createElement("div", { className: "aoci-banner bad", key: "detailErr" }, String(detail.error)));
				}

				listChildren.push(react.createElement("div", { className: "aoci-list", key: "list" },
					shown.length === 0
						? react.createElement("div", { className: "aoci-empty" }, "无匹配条目")
						: shown.map((item) => react.createElement("div", {
							key: item.id,
							className: "aoci-item" + (sel === item.id ? " sel" : ""),
							onClick: () => onPick(item.id),
						},
							react.createElement("span", { className: "aoci-f", style: { flex: "0 0 auto" } }, item.dir ? item.dir + "/" : ""),
							react.createElement("span", { className: "aoci-name" }, item.name),
							react.createElement("span", { className: "aoci-tag" }, "[" + item.tags + "]"),
							react.createElement("span", { className: "aoci-f" }, item.f)))));

				bodyChildren.push(react.createElement("div", { className: "aoci-card", key: "entries" },
					react.createElement("h4", null, "条目浏览 · " + fmt(filtered.length) + (filtered.length !== entries.length ? " / " + fmt(entries.length) : "")),
					react.createElement("div", { className: "aoci-row", style: { marginBottom: "8px" } },
						react.createElement("input", {
							className: "aoci-input",
							style: { flex: "1" },
							placeholder: "按路径 / 标签 / F 描述搜索…",
							value: q,
							onChange: (event) => setQ(event.target.value),
						})),
					listChildren));
			}

			return react.createElement("div", { className: "aoci-panel" },
				head,
				react.createElement("div", { className: "aoci-body" },
					busy && !snap ? react.createElement("div", { className: "aoci-empty" }, "正在读取 AOCI 状态…") : null,
					bodyChildren));
		}

		function apply(ctx) {
			ctx.effect(() => {
				const el = document.createElement("style");
				el.setAttribute("data-dsh-aoci-panel", "");
				el.textContent = CSS;
				document.head.appendChild(el);
				return () => {
					try {
						el.remove();
					} catch (error) {
						/* 样式已移除 */
					}
				};
			}, "dsh-aoci-panel: styles");
			ctx.slots.inject("conversation.view", () => {
				return ctx.slots.register({
					name: "conversation.view",
					id: "aoci",
					order: 30,
					label: "AOCI",
				}, (props) => react.createElement(AociPanel, { ...props, remote: ctx.remote }));
			});
		}

		module.exports = {
			name: "@58fly/dsh-aoci-panel",
			// remote.session 是宿主提供的「在系统里定位文件」通道；不声明就拿不到，
			// 面板里的定位按钮会永远呈禁用态。
			inject: ["slots", "remote", "remote.session"],
			apply,
		};
		return module.exports;
	}
});
