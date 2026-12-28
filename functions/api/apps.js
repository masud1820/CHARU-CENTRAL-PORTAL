const SERVICES = [
  {
    appId: "news",
    serviceName: "Bangla News CHARU",
    url: "https://bangla-news-charu-1mis.onrender.com",
  },
  {
    appId: "universal",
    serviceName: "CHARU Universal Platform",
    url: "https://charu-universal-platform-1ds8.onrender.com",
  },
  {
    appId: "voice-ai",
    serviceName: "CHARU Autonomous Voice AI",
    url: "https://charu-autonomous-voice-ai-assistant-5x0k.onrender.com",
  },
];

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=15, s-maxage=15",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

async function checkService(item) {
  try {
    const response = await fetch(item.url, {
      method: "GET",
      redirect: "follow",
      headers: { "Accept": "text/html,application/json;q=0.9,*/*;q=0.8" },
    });
    return [item.appId, {
      url: item.url,
      serviceName: item.serviceName,
      reachable: response.status >= 200 && response.status < 400,
      httpStatus: response.status,
      suspended: response.status === 404 || response.status === 410,
    }];
  } catch {
    return [item.appId, {
      url: item.url,
      serviceName: item.serviceName,
      reachable: false,
      httpStatus: null,
      suspended: false,
    }];
  }
}

export async function onRequestGet({ request }) {
  const origin = new URL(request.url).origin;
  const headers = { "Access-Control-Allow-Origin": origin, "Vary": "Origin" };
  const results = await Promise.all(SERVICES.map(checkService));
  const apps = Object.fromEntries(results);
  return json({ apps, updatedAt: new Date().toISOString() }, 200, headers);
}
