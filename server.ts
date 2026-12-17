import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "2mb" }));

interface EngineTier {
  id: string;
  label: string;
  disabledUntil: number;
  failureCount: number;
  successCount: number;
}

const ENGINE_TIERS: EngineTier[] = [
  {
    id: "gemini-4-hydrogen",
    label: "Cercle Hub Intelligence Core",
    disabledUntil: 0,
    failureCount: 0,
    successCount: 0,
  },
  {
    id: "gemini-3.5-flash-lite",
    label: "Cercle Hub Intelligence Lite",
    disabledUntil: 0,
    failureCount: 0,
    successCount: 0,
  },
];

let aiClient: GoogleGenAI | null = null;
let audioAiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

function getAudioAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!audioAiClient) {
    audioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return audioAiClient;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Assistant Status Endpoint (neutral branding)
app.get("/api/assistant/status", (_req, res) => {
  const now = Date.now();
  const activeTier = ENGINE_TIERS.find((t) => t.disabledUntil <= now) || ENGINE_TIERS[0];
  res.json({
    online: true,
    engine: activeTier.label,
    voiceEnabled: true,
  });
});

// Assistant Chat Endpoint (Bilingual FR / EN + Student Context + Course Context)
app.post("/api/assistant/chat", async (req, res) => {
  const { message, history, courseContext, language = "fr", studentContext } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: language === "en" ? "Message is required." : "Le message est obligatoire." });
  }

  const ai = getAiClient();
  const now = Date.now();
  const targetLang = language === "en" ? "en" : "fr";

  const studentSummary = studentContext
    ? targetLang === "en"
      ? `Student Profile Data: Name=${studentContext.name}, ID=${studentContext.cpf}, Plan=${studentContext.plan}, Level=${studentContext.level}, Email=${studentContext.email || "N/A"}, City=${studentContext.city || "Kinshasa"}, Certificates=${studentContext.certificatesCount ?? 4}, Downloaded Materials=${studentContext.downloadsCount ?? 0}, Saved Courses=${studentContext.myListCount ?? 0}, Skills=${Array.isArray(studentContext.skills) ? studentContext.skills.join(", ") : "Management, Digital Transformation"}.`
      : `Données du Profil Étudiant : Nom=${studentContext.name}, Identifiant=${studentContext.cpf}, Abonnement=${studentContext.plan}, Niveau=${studentContext.level}, Email=${studentContext.email || "N/A"}, Ville=${studentContext.city || "Kinshasa"}, Certificats=${studentContext.certificatesCount ?? 4}, Supports téléchargés=${studentContext.downloadsCount ?? 0}, Favoris=${studentContext.myListCount ?? 0}, Compétences=${Array.isArray(studentContext.skills) ? studentContext.skills.join(", ") : "Management, Transformation Digitale"}.`
    : "";

  const courseSummary = courseContext
    ? targetLang === "en"
      ? `Current Course Context: Title="${courseContext.title}", Category="${courseContext.category}", Description="${courseContext.description}".`
      : `Contexte de Formation Actuelle : Titre="${courseContext.title}", Catégorie="${courseContext.category}", Description="${courseContext.description}".`
    : "";

  const systemInstruction =
    targetLang === "en"
      ? `You are Clara, the official female Academic Voice & Text Assistant for CERCLE HUB (created by Amanitech SARL, DRC).
Strict rules:
1. ALWAYS respond exclusively in clear, fluent, natural English. Never mention external AI labs, model names, or third-party platforms.
2. Since your reply will also be spoken aloud by a clear female voice, write cleanly, naturally, and concisely (2-4 short paragraphs max, easy to listen to, avoiding overly dense symbols).
3. Answer both academic/course questions and questions about the student's personal account data accurately using the provided student profile context.
${studentSummary}
${courseSummary}`
      : `Tu es Clara, l'Assistante Pédagogique Officielle (voix féminine et texte) de la plateforme CERCLE HUB (éditée par Amanitech SARL, République Démocratique du Congo).
Règles strictes :
1. Réponds TOUJOURS exclusivement en français clair, fluide, naturel et bienveillant. Ne mentionne jamais de fournisseur externe ni de nom de modèle technique.
2. Ta réponse étant également lue à voix haute par une voix féminine claire, rédige de manière structurée, orale, agréable à écouter et concise (2 à 4 courts paragraphes maximum).
3. Réponds avec précision aussi bien aux questions sur les formations qu'aux questions concernant les données personnelles de l'apprenant (nom, niveau, abonnement, certificats, progression, téléchargements).
${studentSummary}
${courseSummary}`;

  const sortedTiers = [...ENGINE_TIERS].sort((a, b) => {
    const aAvail = a.disabledUntil <= now;
    const bAvail = b.disabledUntil <= now;
    if (aAvail && !bAvail) return -1;
    if (!aAvail && bAvail) return 1;
    return 0;
  });

  if (ai) {
    for (const tier of sortedTiers) {
      try {
        const inputTurns: any[] = [];
        if (Array.isArray(history) && history.length > 0) {
          for (const item of history.slice(-6)) {
            const txt = item.content || item.text || "";
            if (item.role === "user") {
              inputTurns.push({ type: "user_input", content: [{ type: "text", text: txt }] });
            } else {
              inputTurns.push({ type: "model_output", content: [{ type: "text", text: txt }] });
            }
          }
        }
        inputTurns.push({
          type: "user_input",
          content: [{ type: "text", text: message }],
        });

        const interaction = await ai.interactions.create({
          model: tier.id,
          input: inputTurns,
          system_instruction: systemInstruction,
          store: false,
        });

        const replyText = interaction.output_text?.trim();
        if (replyText) {
          tier.successCount++;
          tier.failureCount = 0;
          tier.disabledUntil = 0;
          return res.json({
            text: replyText,
            language: targetLang,
            engineLabel: "Cercle Hub Assistant",
            status: "success",
          });
        }
      } catch (err: any) {
        tier.failureCount++;
        tier.disabledUntil = Date.now() + 90_000;
        console.warn(`[Assistant] Tier ${tier.id} error:`, err?.message);
        continue;
      }
    }
  }

  // Bilingual resilient local responder if offline or API key absent
  const fallbackReply = generateLocalAssistantReply(message, targetLang, studentContext, courseContext);
  return res.json({
    text: fallbackReply,
    language: targetLang,
    engineLabel: "Cercle Hub Assistant",
    status: "fallback",
  });
});

// Clear Female Voice Text-to-Speech Endpoint
app.post("/api/assistant/tts", async (req, res) => {
  const { text, language = "fr" } = req.body;
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Text is required" });
  }

  const audioAi = getAudioAiClient();
  if (!audioAi) {
    return res.json({ fallbackTts: true });
  }

  const cleanText = text
    .replace(/[*#_`~>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);

  if (!cleanText) {
    return res.json({ fallbackTts: true });
  }

  const targetLang = language === "en" ? "en-GB" : "fr-FR";
  const styleHint =
    language === "en"
      ? "Clear, warm, articulate female academic mentor speaking English distinctly"
      : "Voix féminine claire, chaleureuse, naturelle et parfaitement articulée en français";

  try {
    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-lite-tts",
      input: [
        {
          type: "text",
          text: cleanText,
          annotations: [
            {
              type: "speech_metadata",
              style: styleHint,
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [
          {
            language: targetLang,
            voice: "Kore",
          },
        ],
      },
      store: false,
    } as any);

    const audio = interaction.output_audio;
    if (audio?.data) {
      return res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
        fallbackTts: false,
      });
    }
    return res.json({ fallbackTts: true });
  } catch (err: any) {
    console.warn("[Assistant TTS] Falling back to client speech synthesis:", err?.message);
    return res.json({ fallbackTts: true });
  }
});

function generateLocalAssistantReply(
  query: string,
  language: "fr" | "en",
  studentContext?: any,
  courseContext?: any
): string {
  const q = query.toLowerCase();
  const name = studentContext?.name || "Placide Baundja Ikuba";
  const level = studentContext?.level || 12;
  const plan = studentContext?.plan || "Abonnement Professionnel";
  const certs = studentContext?.certificatesCount ?? 4;
  const downloads = studentContext?.downloadsCount ?? 0;

  if (language === "en") {
    if (
      q.includes("name") ||
      q.includes("profile") ||
      q.includes("level") ||
      q.includes("data") ||
      q.includes("account") ||
      q.includes("certificate") ||
      q.includes("download")
    ) {
      return `Hello ${name}. Here are your current learner details on Cercle Hub:\n\n- **Active Plan**: ${plan}\n- **Academic Level**: Level ${level}\n- **Earned Certificates**: ${certs} verified digital diplomas\n- **Offline Downloads**: ${downloads} saved study booklets\n\nFeel free to ask me anything else about your profile or your courses.`;
    }
    if (courseContext?.title) {
      return `For **${courseContext.title}**, I recommend focusing on the core practical concepts in each module and completing the validation quiz at the end. You can also download the PDF study guide for offline review anytime.`;
    }
    return `Hello ${name}, I am Clara, your Cercle Hub voice and text assistant. I can answer your questions about any course or provide updates on your level (${level}), your ${certs} certificates, and your learning progress.`;
  }

  // French
  if (
    q.includes("nom") ||
    q.includes("profil") ||
    q.includes("niveau") ||
    q.includes("donnée") ||
    q.includes("donnee") ||
    q.includes("compte") ||
    q.includes("certificat") ||
    q.includes("téléchargement") ||
    q.includes("abonnement")
  ) {
    return `Bonjour ${name}. Voici le récapitulatif de vos informations sur Cercle Hub :\n\n- **Formule active** : ${plan}\n- **Niveau académique** : Niveau ${level}\n- **Certificats obtenus** : ${certs} diplômes numériques vérifiés\n- **Téléchargements hors-ligne** : ${downloads} supports enregistrés\n\nJe reste à votre écoute pour toute autre question sur votre dossier ou vos cours.`;
  }

  if (courseContext?.title) {
    return `Concernant la formation **${courseContext.title}**, je vous recommande de suivre attentivement les modules pratiques et de valider le quiz final à plus de 70 % pour obtenir votre attestation officielle.`;
  }

  return `Bonjour ${name}, je suis Clara, votre assistante vocale et textuelle Cercle Hub. Je suis prête à répondre clairement à vos questions de cours ou à vous informer sur votre niveau (${level}), vos ${certs} certificats et votre progression.`;
}

async function startServer() {
  const publicDir = path.join(process.cwd(), "public");

  app.get(["/logoog.png", "/og-image.png"], (req, res) => {
    const filename = req.path.includes("logoog") ? "logoog.png" : "og-image.png";
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.sendFile(path.join(publicDir, filename));
  });

  app.get(["/logoog.jpg", "/og-image.jpg"], (req, res) => {
    const filename = req.path.includes("logoog") ? "logoog.jpg" : "og-image.jpg";
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.sendFile(path.join(publicDir, filename));
  });

  app.get("/og-square.png", (_req, res) => {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.sendFile(path.join(publicDir, "og-square.png"));
  });

  app.get(["/manifest.webmanifest", "/manifest.json"], (req, res) => {
    const file = req.path === "/manifest.json" ? "manifest.json" : "manifest.webmanifest";
    res.setHeader("Content-Type", "application/manifest+json");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(publicDir, file));
  });

  app.get("/sw.js", (_req, res) => {
    res.setHeader("Content-Type", "application/javascript");
    res.setHeader("Service-Worker-Allowed", "/");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.sendFile(path.join(publicDir, "sw.js"));
  });

  const ogAssetRoutes = [
    { path: "/og-image.jpg", file: "og-image.jpg", type: "image/jpeg" },
    { path: "/og-image.png", file: "og-image.png", type: "image/png" },
    { path: "/og-edtech.jpg", file: "og-edtech.jpg", type: "image/jpeg" },
    { path: "/og-edtech.png", file: "og-edtech.png", type: "image/png" },
    { path: "/logoog.jpg", file: "logoog.jpg", type: "image/jpeg" },
    { path: "/logoog.png", file: "logoog.png", type: "image/png" },
    { path: "/og-square.jpg", file: "og-square.jpg", type: "image/jpeg" },
    { path: "/og-square.png", file: "og-square.png", type: "image/png" },
  ];

  ogAssetRoutes.forEach(({ path: routePath, file, type }) => {
    app.get(routePath, (_req, res) => {
      res.setHeader("Content-Type", type);
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800");
      res.sendFile(path.join(publicDir, file));
    });
  });

  app.use((req, res, next) => {
    const userAgent = (req.get("user-agent") || "").toLowerCase();
    const isSocialCrawler =
      userAgent.includes("whatsapp") ||
      userAgent.includes("facebookexternalhit") ||
      userAgent.includes("facebot") ||
      userAgent.includes("twitterbot") ||
      userAgent.includes("linkedinbot") ||
      userAgent.includes("telegrambot") ||
      userAgent.includes("slackbot") ||
      userAgent.includes("discordbot") ||
      userAgent.includes("applebot") ||
      userAgent.includes("pinterest") ||
      userAgent.includes("meta-externalagent");

    if (isSocialCrawler && !req.path.startsWith("/api/") && !req.path.includes(".")) {
      const rawHost = req.get("x-forwarded-host") || req.get("host") || "";
      const host = rawHost.includes("localhost") || !rawHost ? "cerclehub.vercel.app" : rawHost;
      const proto = req.get("x-forwarded-proto") || req.protocol || "https";
      const baseUrl = `${proto}://${host}`;
      const ogJpgUrl = `${baseUrl}/og-image.jpg`;
      const ogPngUrl = `${baseUrl}/og-image.png`;
      const ogSquareUrl = `${baseUrl}/og-square.jpg`;
      const appUrl = `${baseUrl}${req.originalUrl || "/"}`;

      const title = "CERCLE HUB - Technologie Éducative & Leadership | Amanitech";
      const description =
        "Plateforme de streaming pédagogique et de formations professionnelles certifiantes, conçue pour former et autonomiser les leaders et talents en République Démocratique du Congo.";

      const socialHtml = `<!DOCTYPE html>
<html lang="fr" prefix="og: https://ogp.me/ns#">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CERCLE HUB">
  <meta property="og:url" content="${appUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${ogJpgUrl}">
  <meta property="og:image:secure_url" content="${ogJpgUrl}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image" content="${ogPngUrl}">
  <meta property="og:image" content="${ogSquareUrl}">
  <link rel="icon" type="image/svg+xml" href="${baseUrl}/icon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="${baseUrl}/favicon-32x32.png">
  <link rel="apple-touch-icon" href="${baseUrl}/apple-touch-icon.png">
</head>
<body style="background:#122C34;color:#ffffff;font-family:sans-serif;padding:30px;text-align:center;">
  <div style="max-width:600px;margin:0 auto;">
    <h1 style="color:#ffffff;margin-bottom:10px;">CERCLE HUB</h1>
    <p style="color:#94a3b8;font-size:15px;line-height:1.5;">${description}</p>
    <img src="${ogJpgUrl}" alt="Cercle Hub Preview" style="max-width:100%;height:auto;border-radius:12px;margin:20px 0;">
    <div>
      <a href="${appUrl}" style="display:inline-block;background:#F26522;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;">Accéder à la plateforme Cercle Hub</a>
    </div>
  </div>
</body>
</html>`;

      return res.status(200).send(socialHtml);
    }

    next();
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cercle Hub Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
