import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { ThemeContext } from "../context/ThemeContext";
import Navbar from "../components/Navbar";
import TopNavbar from "../components/TopNavbar";

function renderRoute(path, component = <App />) {
  return renderToStaticMarkup(
    <HelmetProvider>
      <ThemeContext.Provider value={{ theme: "light" }}>
        <MemoryRouter initialEntries={[path]}>{component}</MemoryRouter>
      </ThemeContext.Provider>
    </HelmetProvider>
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("public FAQ", () => {
  it("renders the actual FAQ route for visitors without a token", () => {
    const html = renderRoute("/faq");
    expect(html).toContain("What is Mockspire?");
    expect(html).toContain("Back to Home");
    expect(html).not.toContain("Back to Dashboard");
    expect(html).toContain('id="faq-search-input"');
  });

  it("preserves the dashboard return label when a session token exists", () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => "test-token" } });
    expect(renderRoute("/faq")).toContain("Back to Dashboard");
  });

  it.each(["/dashboard", "/setup", "/setup/resume", "/interview/1", "/recentactivity", "/results/1"])(
    "keeps %s behind the authentication guard",
    (path) => expect(renderRoute(path)).toContain("Loading...")
  );

  it("provides a real FAQ link in the landing navigation", () => {
    expect(renderRoute("/", <Navbar />)).toMatch(/href="\/faq"[^>]*>FAQ<\/a>/);
  });

  it("provides a visible FAQ link in the signed-in dashboard header", () => {
    const html = renderRoute("/dashboard", <TopNavbar user={{ name: "Test" }} />);
    expect(html).toContain('href="/faq"');
    expect(html).toContain("<span>FAQ</span>");
  });
});
