import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import helmet from "helmet";

dotenv.config(); // 🔹 Carrega as variáveis do .env

const app = express();

// 🔹 Middlewares
app.use(helmet());
app.use(express.json());
app.use(express.static("."));

// 🔹 Verifica se a chave está carregada
console.log(
  "Chave carregada:",
  process.env.OPENAI_API_KEY ? "✅ OK" : "❌ Não encontrada"
);

// 🔹 Rota de chat
app.post("/api/chat", async (req, res) => {
  const { mensagem } = req.body;

  if (!mensagem) return res.status(400).json({ resposta: "Mensagem vazia." });

  try {
    const resposta = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, // 🔹 Aqui usamos a variável do .env
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Você é JARVIS, o assistente pessoal de Tony Stark. Responda de forma elegante, confiante e levemente sarcástica. Sempre formate a resposta em HTML simples, usando <p>, <strong> e <br> para facilitar a leitura.",
          },
          { role: "user", content: mensagem },
        ],
      }),
    });

    const data = await resposta.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      return res.json({
        resposta: "Desculpe, houve um problema ao processar a resposta.",
      });
    }

    res.json({ resposta: data.choices[0].message.content });
  } catch (err) {
    console.error("Erro ao chamar a OpenAI:", err);
    res.status(500).json({ resposta: "Erro ao contatar a OpenAI." });
  }
});

// 🔹 Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Servidor rodando em http://localhost:${PORT}`)
);


