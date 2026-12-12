import { Innertube } from "youtubei.js";

const yt = await Innertube.create();
const r = await yt.music.search("daft punk", { type: "song" });

// 1) quais propriedades existem no resultado
console.log(Object.keys(r));

// 2) o primeiro item, com detalhes
console.dir(r.songs?.contents?.[0], { depth: 3 });