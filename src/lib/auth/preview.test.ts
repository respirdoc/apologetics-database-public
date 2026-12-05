import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MISSING_BROKER_CLIENT_SECRET,
  PREVIEW_CLIENT_ID,
  brokerSignInUnavailableMessage,
  readGrokClientId,
  readGrokClientSecret,
} from "./preview.ts";

describe("readGrokClientSecret", () => {
  it("reads nothing when both env vars are missing or blank", () => {
    assert.equal(readGrokClientSecret({}), undefined);
    assert.equal(
      readGrokClientSecret({
        GROK_AUTH_CLIENT_SECRET: "  ",
        GROK_PREVIEW_CLIENT_SECRET: "",
      }),
      undefined,
    );
  });

  it("prefers the per-app secret over the shared preview secret", () => {
    assert.equal(
      readGrokClientSecret({
        GROK_AUTH_CLIENT_SECRET: " per-app ",
        GROK_PREVIEW_CLIENT_SECRET: "preview",
      }),
      "per-app",
    );
  });

  it("uses the preview secret only when the per-app secret is unset", () => {
    assert.equal(
      readGrokClientSecret({ GROK_PREVIEW_CLIENT_SECRET: "preview" }),
      "preview",
    );
  });
});

describe("readGrokClientId", () => {
  it("falls back to the public preview client id", () => {
    assert.equal(readGrokClientId({}), PREVIEW_CLIENT_ID);
  });

  it("prefers GROK_AUTH_CLIENT_ID, then GROK_PREVIEW_CLIENT_ID", () => {
    assert.equal(
      readGrokClientId({
        GROK_AUTH_CLIENT_ID: "app",
        GROK_PREVIEW_CLIENT_ID: "preview",
      }),
      "app",
    );
    assert.equal(readGrokClientId({ GROK_PREVIEW_CLIENT_ID: "preview" }), "preview");
  });
});

describe("brokerSignInUnavailableMessage", () => {
  it("stays quiet when a secret is configured and auth is on", () => {
    assert.equal(
      brokerSignInUnavailableMessage({ authDisabled: false, clientSecret: "set" }),
      null,
    );
  });

  it("fails closed with a clear message when the secret is missing", () => {
    assert.equal(
      brokerSignInUnavailableMessage({ authDisabled: false, clientSecret: undefined }),
      MISSING_BROKER_CLIENT_SECRET,
    );
    assert.equal(
      brokerSignInUnavailableMessage({ authDisabled: false, clientSecret: "  " }),
      MISSING_BROKER_CLIENT_SECRET,
    );
  });

  it("does not demand a secret when auth is explicitly off", () => {
    const message = brokerSignInUnavailableMessage({
      authDisabled: true,
      clientSecret: undefined,
    });
    assert.equal(message, "Sign-in is disabled (VITE_AUTH_ENABLED=false).");
    assert.doesNotMatch(message ?? "", /GROK_PREVIEW_CLIENT_SECRET/);
  });
});
