
import { chromium, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

// Files available through the local server
const files = new Map([
    ["/", ["index.html", "text/html"]],
    ["/index.html", ["index.html", "text/html"]],
    ["/example.js", ["example.js", "text/javascript"]]
]);

// Create the local HTTP server
const server = createServer(async (req, res) => {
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

// Start the server on an available port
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

    // Capture browser errors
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

    // Open the local application
    await page.goto(url);

    // Identify the current browser session
    await page.evaluate(() => {
        window.labSession = "original-session";
    });

    // Reusable function for checking expected results
    async function verify(name, query, expected) {
        await expect(page.locator("#search"))
            .toHaveValue(query);

        await expect(page.locator("#count"))
            .toHaveText(String(expected.length));

        await expect(page.locator("#results li"))
            .toHaveCount(expected.length);

        if (expected.length > 0) {
            await expect(page.locator("#results li"))
                .toHaveText(expected);

            await expect(page.locator("#message"))
                .toHaveText("");
        } else {
            await expect(page.locator("#message"))
                .toHaveText("No countries found");
        }

        const actual = await page
            .locator("#results li")
            .allTextContents();

        const actualCount = await page
            .locator("#count")
            .textContent();

        expect(actual).toEqual(expected);

        expect(Number(actualCount))
            .toBe(expected.length);

        passed++;

        console.log(`PASS ${passed}: ${name}`);

        console.log(JSON.stringify({
            query,
            expected,
            actual,
            expectedCount: expected.length,
            actualCount: Number(actualCount)
        }));
    }

    // Test 1: Empty query shows all countries
    await verify(
        "Initial empty query",
        "",
        ["India", "Iceland", "Japan"]
    );

    // Test 2: Partial country name
    await page.fill("#search", "ia");

    await verify(
        "Partial name search",
        "ia",
        ["India"]
    );

    // Test 3: Uppercase search
    await page.fill("#search", "INDIA");

    await verify(
        "Case-insensitive search",
        "INDIA",
        ["India"]
    );

    // Test 4: Another valid country
    await page.fill("#search", "jap");

    await verify(
        "Japan search",
        "jap",
        ["Japan"]
    );

    // Test 5: No matching countries
    await page.fill("#search", "xyz");

    await verify(
        "Empty result state",
        "xyz",
        []
    );

    // Test 6: Recovery without restarting
    await page.fill("#search", "ia");

    await verify(
        "Recovery after empty result",
        "ia",
        ["India"]
    );

    // Test 7: Clear search button
    await page.click("#clear");

    await verify(
        "Clear search restores all countries",
        "",
        ["India", "Iceland", "Japan"]
    );

    // Test 8: Confirm that the page was not restarted
    const session = await page.evaluate(() => {
        return window.labSession;
    });

    expect(session).toBe("original-session");

    passed++;

    console.log(
        `PASS ${passed}: Recovery without page restart`
    );

    // Test 9: Verify absence of browser errors
    expect(errors).toEqual([]);

    passed++;

    console.log(
        `PASS ${passed}: No browser errors`
    );

    expect(passed).toBe(9);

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
