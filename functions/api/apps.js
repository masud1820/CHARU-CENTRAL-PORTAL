const SERVICES = [
  {
    appId: "news",
    serviceId: "srv-dcpamg2jnfac73cm02og",
    keyName: "RENDER_API_KEY_CHARU",
  },
  {
    appId: "universal",
    serviceId: "srv-dcpac5ss728c73bj7rcg",
    keyName: "RENDER_API_KEY_CHARU",
  },
  {
    appId: "voice-ai",
    serviceId: "srv-dclf6k2fngtc73c76f6g",
    keyName: "RENDER_API_KEY_MASUD",
  },
];

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function extractService(payload) {
  if (payload && payload.service) return payload.service;
  if (Array.isArray(payload) && payload[0]?.service) return payload[0].service;
  return payload;
}

async function readRenderService(serviceId, apiKey) {
  const response = await fetch(`https://api.render.com/v1/services/${encodeURIComponent(serviceId)}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Render API returned ${response.status}`);
  }

  const service = extractService(await response.json());
  const url = service?.serviceDetails?.url || service?.url;
  if (typeof url !== "string") throw new Error("Render service URL was not present");

  const parsed = new URL(url);
  if (parsed.protocol !== "https:") throw new Error("Only HTTPS app URLs are allowed");

  return {
    url: parsed.href,
    suspended: service?.suspended === "suspended",
    serviceName: service?.name || null,
  };
}

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  const headers = { "Access-Control-Allow-Origin": origin, "Vary": "Origin" };

  const missingKeys = [...new Set(SERVICES.map(item => item.keyName))]
    .filter(keyName => !env[keyName]);

  if (missingKeys.length) {
    return json({
      error: "render_registry_not_configured",
      missingSecrets: missingKeys,
      message: "Add the required Render read-only API keys as Cloudflare Pages secrets.",
    }, 503, headers);
  }

  const results = await Promise.allSettled(SERVICES.map(async item => {
    const apiKey = env[item.keyName];
    const service = await readRenderService(item.serviceId, apiKey);
    return [item.appId, service];
  }));

  const apps = {};
  const errors = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      const [appId, service] = result.value;
      apps[appId] = service;
    } else {
      errors.push({
        appId: SERVICES[index].appId,
        message: "Unable to read this service from Render.",
      });
    }
  });

  if (Object.keys(apps).length === 0) {
    return json({ error: "render_registry_unavailable", apps, errors }, 502, headers);
  }

  return json({ apps, errors, updatedAt: new Date().toISOString() }, 200, headers);
}
