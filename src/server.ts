import "dotenv/config";
import express from "express";
import cors from "cors";
import { fetchTarkovItemsFact } from "./tarkovApi.js";
import { answerTarkovQuestion } from "./geminiBot.js";

const app = express();
app.use(cors()); // GitHub Pages에서 요청할 수 있게 허용
app.use(express.json());

function extractItemKeyword(question: string): string {
  const match = question.match(/[A-Za-z0-9\-_. ]{3,}/);
  return match ? match[0].trim() : "";
}

app.post("/api/chat", async (req, res) => {
  const question = String(req.body?.question ?? "").trim();
  if (!question) {
    return res.status(400).json({ error: "질문을 입력해 주세요." });
  }

  const keyword = extractItemKeyword(question);
  let facts = "";
  try {
    facts = await fetchTarkovItemsFact(keyword);
  } catch (err) {
    facts = `API 조회 실패: ${(err as Error).message}`;
  }

  try {
    const answer = await answerTarkovQuestion(question, facts);
    return res.json({ answer });
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TarkovBot API server listening on port ${PORT}`);
});
