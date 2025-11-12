
import { GoogleGenAI, Type } from "@google/genai";
import type { ReportData, AnalysisResult } from '../types';

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const analyzeReport = async (report: ReportData): Promise<AnalysisResult> => {
    const prompt = `
    다음은 익명으로 접수된 학교 폭력 제보입니다. 내용을 면밀히 분석하여 지정된 JSON 형식으로 응답해주세요.

    [제보 데이터]
    - 학교명: ${report.school || '미기입'}
    - 발생 일시: ${report.incidentDate || '미기입'}
    - 발생 장소: ${report.location}
    - 가해자: ${report.perpetrator || '미기입'}
    - 피해자: ${report.victimName || '미기입'} (주의: 피해자 실명은 분석을 위해서만 참고하고, 절대 결과 텍스트나 외부에 언급/유출하면 안 됩니다.)
    - 제보자가 선택한 폭력 유형: ${report.bullyingTypes.join(', ')}${report.otherBullyingTypeDetail ? ` (기타 상세: ${report.otherBullyingTypeDetail})` : ''}
    - 상세 내용: ${report.description}
    - 증거 자료: ${report.evidence.length > 0 ? `${report.evidence.length}개 증거 파일(이미지/음성) 첨부됨` : '없음'}

    [분석 및 판단 필수 기준 (매우 중요)]
    다음 기준을 엄격하게 적용하여 판단하세요. AI로서 논리적 모순과 물리적 불가능성을 찾아내야 합니다.

    1. **자료 조작 여부 및 일관성 검토**:
       - 첨부된 사진/음성의 시간대나 환경이 텍스트에 서술된 '발생 일시/장소'와 일치하는가? (예: 텍스트는 '밤'인데 사진은 '낮'인 경우, 텍스트는 '교실'인데 사진은 '운동장'인 경우)
       - 상황 설명과 증거 자료가 문맥상 일치하는가?

    2. **사실성 및 개연성 검토**:
       - 서식에 명시된 '장소', '시간대', '가해자 이름'이 실제 존재 가능한가?
       - 시간대가 물리적으로 가능한가? (예: 25시, 13월 등 존재하지 않는 시간/날짜)
       - 이름이나 장소가 명백한 허구(만화 캐릭터, 판타지 지명 등)이거나 장난스러운 내용인가?

    [조치 단계 (Action Level) 결정 가이드]
    위 검토 결과를 바탕으로 다음 3단계 중 하나를 선택하세요:
    
    - **'1단계(상담)'**: 
      증거가 부족하거나, 내용의 신뢰도가 낮거나, 조작/허위 의심이 있는 경우. 또는 단순 교우 관계 갈등이나 심리적 지원이 우선인 경우.
      
    - **'2단계(학교 연계)'**: 
      내용이 구체적이고 일관성이 있으며, 학교 폭력 정황이 뚜렷하지만 긴급한 물리적 위험은 없는 경우. 학교 내 전담 기구의 조사가 필요함.
      
    - **'3단계(경찰 즉시 연계)'**: 
      신체적 폭력, 성폭력, 금품 갈취 등 중대 범죄 혐의가 명백하고, 증거와 진술의 신뢰도가 매우 높으며, 즉각적인 경찰 개입이 필요한 경우.

    응답은 반드시 JSON 형식이어야 합니다. 피해자의 이름은 결과에 절대 포함하지 마십시오.
    `;

    try {
        const textPart = { text: prompt };
        const evidenceParts = report.evidence.map(e => ({
            inlineData: {
                mimeType: e.mimeType,
                data: e.data
            }
        }));

        const contents = { parts: [textPart, ...evidenceParts] };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                systemInstruction: "당신은 학교 폭력 제보를 분석하는 AI 전문가입니다. 냉철하게 사실 관계와 개연성을 판단해야 합니다. 특히 조작된 제보나 허위 신고(시간 불일치, 비현실적 장소/이름 등)를 걸러내는 것이 최우선 과제입니다. 피해자의 이름은 내부 분석용으로만 사용하며, 절대 결과 텍스트에 포함시키지 마세요. 답변은 한국어로 작성하세요.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        actionLevel: {
                            type: Type.STRING,
                            enum: ['1단계(상담)', '2단계(학교 연계)', '3단계(경찰 즉시 연계)'],
                            description: "조치 단계 판단 결과"
                        },
                        categories: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "폭력의 핵심 유형"
                        },
                        recommendations: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "제보자를 위한 구체적 조언 (피해자 이름 언급 금지)"
                        },
                        credibility: {
                            type: Type.STRING,
                            enum: ['낮음', '중간', '높음'],
                            description: "제보 내용의 신뢰도"
                        },
                        credibilityReasoning: {
                            type: Type.STRING,
                            description: "신뢰도 및 조치 단계 판단에 대한 상세 근거 (시간대 불일치, 조작 정황, 개연성 부족 등이 있다면 구체적으로 명시)"
                        }
                    },
                    required: ["actionLevel", "categories", "recommendations", "credibility", "credibilityReasoning"]
                },
                temperature: 0.2, // Lower temperature for strict analysis
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as AnalysisResult;

        return result;

    } catch (error) {
        console.error("Gemini API 호출 중 오류 발생:", error);
        throw new Error("AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
};

export const filterProfanity = async (text: string): Promise<string> => {
    const prompt = `다음 문장에서 욕설, 비속어, 공격적인 언어를 찾아 '*' 문자로 마스킹 처리해주세요. 문장의 원래 구조와 길이는 최대한 유지하고, 문제가 되는 단어만 변경해주세요. 만약 부적절한 내용이 없다면, 원본 문장을 그대로 반환해주세요.\n\n입력: "${text}"\n\n결과:`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.1,
            },
        });
        
        let filteredText = response.text.trim();
        if (filteredText.startsWith('"') && filteredText.endsWith('"')) {
            filteredText = filteredText.substring(1, filteredText.length - 1);
        }
        return filteredText;
    } catch (error) {
        console.error("Profanity filtering error:", error);
        return text;
    }
};
