const TARKOV_GRAPHQL = "https://api.tarkov.dev/graphql";
const TARKOV_JSON_ENDPOINTS = "https://json.tarkov.dev/endpoints";

export async function fetchTarkovItemsFact(keyword: string): Promise<string> {
  const key = keyword.trim().toLowerCase();
  if (!key) return "";

  try {
    const query = `
      query ($name: String!) {
        items(name: $name, lang: en) {
          name
          shortName
          avg24hPrice
          wikiLink
        }
      }
    `;
    const res = await fetch(TARKOV_GRAPHQL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { name: keyword } }),
    });
    if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
    const json = (await res.json()) as {
      data?: {
        items?: Array<{
          name: string;
          shortName: string;
          avg24hPrice: number | null;
          wikiLink: string;
        }>;
      };
    };
    const items = json.data?.items?.slice(0, 5) ?? [];
    if (items.length === 0) return "조회된 아이템 없음";
    return items
      .map(
        (it) =>
          `- ${it.name} (${it.shortName}) | 24h평균:${it.avg24hPrice ?? "N/A"} | ${it.wikiLink}`,
      )
      .join("\n");
  } catch {
    return `tarkov.dev GraphQL 미응답(참고 엔드포인트 목록: ${TARKOV_JSON_ENDPOINTS})`;
  }
}
