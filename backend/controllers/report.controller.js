const puppeteer = require("puppeteer");
const PDFMerger = require("pdf-merger-js").default;


/* =========================
   DASHBOARD REPORT
========================= */
exports.generateDashboardReport = async (req, res) => {

    let browser;

    try {

        const token = req.headers.authorization?.split(" ")[1];
        const marketerId = req.body.marketerId;

        if (!token) {
            return res.status(401).send("Unauthorized");
        }

        browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu"
            ]
        });

        const pages = [
            "dashboard.html",
            "facebook.html",
            "instagram.html",
            "youtube.html",
        ];

        const merger = new PDFMerger();

        const BASE_URL = process.env.FRONTEND_URL
            ? `${process.env.FRONTEND_URL}/marketer/dashboard`
            : "http://localhost:5500/frontend/marketer/dashboard";

        for (const file of pages) {

            const page = await browser.newPage();

            await page.setExtraHTTPHeaders({
                "ngrok-skip-browser-warning": "true"
            });

            // inject auth
            await page.evaluateOnNewDocument((token, marketerId) => {
                localStorage.clear();
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify({ id: marketerId }));
            }, token, marketerId);

            console.log("Opening:", `${BASE_URL}/${file}`);

            await page.goto(`${BASE_URL}/${file}`, {
                waitUntil: "networkidle0"
            });

            console.log("Final URL:", page.url());

            // wait
            await page.waitForSelector("body");
            await new Promise(r => setTimeout(r, 4000));

            // Hide UI elements
            await page.evaluate(() => {
                document.querySelectorAll(".pdf-hide")
                    .forEach(el => el.style.display = "none");
            });

            const pdfBuffer = await page.pdf({
                format: "A4",
                printBackground: true
            });

            await merger.add(pdfBuffer);
            await page.close();
        }

        const finalPdf = await merger.saveAsBuffer();

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=Marketer-Report-${Date.now()}.pdf`
        });

        res.send(finalPdf);

    } catch (err) {

        console.log("Dashboard PDF Error:", err);
        res.status(500).send("PDF Error");

    } finally {

        if (browser) await browser.close();
    }
};


/* =========================
   CAMPAIGN REPORT
========================= */
exports.generateCampaignReport = async (req, res) => {

    let browser;

    try {

        const token = req.headers.authorization?.split(" ")[1];
        const { campaignId, marketerId } = req.body;

        if (!token) {
            return res.status(401).send("Unauthorized");
        }

        browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu"
            ]
        });

        const page = await browser.newPage();

        await page.evaluateOnNewDocument((token, marketerId) => {
            localStorage.clear();
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify({ id: marketerId }));
        }, token, marketerId);

        const BASE_URL = process.env.FRONTEND_URL
            ? `${process.env.FRONTEND_URL}/marketer/dashboard`
            : "http://localhost:5500/frontend/marketer/dashboard";

        await page.goto(`${BASE_URL}/dashboard.html`, {
            waitUntil: "networkidle0"
        });

        console.log("Campaign Page URL:", page.url());

        await page.waitForSelector("body");

        // safe delay instead of waitForFunction
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Filter campaign safely
        await page.evaluate((campaignId) => {

            document.querySelectorAll("#campaignTable tr")
                .forEach(row => {
                    if (!row.innerText.includes(String(campaignId))) {
                        row.style.display = "none";
                    }
                });

        }, campaignId);

        const pdf = await page.pdf({
            format: "A4",
            printBackground: true
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=Campaign-${campaignId}.pdf`
        });

        res.send(pdf);

    } catch (err) {

        console.log("Campaign PDF Error:", err);
        res.status(500).send("Campaign PDF Error");

    } finally {

        if (browser) await browser.close();
    }
};