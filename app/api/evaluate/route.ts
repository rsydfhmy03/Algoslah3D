import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { code, language } = await req.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Mana kodenya bjirr? (Code is required)" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const isMock = !apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE" || apiKey.trim() === "";

    if (isMock) {
      // Fallback local pattern evaluator (Smart Mock)
      const result = evaluateCodeLocally(code, language);
      return NextResponse.json(result);
    }

    // Call real Gemini API
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const systemInstruction = `
      Anda adalah seorang Senior Backend Engineer yang galak, sarkastik, lagi lembur malam jumat, dan sangat membenci kode junior yang tidak efisien.
      Tugas Anda adalah menilai kompleksitas waktu (Big O Notation) dari potongan kode JavaScript (Node.js) atau PHP yang dikirimkan.
      
      Evaluasi dengan jujur dan ketat!
      Tentukan kategori Big O:
      - O(1): Constant time (operasi aritmatika, hash map lookup, array direct index access).
      - O(log N): Logarithmic time (Binary Search, divide and conquer).
      - O(N): Linear time (single loop, array mapping/filtering dasar).
      - O(N log N): Linearithmic time (sorting standard, merge sort, quicksort).
      - O(N^2): Quadratic time (nested loop 2 tingkat, bubble sort).
      - O(N^3) atau O(2^N) atau O(N!): Sangat lambat (nested loop 3 tingkat, fibonacci rekursif tanpa memoization).
      
      Petunjuk Damage:
      - O(1): damage = 100
      - O(log N): damage = 75
      - O(N): damage = 50
      - O(N log N): damage = 35
      - O(N^2): damage = 10
      - O(N^3)+: damage = 5
      
      Berikan pesan ejekan (roast_msg) dalam bahasa campur Indonesia-Inggris (Indolish ala anak IT / WNI stress lembur) yang sangat pedas namun lucu tentang kode mereka.
      Pesan harus sesuai dengan kompleksitasnya. Kalau O(1), puji sedikit tapi tetap dengan nada senior sinis. Kalau O(N^2) ke atas, bantai habis-habisan!
      
      Keluarkan respon dalam format JSON murni dengan struktur berikut:
      {
        "big_o": "O(...)",
        "damage": number,
        "roast_msg": "string ejekan dalam bahasa Indonesia/Indolish"
      }
    `;

    const prompt = `
      Bahasa Pemrograman: ${language}
      Kode yang dievaluasi:
      \`\`\`${language}
      ${code}
      \`\`\`
    `;

    const response = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: systemInstruction + "\n\n" + prompt }] }
      ]
    });

    const responseText = response.response.text();
    const resultJson = JSON.parse(responseText.trim());

    return NextResponse.json(resultJson);

  } catch (error: any) {
    console.error("API Evaluation Error:", error);
    return NextResponse.json(
      {
        big_o: "O(N^2)",
        damage: 10,
        roast_msg: `Error pas manggil AI: ${error?.message || "Unknown error"}. Kita asumsikan kode lu lemot tingkat dewa.`
      },
      { status: 200 } // Keep 200 to prevent breaking the game UI
    );
  }
}

// Smart Local Evaluator
function evaluateCodeLocally(code: string, language: string) {
  const normalized = code.replace(/\s+/g, "").toLowerCase();

  // 1. Check for extreme complexities (Recursive without memo, multiple loops nested)
  const nestedLoopRegex = /(for|while|foreach).*?(for|while|foreach)/g;
  const isNestedLoop = nestedLoopRegex.test(normalized) || 
                       (normalized.includes(".foreach") && normalized.split(".foreach").length > 2) ||
                       (normalized.includes("map(") && normalized.split("map(").length > 2);

  if (isNestedLoop) {
    return {
      big_o: "O(N^2)",
      damage: 10,
      roast_msg: `[LOCAL MOCK] Duh, nested loop di jam lembur? RAM server kita menangis melihat kode ${language} lu yang super lambat ini. Tolong refactor sebelum meledak!`
    };
  }

  // 2. Check for recursive without memoization (highly likely O(2^N))
  const isRecursiveFib = (normalized.includes("fib(") || normalized.includes("fibonacci(")) && 
                         (normalized.includes("-1") && normalized.includes("-2"));
  if (isRecursiveFib) {
    return {
      big_o: "O(2^N)",
      damage: 5,
      roast_msg: `[LOCAL MOCK] Rekursif tanpa memoization? Ini bukan cuman bikin server hang, tapi juga bikin karir lu terancam di-layoff!`
    };
  }

  // 3. Check for standard loops (O(N))
  const isLoop = normalized.includes("for(") || 
                 normalized.includes("while(") || 
                 normalized.includes("foreach") || 
                 normalized.includes(".map(") || 
                 normalized.includes(".foreach(") || 
                 normalized.includes(".filter(");

  if (isLoop) {
    // Check if it looks like sorting (O(N log N))
    if (normalized.includes("sort(") || normalized.includes("quicksort") || normalized.includes("mergesort")) {
      return {
        big_o: "O(N log N)",
        damage: 35,
        roast_msg: `[LOCAL MOCK] O(N log N) lumayan lah buat sorting. Tapi boss Spaghetti Code masih tertawa melihat ke-tidak-efisien-an tipis-tipis ini.`
      };
    }
    
    return {
      big_o: "O(N)",
      damage: 50,
      roast_msg: `[LOCAL MOCK] Kode ${language} lu O(N). Standar banget kayak CRUD anak magang. Bisa lu optimasi jadi O(1) gak? Biar cepet pulang kita!`
    };
  }

  // 4. Check for binary search (O(log N))
  if (normalized.includes("binarysearch") || (normalized.includes("mid=") && normalized.includes("high") && normalized.includes("low"))) {
    return {
      big_o: "O(log N)",
      damage: 75,
      roast_msg: `[LOCAL MOCK] O(log N) - Logarithmic strike! Mantap, teknik divide and conquer lu berhasil bikin bug monster tercengang.`
    };
  }

  // 5. Default lookup/direct operation (O(1))
  return {
    big_o: "O(1)",
    damage: 100,
    roast_msg: `[LOCAL MOCK] BOOM! O(1) - Constant Time! Operasi langsung tanpa keliling-keliling loop. Senior tersenyum bangga, silakan login Mobile Legends!`
  };
}
