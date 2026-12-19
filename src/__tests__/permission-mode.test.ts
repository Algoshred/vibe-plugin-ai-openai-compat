import { describe, expect, it } from "bun:test";

const { createPlugin, SUPPORTED_PERMISSION_MODES } =
  await import("../index.js");

describe("openai-compat permissionMode capabilities (BOFF-25846)", () => {
  it("declares empty supportedPermissionModes (chat-only SDK provider)", () => {
    const plugin = createPlugin({ name: "test", dataDir: "/tmp" });
    const provider = plugin.providers!.ai!;

    expect(SUPPORTED_PERMISSION_MODES).toEqual([]);
    expect(provider.getSupportedPermissionModes?.()).toEqual([]);
    expect(provider.getSupportedPermissionModes?.("sdk")).toEqual([]);
    expect(provider.getCapabilities?.().supportedPermissionModes).toEqual([]);
  });

  it("rejects explicit permissionMode values cleanly on createSession and configureSession", async () => {
    const plugin = createPlugin({ name: "test", dataDir: "/tmp" });
    const provider = plugin.providers!.ai!;

    await expect(
      provider.createSession({
        name: "plan-attempt",
        agentType: "openai-compat",
        permissionMode: "plan",
      }),
    ).rejects.toThrow(/chat-only/i);

    await expect(
      provider.createSession({
        name: "fullauto-attempt",
        agentType: "openai-compat",
        permissionMode: "fullAuto",
      }),
    ).rejects.toThrow(/chat-only/i);

    const session = await provider.createSession({
      name: "chat-ok",
      agentType: "openai-compat",
    });

    await expect(
      provider.configureSession(session.id, { permissionMode: "plan" }),
    ).rejects.toThrow(/chat-only/i);
  });
});
