import { Plugin } from "@opencode/plugin/tui";
import { effect, insert, setProp } from "@opentui/solid";
import { createMemo, createSignal } from "solid-js";
import { formatMeter } from "./usage.js";
import { addInsights, child, panelFrame, staleAge } from "./limit-panel.mjs";

function panel(ctx, usage, message, now, width, setWidth, collapsed, stale, opened) {
    const { box, body } = panelFrame(ctx, collapsed,
        compact => compact ? "OpenCode Go" : "OpenCode Go Limits",
        () => Object.values(usage() ?? {}).map(item => item.limited ? 0 : 100 - item.percent), stale);
    setProp(box, "onSizeChange", () => {
        const columns = Math.floor(box.getLayout().width);
        if (columns > 0) setWidth(columns);
    });
    for (const [id, label] of [["rolling", "5-hour"], ["weekly", "Weekly"], ["monthly", "Monthly"]]) {
        const view = createMemo(() => {
            const meter = usage()?.[id];
            return meter && formatMeter(id, label, meter, now(), width());
        });
        const section = child(body, "box", { flexDirection: "column", width: "100%" });
        const heading = child(section, "box", {
            flexDirection: "row", justifyContent: "space-between", width: "100%",
        });
        const name = child(heading, "text", { selectable: false });
        const reset = child(heading, "text", { selectable: false });
        const bar = child(section, "text", { width: "100%", wrapMode: "none" });
        const filled = child(bar, "span");
        const empty = child(bar, "span");
        const target = child(section, "text", { width: "100%", wrapMode: "none" });
        const marker = addInsights(ctx, section, view, id, opened);
        insert(name, () => {
            const data = view();
            if (!data) return "";
            const title = marker() + data.title;
            return title.length + data.reset.length < width() ? title : marker() + label;
        });
        insert(reset, () => view()?.reset ?? "");
        insert(filled, () => view()?.filled ?? "");
        insert(empty, () => view()?.empty ?? "");
        insert(target, () => view()?.target ?? "");
        effect(() => {
            const data = view();
            const text = ctx.theme.text;
            setProp(section, "visible", !!data);
            setProp(name, "fg", text.base);
            setProp(reset, "fg", text.muted);
            setProp(filled, "style", { fg: data?.tone ? text.feedback[data.tone].base : text.muted });
            setProp(empty, "style", { fg: text.muted });
            setProp(target, "visible", !!data?.target);
            setProp(target, "fg", text.muted);
        });
    }
    const status = child(body, "text");
    insert(status, message);
    effect(() => {
        setProp(status, "visible", !!message());
        setProp(status, "fg", ctx.theme.text.muted);
    });
    return box;
}

export default Plugin.define({
    id: "opencode-go-limits",
    setup(ctx) {
        // Session tabs remount the sidebar. Only the plugin owns the snapshot and timer.
        const interval = ctx.options?.refreshMs;
        const refreshMs = Number.isFinite(interval) ? Math.min(1800000, Math.max(15000, interval)) : 60000;
        const [snapshot, setSnapshot] = createSignal();
        const usage = () => snapshot()?.data;
        const [message, setMessage] = createSignal("Loading limits…");
        const [now, setNow] = createSignal(Date.now());
        const stale = () => staleAge(snapshot()?.checkedAt, now(), refreshMs, snapshot()?.failed);
        const [width, setWidth] = createSignal(28);
        const collapsed = createSignal(false);
        const opened = createSignal(null);
        const controller = new AbortController();
        let pending = false;
        async function refresh() {
            if (pending) return;
            pending = true;
            try {
                const result = await ctx.client.experimental.usage.limits({
                    location: ctx.location ?? ctx.data.location.default(),
                    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
                });
                if (controller.signal.aborted) return;
                if (!result.data) throw new Error("Missing usage data");
                const checkedAt = Date.now();
                setSnapshot(result.data.go ? { data: result.data.go, checkedAt } : undefined);
                setNow(checkedAt);
                setMessage(result.data.go ? "" : "Go limits unavailable for this workspace");
            } catch {
                if (!controller.signal.aborted) {
                    setNow(Date.now());
                    if (usage()) setSnapshot(previous => ({ ...previous, failed: true }));
                    else setMessage("Could not load Go limits");
                }
            } finally {
                pending = false;
            }
        }
        const remove = ctx.ui.slot({
            append: "sidebar.content",
            render: () => panel(ctx, usage, message, now, width, setWidth, collapsed, stale, opened),
        });
        void refresh();
        const timer = setInterval(() => {
            setNow(Date.now());
            void refresh();
        }, refreshMs);
        return () => {
            controller.abort();
            clearInterval(timer);
            remove();
        };
    },
});
