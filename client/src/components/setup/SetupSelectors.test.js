import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import InterviewTypeSelector from "./InterviewTypeSelector";
import LanguageSelector from "./LanguageSelector";
import QuestionCountSelector from "./QuestionCountSelector";
import { INTERVIEW_TYPES, QUESTION_COUNTS } from "./setupOptions";

describe("InterviewTypeSelector", () => {
  it("renders all four interview types with aria-pressed matching the selected value", () => {
    const html = renderToStaticMarkup(
      createElement(InterviewTypeSelector, {
        value: "Technical",
        onChange: () => {},
      })
    );

    expect(INTERVIEW_TYPES.map((item) => item.id)).toEqual([
      "Behavioral",
      "Technical",
      "HR",
      "System Design",
    ]);

    for (const item of INTERVIEW_TYPES) {
      expect(html).toContain(item.title);
      expect(html).toContain(item.description);
    }

    expect(html).toContain('role="group"');

    const pressedMatches = [...html.matchAll(/aria-pressed="(true|false)"/g)].map(
      (match) => match[1]
    );
    expect(pressedMatches).toEqual(["false", "true", "false", "false"]);
  });

  it("marks all interview types as aria-pressed=false when value is empty", () => {
    const html = renderToStaticMarkup(
      createElement(InterviewTypeSelector, {
        value: "",
        onChange: () => {},
      })
    );

    const pressedMatches = [...html.matchAll(/aria-pressed="(true|false)"/g)].map(
      (match) => match[1]
    );
    expect(pressedMatches).toEqual(["false", "false", "false", "false"]);
  });

  it("sets disabled attribute on option buttons when disabled is true", () => {
    const html = renderToStaticMarkup(
      createElement(InterviewTypeSelector, {
        value: "Technical",
        onChange: () => {},
        disabled: true,
      })
    );

    const disabledMatches = html.match(/disabled=""/g) || [];
    expect(disabledMatches).toHaveLength(4);
  });
});

describe("QuestionCountSelector", () => {
  it("renders 5, 10, and 15 with aria-pressed matching the selected count", () => {
    const html = renderToStaticMarkup(
      createElement(QuestionCountSelector, {
        value: 10,
        onChange: () => {},
      })
    );

    expect(QUESTION_COUNTS).toEqual([5, 10, 15]);
    expect(html).toContain('role="group"');
    expect(html).toContain(">5<");
    expect(html).toContain(">10<");
    expect(html).toContain(">15<");

    const pressedMatches = [...html.matchAll(/aria-pressed="(true|false)"/g)].map(
      (match) => match[1]
    );
    expect(pressedMatches).toEqual(["false", "true", "false"]);
  });

  it("marks all question counts as aria-pressed=false when value is empty", () => {
    const html = renderToStaticMarkup(
      createElement(QuestionCountSelector, {
        value: "",
        onChange: () => {},
      })
    );

    const pressedMatches = [...html.matchAll(/aria-pressed="(true|false)"/g)].map(
      (match) => match[1]
    );
    expect(pressedMatches).toEqual(["false", "false", "false"]);
  });

  it("sets disabled attribute on count buttons when disabled is true", () => {
    const html = renderToStaticMarkup(
      createElement(QuestionCountSelector, {
        value: 10,
        onChange: () => {},
        disabled: true,
      })
    );

    const disabledMatches = html.match(/disabled=""/g) || [];
    expect(disabledMatches).toHaveLength(3);
  });
});

describe("LanguageSelector", () => {
  const render = (props) =>
    renderToStaticMarkup(createElement(LanguageSelector, { value: "en-US", onChange: () => {}, ...props }));

  it("renders every language with aria-pressed matching the selected value", () => {
    const html = render({ value: "fr-FR" });

    const buttons = [...html.matchAll(/<button[^>]*lang="([^"]+)"[^>]*aria-pressed="(true|false)"/g)];
    expect(buttons.map((match) => [match[1], match[2]])).toEqual([
      ["en-US", "false"],
      ["es-ES", "false"],
      ["fr-FR", "true"],
      ["de-DE", "false"],
      ["pt-BR", "false"],
    ]);
    expect(html).toContain("Français");
  });

  it("sets disabled attribute on language buttons when disabled is true", () => {
    expect(render({ disabled: true }).match(/disabled=""/g)).toHaveLength(5);
  });
});
