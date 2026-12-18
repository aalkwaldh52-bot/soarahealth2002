import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/contact", (req, res) => {
    const { name, email, topic, message } = req.body as {
      name?: string;
      email?: string;
      topic?: string;
      message?: string;
    };

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanName || cleanName.length < 2) {
      res.status(400).json({ error: "يرجى كتابة الاسم بشكل صحيح." });
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: "يرجى إدخال بريد إلكتروني صحيح." });
      return;
    }
    if (!cleanMessage || cleanMessage.length < 10) {
      res.status(400).json({ error: "يرجى كتابة رسالة لا تقل عن 10 أحرف." });
      return;
    }

    const ticketId = `SR-${Date.now().toString(36).toUpperCase()}`;
    console.log("Contact inquiry received:", {
      ticketId,
      name: cleanName,
      email: cleanEmail,
      topic: topic || "general",
      length: cleanMessage.length,
    });

    res.json({
      ok: true,
      ticketId,
      receivedAt: new Date().toISOString(),
    });
  });

  app.post("/api/analyze-meal", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "خدمة التحليل الذكي غير مهيأة حالياً. يرجى التأكد من إضافة مفتاح GEMINI_API_KEY في إعدادات الأسرار.",
      });
      return;
    }

    const { description, imageBase64, mimeType, goal } = req.body as {
      description?: string;
      imageBase64?: string;
      mimeType?: string;
      goal?: string;
    };

    const trimmedDesc = typeof description === "string" ? description.trim() : "";
    const hasImage = typeof imageBase64 === "string" && imageBase64.length > 0;

    if (!trimmedDesc && !hasImage) {
      res.status(400).json({
        error: "يرجى كتابة وصف الوجبة أو إرفاق صورة للتحليل.",
      });
      return;
    }

    const goalContext =
      goal === "lose"
        ? "خسارة الوزن وتقليل السعرات"
        : goal === "gain"
        ? "بناء العضلات وزيادة الكتلة"
        : "الحفاظ على الوزن والتوازن الغذائي";

    const promptText = `حلل الوجبة التالية بدقة علمية باللغة العربية، وقدّر السعرات الحرارية والماكروز لحصة واقعية قياسية. هدف المستخدم الحالي هو: ${goalContext}.${
      trimmedDesc ? `\nوصف الوجبة: ${trimmedDesc}` : "\nاعتمد على الصورة المرفقة لتقدير المكونات والكمية."
    }`;

    const inputPayload = hasImage
      ? [
          {
            type: "image" as const,
            mime_type: mimeType || "image/jpeg",
            data: imageBase64!,
          },
          {
            type: "text" as const,
            text: promptText,
          },
        ]
      : promptText;

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: inputPayload,
        system_instruction:
          "أنت أخصائي تغذية سريرية خبير بالمأكولات العربية والعالمية. قدّم تقديراً دقيقاً وواقعياً للسعرات والبروتين والكربوهيدرات والدهون والألياف بالغرام، مع نصيحة غذائية مختصرة ومفيدة بالعربية تتناسب مع هدف المستخدم.",
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              mealName: {
                type: "string",
                description: "اسم الوجبة باللغة العربية بشكل واضح ومختصر",
              },
              servingSize: {
                type: "string",
                description: "تقدير حجم الحصة مثل (طبق متوسط 350 غ)",
              },
              calories: {
                type: "number",
                description: "إجمالي السعرات الحرارية المقدرة (kcal)",
              },
              protein: {
                type: "number",
                description: "البروتين بالغرام",
              },
              carbs: {
                type: "number",
                description: "الكربوهيدرات بالغرام",
              },
              fat: {
                type: "number",
                description: "الدهون بالغرام",
              },
              fiber: {
                type: "number",
                description: "الألياف الغذائية بالغرام",
              },
              nutritionTip: {
                type: "string",
                description: "نصيحة غذائية عملية من جملة واحدة متوافقة مع هدف المستخدم",
              },
            },
            required: [
              "mealName",
              "servingSize",
              "calories",
              "protein",
              "carbs",
              "fat",
              "fiber",
              "nutritionTip",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "لم يتم استلام استجابة صالحة من نموذج التحليل." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        mealName: String(parsed.mealName || "وجبة محللة"),
        servingSize: String(parsed.servingSize || "حصة قياسية"),
        calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
        protein: Math.max(0, Math.round(Number(parsed.protein) || 0)),
        carbs: Math.max(0, Math.round(Number(parsed.carbs) || 0)),
        fat: Math.max(0, Math.round(Number(parsed.fat) || 0)),
        fiber: Math.max(0, Math.round(Number(parsed.fiber) || 0)),
        nutritionTip: String(parsed.nutritionTip || "تأكد من موازنة باقي وجبات يومك حسب احتياجك."),
      });
    } catch (error) {
      console.error("Gemini meal analysis error:", error);
      const message = error instanceof Error ? error.message : "حدث خطأ غير متوقع أثناء تحليل الوجبة.";
      res.status(500).json({
        error: `تعذر إتمام التحليل عبر الخادم: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
