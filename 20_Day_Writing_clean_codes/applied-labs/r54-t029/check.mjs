
import { chromium, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const files = new Map([
    ["/", ["index.html", "text/html"]],
    ["/index.html", ["index.html", "text/html"]],
    ["/example.js", ["example.js", "text/javascript"]]
]);

// Local HTTP server
const server = createServer(async (req, res) => {

    if (req.url === "/probe") {
        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(
            '<!DOCTYPE html><html><head>' +
            '<link rel="icon" href="data:,">' +
            '</head><body>Import test</body></html>'
        );

        return;
    }

    const file = files.get(req.url);

    if (!file) {
        res.writeHead(404);
        res.end("Not found");
        return;
    }

    try {
        const content = await readFile(
            new URL(file[0], import.meta.url)
        );

        res.writeHead(200, {
            "Content-Type": file[1]
        });

        res.end(content);

    } catch {
        res.writeHead(500);
        res.end("Server error");
    }
});

await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
});

const port = server.address().port;
const url = `http://127.0.0.1:${port}`;

let browser;

try {
    browser = await chromium.launch({
        headless: true
    });

    const page = await browser.newPage();

    const errors = [];
    let passed = 0;

    page.on("pageerror", error => {
        errors.push(error.message);
    });

    page.on("console", message => {
        if (message.type() === "error") {
            errors.push(message.text());
        }
    });

    console.log("Node.js:", process.version);
    console.log("Chromium:", browser.version());

    // Test 1: Import side effects and public API

    await page.goto(url + "/probe");

    const requests = [];

    const captureRequest = request => {
        requests.push(request.url());
    };

    page.on("request", captureRequest);

    const importResult = await page.evaluate(async () => {
        const before = document.documentElement.outerHTML;

        let mutations = 0;

        const observer = new MutationObserver(records => {
            mutations += records.length;
        });

        observer.observe(document.documentElement, {
            childList: true,
            attributes: true,
            characterData: true,
            subtree: true
        });

        const module = await import("/example.js");

        mutations += observer.takeRecords().length;

        observer.disconnect();

        return {
            sameDOM:
                before === document.documentElement.outerHTML,
            mutations,
            exports: Object.keys(module)
        };
    });

    expect(importResult.sameDOM).toBe(true);

    expect(importResult.mutations).toBe(0);

    expect(importResult.exports).toEqual([
        "formatBatch",
        "formatNumber"
    ]);

    expect(requests).toEqual([
        url + "/example.js"
    ]);

    page.off("request", captureRequest);

    passed++;

    console.log("PASS 1: Clean module import");

    // Test 2: Repeatable formatting

    const singleResults = await page.evaluate(async () => {
        const { formatNumber } =
            await import("/example.js");

        const fixtures = [
            [1234.5, "en-US", "1,234.5"],
            [1234.5, "de-DE", "1.234,5"],
            [1234567.5, "en-IN", "12,34,567.5"]
        ];

        return fixtures.map(
            ([number, locale, expected]) => ({
                number,
                locale,
                expected,
                actual: formatNumber(number, locale),
                repeated: formatNumber(number, locale)
            })
        );
    });

    for (const item of singleResults) {
        expect(item.actual).toBe(item.expected);
        expect(item.repeated).toBe(item.expected);

        console.log(JSON.stringify(item));
    }

    passed++;

    console.log("PASS 2: Repeatable number formatting");

    // Test 3: Browser interface

    await page.goto(url);

    await expect(page.locator("#result"))
        .toHaveText("1,234.5");

    await expect(page.locator("#operations"))
        .toHaveText("10");

    await page.selectOption("#locale", "de-DE");

    await page.click("#run");

    await expect(page.locator("#result"))
        .toHaveText("1.234,5");

    passed++;

    console.log("PASS 3: Browser interface");

    // Tests 4, 5 and 6: Input-scale experiments

    const sizes = [10, 100, 1000];

    for (const size of sizes) {

        // Independent expected-result fixtures
        const values = [1234.5, 2000, 50];

        const expectedValues = [
            "1,234.5",
            "2,000",
            "50"
        ];

        const inputs = Array.from(
            { length: size },
            (_, i) => values[i % values.length]
        );

        const expected = Array.from(
            { length: size },
            (_, i) => expectedValues[
                i % expectedValues.length
            ]
        );

        const actual = await page.evaluate(
            async inputs => {
                const { formatBatch } =
                    await import("/example.js");

                return formatBatch(inputs, "en-US");
            },
            inputs
        );

        // Verify every output
        expect(actual.results).toEqual(expected);

        // Verify number of operations
        expect(actual.operations).toBe(size);

        expect(actual.results.length).toBe(size);

        // Verify browser display for this size

        await page.fill("#number", "1234.5");

        await page.selectOption("#locale", "en-US");

        await page.selectOption("#size", String(size));

        await page.click("#run");

        await expect(page.locator("#result"))
            .toHaveText("1,234.5");

        await expect(page.locator("#operations"))
            .toHaveText(String(size));

        await expect(page.locator("#output-size"))
            .toHaveText(String(size));

        await expect(page.locator("#message"))
            .toHaveText(
                "All formatted values are correct"
            );

        passed++;

        console.log(JSON.stringify({
            inputSize: size,
            inputPattern: values,
            expectedOutputPattern: expectedValues,
            actualSample: actual.results.slice(0, 3),
            expectedOperations: size,
            actualOperations: actual.operations,
            expectedOutputSize: size,
            actualOutputSize: actual.results.length,
            allOutputsCorrect: true
        }));

        console.log(
            `PASS ${passed}: Scale experiment n=${size}`
        );
    }

    // Test 7: Browser errors

    expect(errors).toEqual([]);

    passed++;

    console.log("PASS 7: No browser errors");

    expect(passed).toBe(7);

    console.log(`\nAll ${passed} test groups passed.`);

} catch (error) {
    console.error("TEST FAILED:", error);

    process.exitCode = 1;

} finally {
    try {
        if (browser) {
            await browser.close();
        }
    } finally {
        await new Promise(resolve => {
            server.close(resolve);
        });
    }
}
