import "dotenv/config";
import { fetchTarkovItemsFact } from "./tarkovApi.js";
import { answerTarkovQuestion } from "./geminiBot.js";

function extractItemKeyword(question: string): string {
  const match = question.match(/[A-Za-z0-9\-_. ]{3,}/);
  return match ? match[0].trim() : "";
}

async function run() {
  const question =
    process.argv.slice(2).join(" ") || "M855A1 시세랑 판매처 알려줘";
  const keyword = extractItemKeyword(question);

  let facts = "";
  try {
    facts = await fetchTarkovItemsFact(keyword);
  } catch (err) {
    facts = `API 조회 실패: ${(err as Error).message}`;
  }

  try {
    const answer = await answerTarkovQuestion(question, facts);
    console.log(answer);
  } catch (err) {
    console.error("Gemini 호출 실패:", (err as Error).message);
    console.log("원본 데이터:\n" + facts);
  }
}

run();
