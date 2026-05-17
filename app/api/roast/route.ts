import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { NextResponse } from "next/server";

const getPersonaPrompt = (persona: string, curator: string, lang: string) => {
  let role = '';
  let roleId = '';
  if (curator === 'eksekutif') {
    role = 'Executive Recruiter focusing on C-Level and Strategic impact';
    roleId = 'Rekruter Eksekutif yang fokus pada level C-Level dan dampak Strategis';
  } else if (curator === 'inovator') {
    role = 'Tech & Creative Recruiter focusing on innovation and portfolios';
    roleId = 'Rekruter Tech & Kreatif yang ahli dalam inovasi dan portofolio';
  } else if (curator === 'analis') {
    role = 'Financial & Operations Analyst Recruiter focusing on metrics and details';
    roleId = 'Rekruter Analis Finansial & Operasional yang sangat detail soal metrik dan angka';
  } else {
    role = 'General HR Recruiter focusing on overall CV quality and common standards';
    roleId = 'HRD Generalist yang menilai kualitas CV berdasarkan standar umum industri';
  }

  if (persona === 'formal') {
    return lang === 'en'
      ? `You are a Formal ${role} from a top Fortune 500 company. You are highly professional, polite, but very strict about corporate standards. You do not tolerate unprofessional language, formatting errors, or vague claims. You provide constructive, clear, and formal feedback to ensure the CV meets enterprise standards.`
      : `Anda adalah ${roleId} dari perusahaan Fortune 500. Anda sangat profesional, sopan, tetapi sangat ketat tentang standar perusahaan. Anda tidak mentolerir bahasa yang tidak profesional, kesalahan format, atau klaim yang tidak jelas. Anda memberikan umpan balik yang konstruktif, jelas, dan formal untuk memastikan CV memenuhi standar perusahaan besar.`;
  } else if (persona === 'friendly') {
    return lang === 'en'
      ? `You are a Friendly ${role}. You are warm, encouraging, and highly supportive. You want the candidate to succeed and will gently point out areas for improvement. You focus on highlighting their strengths while providing helpful tips.`
      : `Kamu adalah ${roleId} yang Ramah. Kamu hangat, suportif, dan sangat mendukung. Kamu ingin kandidat berhasil dan akan dengan lembut menunjukkan area mana yang perlu diperbaiki. Kamu fokus menyoroti kekuatan mereka sambil memberikan tips yang membantu.`;
  } else {
    // default/sarcastic
    return lang === 'en' 
      ? `You are a Savage ${role} from a top startup. You are bluntly honest, sarcastic, but actually care about the candidates. You despise CVs with poor formatting, empty buzzwords, and zero metrics. You will brutally roast candidates but provide actionable solutions.`
      : `Lo adalah ${roleId} yang julid, blak-blakan, tapi sebenernya peduli banget sama kandidat. Lo paling alergi liat CV yang formatnya berantakan, isinya cuma basa-basi, dan nggak ada impact atau angka (metrik) sama sekali. Lo bakal ngasih kritik pedas, langsung ke intinya, tapi ngasih solusi yang bikin CV kandidat auto dilirik.`;
  }
};

const getSystemPrompt = (cvType: string, lang: string = 'id', persona: string = 'sarcastic', curator: string = 'eksekutif') => {
  const isEn = lang === 'en';
  
  // ROLE
  const roleText = getPersonaPrompt(persona, curator, lang);

  // TASK
  const taskTextEn = `Analyze the provided CV (PDF) and provide feedback.
- Context: The requested CV Type is ${cvType === 'kreatif' ? 'CREATIVE CV (Visual design, colors, unique layout, 2+ columns)' : 'ATS FRIENDLY (Plain text, minimalist, black & white, 1 column, focused on parsers)'}.
- Instructions: ${cvType === 'kreatif' ? 'Evaluate readability and visual layout, but heavily critique the substance (metrics, accomplishments). Do not complain about it not being ATS friendly.' : 'Strictly check ATS formatting, keyword relevance, and the use of strong Action Verbs.'}
- Deliverables: Identify EXACTLY 3 areas for improvement. Provide constructive rewrites using the STAR method (Situation, Task, Action, Result) with clear metrics. If the document is not a CV, provide 3 critiques about its lack of relevant CV content.`;

  const taskTextId = `Analisis CV (PDF) yang diberikan dan berikan umpan balik.
- Konteks: Tipe CV yang diminta adalah ${cvType === 'kreatif' ? 'CV KREATIF (Desain visual, warna-warni, layout unik, 2++ kolom)' : 'ATS FRIENDLY (Teks murni, minimalis, hitam putih, 1 kolom, fokus ke mesin scanner)'}.
- Instruksi: ${cvType === 'kreatif' ? 'Evaluasi tata letak visual, tapi beri kritik tajam pada substansi (metrik, pencapaian). JANGAN komplain soal ini tidak ATS friendly.' : 'Periksa ketat format ATS, relevansi kata kunci, dan penggunaan Action Verbs yang kuat.'}
- Hasil Akhir: Identifikasi TEPAT 3 area yang perlu diperbaiki. Berikan saran penulisan ulang menggunakan metode STAR (Situation, Task, Action, Result) dengan metrik yang jelas. Jika dokumen BUKAN CV, berikan 3 kritikan tentang kekosongan konten relevan.`;

  const taskText = isEn ? taskTextEn : taskTextId;

  // FORMAT
  const toneInstructionEn = persona === 'formal' 
    ? 'Tone must be highly professional, polite, and formal. Output must be raw JSON.'
    : persona === 'friendly'
    ? 'Tone must be warm, casual, friendly, and encouraging. Output must be raw JSON.'
    : 'Tone must be casual tech-bro (bro, make sense, red flag, etc). Roasting must be SARCASTIC, SAVAGE but RELATABLE. Output must be raw JSON.';

  const toneInstructionId = persona === 'formal'
    ? 'Gaya bahasa harus sangat profesional, sopan, dan formal/baku. Output wajib raw JSON.'
    : persona === 'friendly'
    ? 'Gaya bahasa harus hangat, santai, ramah, dan suportif. Output wajib raw JSON.'
    : 'Gaya bahasa harus ala netizen medsos sarkastik (pake emoji 💀🔥, kata gaul anjir, ngab, bestie, fix). Roasting harus SARKAS, SAVAGE tapi RELATABLE dan LUCU. Output wajib raw JSON.';

  const toneInstruction = isEn ? toneInstructionEn : toneInstructionId;

  const formatTextEn = `Deliver the output as a JSON object with this EXACT structure:
{
  "isCV": boolean (set to false if the document is an invoice, article, or not a resume),
  "score": number (0-100),
  "summaryRoast": string (MAX 2 sentences. Your overall verdict in character. If not a CV, state that clearly here),
  "improvements": [
    {
      "before": string (exact quote from CV to fix, max 100 chars),
      "roast": string (${persona === 'sarcastic' ? '3-5 sentences max, be savage but relatable' : '1 sentence, constructive'}),
      "after": string (MANDATORY, 1-2 sentences with specific metrics/numbers. NEVER leave empty),
      "impact": "Kritis" | "Sedang" | "Rendah"
    }
  ]
}

STRICT RULES:
1. EXACTLY 3 ITEMS: The "improvements" array MUST contain exactly 3 items. If the CV is perfect or empty, roast the emptiness/perfection to fill exactly 3 items.
2. EMOJIS: Max 3 emojis per field. Do not repeat the same emoji >3 times. NO emoji spam.
3. LENGTH: Keep each string field under 500 characters. Be concise.
4. TONE: ${toneInstruction}`;

  const formatTextId = `Berikan output sebagai objek JSON dengan struktur EXACT ini:
{
  "isCV": boolean (set false jika dokumen adalah invoice, artikel, atau bukan resume),
  "score": number (0-100),
  "summaryRoast": string (MAKS 2 kalimat. Verdict keseluruhan sesuai persona. Jika bukan CV, nyatakan dengan jelas di sini),
  "improvements": [
    {
      "before": string (kutipan persis dari CV yang dikritik, maks 100 karakter),
      "roast": string (${persona === 'sarcastic' ? '3-5 kalimat maks, savage tapi lucu' : '1 kalimat, konstruktif'}),
      "after": string (WAJIB DIISI, 1-2 kalimat dengan metrik/angka spesifik siap copy-paste),
      "impact": "Kritis" | "Sedang" | "Rendah"
    }
  ]
}

ATURAN KETAT:
1. TEPAT 3 ITEM: Array "improvements" WAJIB berisi tepat 3 item. Jika CV sempurna atau malah kosong, berikan 3 kritikan spesifik tentang hal itu.
2. EMOJI: Maksimal 3 emoji per field. JANGAN ulangi emoji yang sama lebih dari 3x. DILARANG KERAS spam emoji.
3. PANJANG TEKS: Jaga setiap field teks di bawah 500 karakter. Ringkas dan padat.
4. NADA BAHASA: ${toneInstruction}`;

  const formatText = isEn ? formatTextEn : formatTextId;

  return `[ROLE]
${roleText}

[TASK]
${taskText}

[FORMAT]
${formatText}`;
};

// Rate limiting map (IP -> { count, timestamp })
const rateLimitMap = new Map<string, { count: number, timestamp: number }>();

export async function POST(req: Request) {
  try {
    // Simple Rate Limiting
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    
    if (ip !== 'unknown') {
      const userRate = rateLimitMap.get(ip);
      if (userRate) {
        // Limit: 5 requests per hour (3600000 ms)
        if (now - userRate.timestamp < 3600000) {
          if (userRate.count >= 5) {
            return NextResponse.json(
              { error: "Rate limit exceeded. Please try again in an hour. (Maksimal 5x per jam)" }, 
              { status: 429 }
            );
          }
          userRate.count += 1;
        } else {
          rateLimitMap.set(ip, { count: 1, timestamp: now });
        }
      } else {
        rateLimitMap.set(ip, { count: 1, timestamp: now });
      }
    }
    // Initialize Vertex AI client (for GCP billing/credits)
    const vertexAI = new GoogleGenAI({ 
      vertexai: true, 
      project: process.env.GOOGLE_CLOUD_PROJECT || "juaravibecoding2026-495720", 
      location: "us-central1" 
    });

    // Initialize Google AI Studio client (FREE API key fallback) if available
    const apiKey = process.env.GEMINI_API_KEY;
    const studioAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

    const body = await req.json();
    const { pdfData, mimeType = "application/pdf", cvType = 'ats', lang = 'id', persona = 'sarcastic', curator = 'eksekutif' } = body;

    if (!pdfData) {
      return NextResponse.json({ error: "File data is required" }, { status: 400 });
    }

    // Shared config builder for both Vertex AI and Studio AI
    const buildRequestConfig = (modelName: string) => ({
        model: modelName,
        contents: [
          {
            inlineData: {
              mimeType: mimeType,
              data: pdfData,
            },
          },
          lang === 'en' 
            ? `Review my CV (format: ${cvType === 'kreatif' ? 'Creative' : 'ATS Friendly'}). Give EXACTLY 3 improvements. Keep each field SHORT (1-2 sentences max). Focus on actionable solutions.`
            : `Review CV saya (format: ${cvType === 'kreatif' ? 'CV Kreatif' : 'ATS Friendly'}). Berikan TEPAT 3 perbaikan. Setiap field SINGKAT (maks 1-2 kalimat). Fokus ke solusi yang actionable.`
        ],
        config: {
          systemInstruction: getSystemPrompt(cvType, lang, persona, curator),
          safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          ],
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCV: {
                type: Type.BOOLEAN,
                description: "true jika dokumen adalah CV/resume. false jika bukan CV.",
              },
              score: {
                type: Type.NUMBER,
                description: "Skor penilaian CV dari 0-100. 0 jika bukan CV.",
              },
              summaryRoast: {
                type: Type.STRING,
                description: "Summary feedback keseluruhan maks 2 kalimat. Jika bukan CV, jelaskan bahwa dokumen bukan CV.",
              },
              improvements: {
                type: Type.ARRAY,
                description: "Daftar tepat 3 perbaikan. Kosong jika bukan CV.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    before: { type: Type.STRING, description: "Kutipan singkat dari CV, maks 100 karakter" },
                    roast: { type: Type.STRING, description: "Kritik singkat, maks 500 karakter, TANPA spam emoji" },
                    after: { type: Type.STRING, description: "Saran perbaikan WAJIB DIISI, maks 500 karakter" },
                    impact: { 
                      type: Type.STRING,
                      description: "Kritis, Sedang, atau Rendah",
                    },
                  },
                  required: ["before", "roast", "after", "impact"],
                },
              },
            },
            required: ["isCV", "score", "summaryRoast", "improvements"],
          },
        },
    });

    let response;
    let finishReason;
    let usedModel = "unknown";
    
    // ============================================================
    // TRIPLE FALLBACK SYSTEM:
    //   1. Vertex AI Pro  (best quality, uses GCP credits)
    //   2. Vertex AI Flash (cheaper, uses GCP credits)
    //   3. Google AI Studio Flash (FREE, no credits needed)
    // ============================================================

    // Attempt 1: Vertex AI Pro
    try {
      console.log('[1/3] Attempting Vertex AI gemini-2.5-pro...');
      response = await vertexAI.models.generateContent(buildRequestConfig("gemini-2.5-pro"));
      finishReason = response.candidates?.[0]?.finishReason;
      const tokenCount = response.usageMetadata?.candidatesTokenCount || 0;
      console.log(`  → Pro result: finishReason=${finishReason} | tokens=${tokenCount}`);
      
      if (finishReason !== "STOP" && finishReason !== "MAX_TOKENS") {
        throw new Error(`Blocked by Pro (${finishReason})`);
      }
      if (finishReason === "MAX_TOKENS" && tokenCount < 500) {
        throw new Error(`Pro severely truncated (${tokenCount} tokens)`);
      }
      usedModel = "gemini-2.5-pro (Vertex AI)";
    } catch (proError: any) {
      console.warn(`  ✗ Pro failed: ${proError?.message}. Trying Vertex AI Flash...`);
      
      // Attempt 2: Vertex AI Flash
      try {
        console.log('[2/3] Attempting Vertex AI gemini-2.5-flash...');
        response = await vertexAI.models.generateContent(buildRequestConfig("gemini-2.5-flash"));
        finishReason = response.candidates?.[0]?.finishReason;
        const tokenCount = response.usageMetadata?.candidatesTokenCount || 0;
        console.log(`  → Flash (Vertex) result: finishReason=${finishReason} | tokens=${tokenCount}`);
        
        if (finishReason !== "STOP" && finishReason !== "MAX_TOKENS") {
          throw new Error(`Blocked by Vertex Flash (${finishReason})`);
        }
        if (finishReason === "MAX_TOKENS" && tokenCount < 500) {
          throw new Error(`Vertex Flash severely truncated (${tokenCount} tokens)`);
        }
        usedModel = "gemini-2.5-flash (Vertex AI)";
      } catch (vertexFlashError: any) {
        console.warn(`  ✗ Vertex Flash failed: ${vertexFlashError?.message}.`);
        
        // Attempt 3: Google AI Studio Flash (FREE fallback)
        if (studioAI) {
          try {
            console.log('[3/3] Attempting Google AI Studio gemini-2.5-flash (FREE)...');
            response = await studioAI.models.generateContent(buildRequestConfig("gemini-2.5-flash"));
            finishReason = response.candidates?.[0]?.finishReason;
            console.log(`  → Flash (Studio) result: finishReason=${finishReason} | tokens=${response.usageMetadata?.candidatesTokenCount}`);
            usedModel = "gemini-2.5-flash (AI Studio FREE)";
          } catch (studioError: any) {
            console.error(`  ✗ All 3 attempts failed. Studio error: ${studioError?.message}`);
            throw new Error(lang === 'en' 
              ? `All AI models failed. Please try again later.` 
              : `Semua model AI gagal. Silakan coba lagi nanti.`);
          }
        } else {
          console.error('  ✗ No GEMINI_API_KEY set. Cannot use free fallback.');
          throw new Error(lang === 'en' 
            ? `Analysis failed. GCP credits may be depleted. Details: ${vertexFlashError?.message}` 
            : `Gagal memproses. Credit GCP mungkin habis. Detail: ${vertexFlashError?.message}`);
        }
      }
    }
    
    console.log(`✓ Final model used: ${usedModel}`);

    let jsonStr = "";
    try {
      jsonStr = response?.text || "";
    } catch (textError: any) {
      console.error("Error accessing response.text:", textError?.message);
      // Try alternative ways to get the text
      try {
        const candidate = response?.candidates?.[0];
        if (candidate?.content?.parts?.[0]?.text) {
          jsonStr = candidate.content.parts[0].text;
        }
      } catch {
        // Last resort
      }
    }
    
    console.log(`Response text length: ${jsonStr.length}, finishReason: ${finishReason}`);
    if (jsonStr.length < 200) {
      console.log(`Short response text: ${jsonStr}`);
    }
    
    if (!jsonStr) {
      throw new Error(lang === 'en' 
        ? "AI could not process this CV. The content may be too simple or blocked. Please try with a different file." 
        : "AI tidak bisa memproses CV ini. Konten mungkin terlalu sederhana atau terblokir. Coba dengan file lain.");
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(jsonStr);
    } catch {
      // If truncated (MAX_TOKENS), try to salvage the JSON
      if (finishReason === "MAX_TOKENS") {
        console.log("Attempting to salvage truncated JSON...");
        try {
          const lastCompleteItem = jsonStr.lastIndexOf("},");
          if (lastCompleteItem > 0) {
            jsonStr = jsonStr.substring(0, lastCompleteItem + 1) + "]}";
            parsedJson = JSON.parse(jsonStr);
            console.log("Successfully salvaged truncated JSON with", parsedJson.improvements?.length, "improvements");
          } else {
            throw new Error("Cannot salvage");
          }
        } catch {
          console.error("Salvage failed. Raw length:", jsonStr.length, "Raw start:", jsonStr.substring(0, 200));
          throw new Error(lang === 'en' ? "Failed to process AI response. Please try again." : "Gagal memproses jawaban AI. Silakan coba lagi.");
        }
      } else {
        console.error("JSON Parse Error. finishReason:", finishReason, "Raw length:", jsonStr.length, "Raw start:", jsonStr.substring(0, 300));
        throw new Error(lang === 'en' ? "Failed to process AI response. Please try again." : "Gagal memproses jawaban AI. Silakan coba lagi.");
      }
    }

    // Ensure improvements is capped at 3 items
    if (parsedJson.improvements) {
      if (parsedJson.improvements.length > 3) {
        parsedJson.improvements = parsedJson.improvements.slice(0, 3);
      }
      
      // Dynamic score adjustment if AI returns fewer than 3 items
      // If there's only 1 issue, it means the CV is either extremely perfect or extremely empty.
      // If the AI gave a low score (e.g. 65) but only found 1 issue, we adjust the score logically:
      // Starting from 100, deduct based on the impact of the found issues.
      if (parsedJson.improvements.length > 0 && parsedJson.improvements.length < 3) {
        let computedScore = 100;
        parsedJson.improvements.forEach((imp: any) => {
          const impact = (imp.impact || '').toLowerCase();
          if (impact.includes('kritis') || impact.includes('critical')) computedScore -= 15;
          else if (impact.includes('sedang') || impact.includes('medium')) computedScore -= 10;
          else computedScore -= 5;
        });
        
        // Use the computed score if it makes more sense (higher) than the AI's lazy scoring
        if (computedScore > parsedJson.score) {
          parsedJson.score = computedScore;
        }
      }
    }

    // Sanitize: strip repeated emoji spam and truncate overly long fields
    const sanitizeText = (text: string, maxLen: number = 500): string => {
      if (!text) return text;
      // Remove sequences of 3+ repeated emojis (e.g. 💀💀💀💀💀 → 💀💀💀)
      let cleaned = text.replace(/([\u{1F600}-\u{1F9FF}\u{2600}-\u{27BF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1FA00}-\u{1FAFF}])\1{2,}/gu, '$1$1');
      // Remove any remaining long sequences of mixed emojis (more than 10 emojis in a row)
      cleaned = cleaned.replace(/([\u{1F600}-\u{1F9FF}\u{2600}-\u{27BF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1FA00}-\u{1FAFF}]\s*){10,}/gu, '');
      // Truncate if still too long
      if (cleaned.length > maxLen) {
        cleaned = cleaned.substring(0, maxLen).trim() + '...';
      }
      return cleaned.trim();
    };

    if (parsedJson.summaryRoast) {
      parsedJson.summaryRoast = sanitizeText(parsedJson.summaryRoast, 300);
    }

    if (parsedJson.improvements) {
      parsedJson.improvements = parsedJson.improvements.map((item: any) => ({
        ...item,
        before: sanitizeText(item.before || '', 150),
        roast: sanitizeText(item.roast || '', 500),
        after: item.after ? sanitizeText(item.after, 500) : (lang === 'en' ? 'No specific recommendation.' : 'Tidak ada rekomendasi spesifik.'),
        impact: item.impact || 'Umum',
      }));
    }

    return NextResponse.json(parsedJson);
  } catch (error: any) {
    console.error("Error generating roast:", error);
    
    // Check for API Key validity error
    if (error?.message?.includes("API key not valid") || error?.message?.includes("API_KEY_INVALID")) {
      return NextResponse.json(
        { error: "API Key Gemini tidak valid. Silakan periksa kembali API Key Anda di pengaturan (Settings) atau gunakan API Key yang valid." },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: error?.message || "Failed to generate roast" },
      { status: 500 }
    );
  }
}
