import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("página inicial", () => {
  it("presenta DevTrack y su propósito", () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html).toContain("DevTrack");
    expect(html).toContain("agentes de IA");
  });
});
