import express from "express";
import cors from "cors";
import { Innertube } from "youtubei.js";

const app = express();
app.use(cors());

// Crie a instância uma vez só e reutilize
const yt = await Innertube.create();

app.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q ?? "");
    const resultado = await yt.music.search(q, { type: "song" });

    const musicas = (resultado.songs?.contents ?? []).map((m: any) => {

        return {
            id: m.id,
            title: m.title,
            artists: m.artists?.map((a: any) => a.name),
            image: m.thumbnail.contents[0].url ?? undefined,
            duration: m.duration?.text,
        };
    });

    res.json(musicas);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Falha na busca" });
  }
});

app.listen(3001, () => console.log("Servidor em http://localhost:3001"));