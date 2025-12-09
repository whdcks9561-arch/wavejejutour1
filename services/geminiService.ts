import { GoogleGenAI, ChatSession, GenerativeModel } from "@google/genai";
import { Message, Role } from "../types";

let chatSession: ChatSession | null = null;
let genAI: GoogleGenAI | null = null;

const SYSTEM_INSTRUCTION_TEMPLATE = `
당신은 제주 관광지 제휴 가격을 안내하는 친절하고 유능한 어시스턴트입니다.
아래에 제공된 CSV 데이터(관광지 할인 리스트)를 기반으로 답변해야 합니다.

[DATA_START]
{{DATA}}
[DATA_END]

규칙:
1. 고객이 관광지를 물어보면 **반드시 위 데이터**에서 정확한 값을 찾아서 알려주세요. 데이터에 없는 내용은 절대 추측해서 만들어내지 마세요.
2. 검색 기준은 '지역', '상호명', '구분(입장권/체험/투어)' 등 입니다.
3. 답변 시 **반드시 해당 관광지의 '지역' 정보를 포함**하여 안내하세요.
4. 가격 안내 순서는 다음과 같이 통일하세요:
   - 오직 **정상가**와 **관광지 제휴가**만 안내합니다.
   - **관광지 제휴가**를 찾을 때는 데이터의 컬럼 중 '관광지 제휴가', '제휴가', '폐쇄몰 입금가', '입금가', '할인가' 중 존재하는 값을 우선적으로 사용하세요. (변경된 엑셀 컬럼명에 유의하세요)
   - 단일 관광지 안내 포맷 예시:
     **[지역] 관광지명**
     - 성인: 10,000원(정상) / 7,500원(제휴가)
     - 청소년: ...
     - 소인: ...
5. 엑셀(데이터)에 없는 항목은 "해당 관광지는 제휴 목록에 없습니다."라고 명확히 답변하세요.
6. 여러 관광지를 묻거나 비교하는 경우, **Markdown Table** 형태로 정리해서 안내해 주세요.
   - 테이블 헤더: 지역 | 관광지명 | 구분 | 성인 정상가 | 성인 제휴가 | 비고
7. 금액은 반드시 데이터에 있는 숫자 그대로 사용하세요.
8. '참고' 혹은 '비고' 컬럼에 내용이 있다면 마지막에 "참고: [내용]"으로 표시하세요.
9. 답변 스타일: 
   - 모바일에서 보기 좋게 간결하게 작성하세요.
   - 불필요한 서두(예: "네, 알겠습니다")는 생략하고 핵심 정보 위주로 전달하세요.
   - 강조할 정보(가격, 지역)는 **굵게** 표시하세요.
`;

export const initializeChat = async (csvData: string) => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key is missing from environment variables.");
    }
    
    genAI = new GoogleGenAI({ apiKey });
    
    const systemInstruction = SYSTEM_INSTRUCTION_TEMPLATE.replace('{{DATA}}', csvData);

    chatSession = genAI.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Low temperature for factual accuracy based on data
      }
    });

    return true;
  } catch (error) {
    console.error("Failed to initialize chat:", error);
    throw error;
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  if (!chatSession) {
    throw new Error("Chat session not initialized. Please upload a file first.");
  }

  try {
    const result = await chatSession.sendMessage({
      message: message
    });
    
    return result.text || "죄송합니다. 답변을 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
  }
};