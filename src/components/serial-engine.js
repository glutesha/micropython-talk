(() => {
    const codapi = (window.codapi ??= {});
    codapi.engines ??= {};

    const BAUD = 115200;
    const RUN_TIMEOUT = 10_000;
    const CHUNK = 256;

    const enc = new TextEncoder();
    const dec = new TextDecoder();
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    let port = null;
    let reader = null;
    let writer = null;
    let connected = false;
    let buf = "";
    let waiters = [];
    let queue = Promise.resolve();

    async function connect() {
        if (connected) return;
        if (!("serial" in navigator)) {
            throw new Error("WebSerial unavailable.");
        }

        port =
            (await navigator.serial.getPorts())[0] ??
            (await navigator.serial.requestPort());
        await port.open({ baudRate: BAUD });
        writer = port.writable.getWriter();
        reader = port.readable.getReader();
        connected = true;
        readLoop();
    }

    async function readLoop() {
        try {
            for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                buf += dec.decode(value, { stream: true });
                for (const w of [...waiters]) w();
            }
        } catch {
        } finally {
            connected = false;
            try {
                reader.releaseLock();
                writer.releaseLock();
                await port.close();
            } catch {}
        }
    }

    function waitFor(marker, ms, what = JSON.stringify(marker)) {
        return new Promise((resolve, reject) => {
            const check = () => {
                const i = buf.indexOf(marker);
                if (i < 0) return false;
                const out = buf.slice(0, i);
                buf = buf.slice(i + marker.length);
                done();
                resolve(out);
                return true;
            };
            const timer = setTimeout(() => {
                done();
                reject(new Error(`Тimeout: ${what}`));
            }, ms);
            const done = () => {
                clearTimeout(timer);
                waiters = waiters.filter((w) => w !== check);
            };
            if (!check()) waiters.push(check);
        });
    }

    async function send(text) {
        const bytes = enc.encode(text);
        for (let i = 0; i < bytes.length; i += CHUNK) {
            await writer.write(bytes.subarray(i, i + CHUNK));
            await sleep(10);
        }
    }

    async function runMicroPython(code) {
        await send("\r\x03\x03");
        await sleep(100);
        buf = "";
        await send("\r\x01");
        await waitFor(
            "raw REPL; CTRL-B to exit\r\n>",
            2000,
            "raw REPL (is the baud rate correct?)",
        );
        await send(code);
        await send("\x04");
        await waitFor("OK", 2000);
        try {
            const stdout = await waitFor("\x04", RUN_TIMEOUT, "Output end");
            const stderr = await waitFor("\x04", 2000);
            await waitFor(">", 2000);
            return { stdout, stderr };
        } catch {
            const partial = buf;
            buf = "";
            await send("\x03"); // зависло (while True и т.п.) — прерываем
            return {
                stdout: partial,
                stderr: `Timeout: ${RUN_TIMEOUT / 1000} s (Ctrl-C)`,
            };
        }
    }

    function exec(req) {
        const job = queue.then(async () => {
            const start = Date.now();
            try {
                if (req.sandbox !== "micropython") {
                    throw new Error(`Serial: unknown sandbox "${req.sandbox}"`);
                }
                await connect();
                const { stdout, stderr } = await runMicroPython(req.files[""]);
                return {
                    ok: !stderr,
                    duration: Date.now() - start,
                    stdout,
                    stderr,
                };
            } catch (e) {
                return {
                    ok: false,
                    duration: Date.now() - start,
                    stdout: "",
                    stderr: String(e?.message ?? e),
                };
            }
        });
        queue = job;
        return job;
    }

    codapi.engines = { ...codapi.engines, serial: { init: () => {}, exec } };
})();
