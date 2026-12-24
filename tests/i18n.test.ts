import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import {
  dirFor,
  normalizeLocale,
  translator,
  LOCALES,
  DEFAULT_LOCALE
} from "@/lib/i18n";
import { formatDate, formatPrice } from "@/lib/utils";

const SRC = path.join(process.cwd(), "src");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe("locale helpers", () => {
  it("defaults to English and normalizes the four supported locales", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(LOCALES).toEqual(["en", "fr", "ar", "es"]);
    expect(normalizeLocale(null)).toBe("en");
    expect(normalizeLocale("de")).toBe("en");
    expect(normalizeLocale("fr")).toBe("fr");
    expect(normalizeLocale("ar")).toBe("ar");
    expect(normalizeLocale("es")).toBe("es");
    expect(dirFor("ar")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
    expect(dirFor("fr")).toBe("ltr");
    expect(dirFor("es")).toBe("ltr");
  });

  it("translates every string in all four languages", () => {
    const args = ["Hello", "Bonjour", "مرحبا", "Hola"] as const;
    expect(translator("en")(...args)).toBe("Hello");
    expect(translator("fr")(...args)).toBe("Bonjour");
    expect(translator("ar")(...args)).toBe("مرحبا");
    expect(translator("es")(...args)).toBe("Hola");
  });
});

describe("localized formatting", () => {
  it("formats prices and rent suffixes per locale", () => {
    expect(formatPrice(3200000, "FOR_SALE", "en")).toMatch(/^3,200,000\sMAD$/);
    expect(formatPrice(3200000, "FOR_SALE", "es")).toMatch(/^3\.200\.000\sMAD$/);
    expect(formatPrice(12500, "FOR_RENT", "en")).toContain("/month");
    expect(formatPrice(12500, "FOR_RENT", "fr")).toContain("/mois");
    expect(formatPrice(12500, "FOR_RENT", "ar")).toContain("/شهر");
    expect(formatPrice(12500, "FOR_RENT", "es")).toContain("/mes");
  });

  it("formats dates with a distinct pattern per locale", () => {
    const date = new Date("2026-12-24T12:00:00Z");
    expect(formatDate(date, "en", false)).toMatch(/2026/);
    expect(formatDate(date, "fr", false)).toMatch(/2026/);
    expect(formatDate(date, "es", false)).toMatch(/2026/);
    expect(formatDate(date, "ar", false)).toMatch(/2026/);
    expect(new Set(LOCALES.map((l) => formatDate(date, l, false))).size).toBeGreaterThan(2);
  });
});

describe("localization completeness", () => {
  it("every t() call carries four non-empty translations", () => {
    const problems: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const text = fs.readFileSync(file, "utf8");
      const sf = ts.createSourceFile(
        file,
        text,
        ts.ScriptTarget.Latest,
        true,
        file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
      );
      const visit = (node: ts.Node) => {
        if (
          ts.isCallExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === "t"
        ) {
          const args = node.arguments;
          const ok =
            args.length === 4 &&
            args.every((arg) => {
              const value = arg.getText(sf).trim();
              if (!value) return false;
              if (ts.isStringLiteral(arg)) return arg.text.trim().length > 0;
              if (ts.isNoSubstitutionTemplateLiteral(arg)) {
                return arg.text.trim().length > 0;
              }
              return (
                ts.isTemplateExpression(arg) ||
                ts.isPropertyAccessExpression(arg) ||
                ts.isConditionalExpression(arg) ||
                ts.isIdentifier(arg) ||
                ts.isParenthesizedExpression(arg)
              );
            });
          if (!ok) {
            const pos = sf.getLineAndCharacterOfPosition(node.getStart());
            problems.push(
              `${path.relative(SRC, file)}:${pos.line + 1}: ${node.getText(sf).slice(0, 90)}`
            );
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
    }
    expect(problems).toEqual([]);
  });
});
