import express from "express";
import cors from "cors";
import { Innertube } from "youtubei.js";

const app = express();
app.use(cors());

// Crie a instância uma vez só e reutilize
const yt = await Innertube.create();

function bestCover(m: any, size = 544): string | undefined{
  const list: any[] = m.thumbnail?.contents ??  [];
  if (list.length === 0) return undefined;

  const widder = list.reduce((a, b) => ((b.width ?? 0) > (a.width ?? 0) ? b : a));

  return widder.url?.replace(/=w\d+-h\d+/, `=w${size}-h${size}`)
}

app.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q ?? "");
    const resultado = await yt.music.search(q, { type: "song" });

    const musicas = (resultado.songs?.contents ?? []).map((m: any) => {

        return {
            id: m.id,
            title: m.title,
            artists: m.artists?.map((a: any) => a.name),
            cover: bestCover(m),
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