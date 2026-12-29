const request = require("supertest");
const jwt = require("jsonwebtoken");

// The PDF reader is replaced here, so these tests need no real resume files
let mockPages = [];
jest.mock("pdf-parse", () => ({
    PDFParse: class {
        async getInfo() { return { total: mockPages.length }; }
        async getText() { return { pages: mockPages.map((text) => ({ text })) }; }
        async destroy() {}
    }
}));

process.env.JWT_SECRET = "test-secret";
const app = require("../app");

const token = `Bearer ${jwt.sign({ id: "u1" }, "test-secret")}`;
const pdf = Buffer.from("%PDF-1.4 test");

const upload = (file = pdf) =>
    request(app)
        .post("/api/resume/parse")
        .set("Authorization", token)
        .attach("resume", file, "resume.pdf");

describe("POST /api/resume/parse", () => {
    it("returns the resume sections", async () => {
        mockPages = ["Skills\nLanguages: Python, JavaScript\nProjects\nChat app\nHobbies\nChess"];
        const res = await upload();

        expect(res.status).toBe(200);
        expect(res.body.resume.skills).toEqual(["Python", "JavaScript"]);
        expect(res.body.resume.projects).toEqual(["Chat app"]);
        expect(res.headers["cache-control"]).toBe("no-store");
    });

    it("rejects signed-out users", async () => {
        const res = await request(app).post("/api/resume/parse");
        expect(res.status).toBe(401);
    });

    it("rejects a missing file", async () => {
        const res = await request(app).post("/api/resume/parse").set("Authorization", token);
        expect(res.status).toBe(400);
    });

    it("rejects a file that is not a PDF", async () => {
        const res = await upload(Buffer.from("hello"));
        expect(res.status).toBe(415);
    });

    it("rejects a file over 2 MB", async () => {
        const res = await upload(Buffer.alloc(2 * 1024 * 1024 + 1));
        expect(res.status).toBe(413);
    });

    it("rejects a resume with no text", async () => {
        mockPages = [""];
        const res = await upload();
        expect(res.status).toBe(422);
    });

    it("rejects more than 10 pages", async () => {
        mockPages = Array(11).fill("Skills");
        const res = await upload();
        expect(res.status).toBe(422);
    });
});