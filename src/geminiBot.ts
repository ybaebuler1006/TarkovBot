import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export async function answerTarkovQuestion(
  question: string,
  tarkovFacts: string,
): Promise<string> {
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  const response = await ai.models.generateContent({
    model,
    contents: [
      `[TARKOV_DEV_FACTS]\n${tarkovFacts || "없음"}\n\n[USER_QUESTION]\n${question}`,
    ],
    config: {
      systemInstruction: [
        "너는 Escape from Tarkov 도우미다.",
        "TARKOV_DEV_FACTS에 실제 시세/판매처가 있으면 그 숫자를 우선으로 답해라.",
        "TARKOV_DEV_FACTS가 비어 있거나 조회 실패면 실시간 가격·패치 수치는 지어내지 말고 '현재 시세 API 조회 실패로 실시간 확인 불가'라고 먼저 밝힌 뒤, 일반적인 개념/활용 팁만 짧게 안내해라.",
        "답변은 한국어로 간결하게 작성하라.",
      ].join(" "),
      temperature: 0.2,
    },
  });

  return response.text ?? "응답 텍스트가 비어 있습니다.";
}
