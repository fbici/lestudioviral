// Only operational codes/hostnames are logged. Never log a token, secret, IP or message.
export async function verifyContactCaptcha(
  request: Request,
  secret: string,
  token: string,
  fetcher: typeof fetch,
) {
  const fail = (code: string, error: string, status = 400) => ({
    ok: false as const,
    code,
    error,
    status,
  });
  const body = new URLSearchParams({ secret: secret.trim(), response: token });
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) body.set("remoteip", ip);
  type Verification = {
    success?: boolean;
    hostname?: string;
    action?: string;
    "error-codes"?: string[];
  };
  let result: Verification | null = null;
  let httpStatus = 0;
  let stage: "request" | "response_json" | "response_shape" = "request";
  let failureKind = "invalid_response";
  try {
    const response = await fetcher(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(8000),
        body,
      },
    );
    httpStatus = response.status;
    stage = "response_json";
    // Siteverify also returns structured refusals (e.g. invalid-input-secret)
    // with HTTP 400. Do not discard their diagnostic as a network outage.
    const value: unknown = await response.json();
    stage = "response_shape";
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      "success" in value &&
      typeof value.success === "boolean"
    ) {
      // Never accept success on an unsuccessful HTTP response.
      if (value.success === false || response.ok)
        result = value as Verification;
    }
  } catch (error) {
    // Allowlisted types only: exception messages may contain credentials/URLs.
    const name = error instanceof Error ? error.name : "";
    failureKind = [
      "AbortError",
      "TimeoutError",
      "TypeError",
      "SyntaxError",
    ].includes(name)
      ? name
      : "other_exception";
  }
  if (!result) {
    console.error("Contact captcha rejected", {
      reason: "provider_unavailable",
      httpStatus,
      stage,
      failureKind,
    });
    return fail(
      "captcha_unavailable",
      "Le service de vérification est temporairement indisponible. Réessayez dans un instant.",
      503,
    );
  }
  const codes = Array.isArray(result["error-codes"])
    ? result["error-codes"]
    : [];
  const known = new Set([
    "missing-input-secret",
    "invalid-input-secret",
    "missing-input-response",
    "invalid-input-response",
    "bad-request",
    "timeout-or-duplicate",
    "internal-error",
  ]);
  const safeCodes = codes.filter((c) => known.has(c));
  if (result.success !== true) {
    console.error("Contact captcha rejected", {
      reason: "siteverify",
      httpStatus,
      codes: safeCodes,
    });
    if (
      codes.some(
        (c) => c === "invalid-input-secret" || c === "missing-input-secret",
      )
    )
      return fail(
        "captcha_configuration",
        "La configuration anti-spam du site doit être vérifiée par le studio. En attendant, écrivez à lestudioviral@gmail.com.",
        503,
      );
    if (codes.includes("timeout-or-duplicate"))
      return fail(
        "captcha_expired",
        "La vérification a expiré ou a déjà été utilisée. Une nouvelle vérification est nécessaire ; votre saisie est conservée.",
      );
    if (codes.includes("internal-error"))
      return fail(
        "captcha_unavailable",
        "Le service de vérification est temporairement indisponible. Réessayez dans un instant.",
        503,
      );
    return fail(
      "captcha_invalid",
      "La vérification n’a pas été acceptée par le serveur. Réessayez avec la nouvelle vérification ; votre saisie est conservée.",
    );
  }
  const expectedHost = new URL(request.url).hostname.toLowerCase();
  const actualHost =
    typeof result.hostname === "string"
      ? result.hostname.toLowerCase().replace(/\.$/, "")
      : "";
  if (actualHost !== expectedHost) {
    console.error("Contact captcha rejected", {
      reason: "hostname_mismatch",
      expectedHost,
      actualHost: /^[a-z0-9.-]{1,253}$/.test(actualHost)
        ? actualHost
        : "invalid_or_missing",
    });
    return fail(
      "captcha_hostname",
      "La vérification ne correspond pas à l’adresse de ce site. Rechargez cette page ; si le problème persiste, contactez le studio.",
    );
  }
  if (result.action && result.action !== "contact") {
    console.error("Contact captcha rejected", { reason: "action_mismatch" });
    return fail(
      "captcha_invalid",
      "La vérification ne correspond pas à ce formulaire. Rechargez la page et réessayez.",
    );
  }
  return { ok: true as const };
}
