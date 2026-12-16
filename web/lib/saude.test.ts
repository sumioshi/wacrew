import { describe, expect, it } from "vitest";
import { paraMonitoramento } from "../app/api/health/route";

describe("paraMonitoramento", () => {
  it("aberto vira connected", () => {
    expect(paraMonitoramento("open")).toBe("connected");
  });

  it("qr continua qr", () => {
    expect(paraMonitoramento("qr")).toBe("qr");
  });

  it("todo o resto vira disconnected", () => {
    for (const estado of ["connecting", "close", "logged_out", "unknown", "offline"] as const) {
      expect(paraMonitoramento(estado)).toBe("disconnected");
    }
  });
});
