const puppeteer = require("puppeteer");
const PDFMerger = require("pdf-merger-js").default;


exports.generateDashboardReport = async (req, res) => {

    try {

        const { token, marketerId } = req.body;

        const browser = await puppeteer.launch({
            headless: "new",
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage"
            ]
        });

        const pages = [
            "dashboard.html",
            "facebook.html",
            "instagram.html",
            "youtube.html",
            "twitter.html"
        ];

        const merger = new PDFMerger();

        for (const file of pages) {

            console.log("Generating PDF for:", file);

            const page = await browser.newPage();

            await page.evaluateOnNewDocument((token, marketerId) => {

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify({ id: marketerId }));

            }, token, marketerId);

            await page.goto(
                `http://127.0.0.1:5500/frontend/marketer/dashboard/${file}`,
                { waitUntil: "networkidle0" }
            );

            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log("Creating PDF:", file);

            const pdfBuffer = await page.pdf({
                format: "A4",
                printBackground: true
            });

            console.log("PDF Created:", file);

            await merger.add(pdfBuffer);

            await page.close();

        }

        await browser.close();

        const finalPdf = await merger.saveAsBuffer();

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": "attachment; filename=Marketer-Report.pdf"
        });

        res.send(finalPdf);

    } catch (err) {

        console.log("Dashboard PDF Error:", err);
        res.status(500).send("PDF Error");

    }

};
exports.generateCampaignReport = async (req, res) => {

    try {

        const { campaignId, token, marketerId } = req.body;

        const browser = await puppeteer.launch({
            headless: "new",
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage"
            ]
        });

        const page = await browser.newPage();

        await page.evaluateOnNewDocument((token, marketerId) => {

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify({ id: marketerId }));

        }, token, marketerId);


        await page.goto(
            "http://127.0.0.1:5500/frontend/marketer/dashboard/dashboard.html",
            { waitUntil: "networkidle0" }
        );


        // wait dashboard load
        await page.waitForFunction(
            () => window.dashboardLoaded === true,
            { timeout: 60000 }
        );


        // UI render delay
        await new Promise(resolve => setTimeout(resolve, 1500));


        // filter campaign
        await page.evaluate((campaignId) => {

            document.querySelectorAll("#campaignTable tr")
                .forEach(row => {

                    if (!row.innerText.includes(campaignId)) {
                        row.style.display = "none";
                    }

                });

        }, campaignId);


        const pdf = await page.pdf({
            format: "A4",
            printBackground: true
        });


        await browser.close();

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": "attachment; filename=campaign.pdf"
        });

        res.send(pdf);

    } catch (err) {

        console.log("Campaign PDF Error:", err);
        res.status(500).send("Campaign PDF Error");

    }

};