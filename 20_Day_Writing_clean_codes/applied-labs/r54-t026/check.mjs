
import { chromium, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

// Local web server
const server = createServer(async (req, res) => {
    const files = {
        "/": ["index.html", "text/html"],
        "/index.html": ["index.html", "text/html"],
        "/example.js": ["example.js", "text/javascript"]
    };

    if (req.url === "/probe") {
        res.writeHead(200, {
            "Content-Type": "text/html"
        });
        res.end('<!DOCTYPE html><html><head><link rel="icon" href="data:,"></head><body>Import test</body></html>');
        return;
    }

    const file = files[req.url];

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

await new Promise(resolve => {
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

    // Test 1: Default US formatting
    await page.goto(url);

    await expect(page.locator("#result"))
        .toHaveText("1,234.5");

    console.log("PASS 1: US formatting");

    // Test 2: German formatting
    await page.selectOption("#locale", "de-DE");

    await expect(page.locator("#result"))
        .toHaveText("1.234,5");

    console.log("PASS 2: German formatting");

    // Test 3: Indian formatting
    await page.fill("#number", "1234567.5");
    await page.selectOption("#locale", "en-IN");

    await expect(page.locator("#result"))
        .toHaveText("12,34,567.5");

    console.log("PASS 3: Indian formatting");

    // Test 4: Invalid input
    await page.fill("#number", "");

    await expect(page.locator("#result"))
        .toHaveText("Enter a valid number");

    console.log("PASS 4: Invalid input");

    // Test 5: Recovery after invalid input
    await page.fill("#number", "1234.5");
    await page.selectOption("#locale", "en-US");

    await expect(page.locator("#result"))
        .toHaveText("1,234.5");

    console.log("PASS 5: Input recovery");

    // Test 6: Import without unwanted side effects
    await page.goto(url + "/probe");

    const requests = [];

    page.on("request", request => {
        requests.push(request.url());
    });

    const result = await page.evaluate(async () => {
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
            sameDOM: before === document.documentElement.outerHTML,
            mutations,
            exports: Object.keys(module)
        };
    });

    expect(result.sameDOM).toBe(true);
    expect(result.mutations).toBe(0);
    expect(result.exports).toEqual(["formatNumber"]);
    expect(requests).toEqual([url + "/example.js"]);

    console.log("PASS 6: Clean import and public API");

    // Test 7: Repeatability and preserved behaviour
    const results = await page.evaluate(async () => {
        const { formatNumber } = await import("/example.js");

        const fixtures = [
            [1234.5, "en-US", "1,234.5"],
            [1234.5, "de-DE", "1.234,5"],
            [1234567.5, "en-IN", "12,34,567.5"]
        ];

        return fixtures.map(([number, locale, expected]) => ({
            number,
            locale,
            expected,
            original: new Intl.NumberFormat(locale).format(number),
            actual: formatNumber(number, locale),
            repeated: formatNumber(number, locale)
        }));
    });

    for (const item of results) {
        expect(item.actual).toBe(item.expected);
        expect(item.actual).toBe(item.original);
        expect(item.actual).toBe(item.repeated);

        console.log(JSON.stringify(item));
    }

    console.log("PASS 7: Repeatability and refactoring");

    // Test 8: No browser errors
    expect(errors).toEqual([]);

    console.log("PASS 8: No browser errors");

    console.log("\nAll 8 test groups passed.");
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
} finally {
    if (browser) {
        await browser.close();
    }

    await new Promise(resolve => {
        server.close(resolve);
    });
}
