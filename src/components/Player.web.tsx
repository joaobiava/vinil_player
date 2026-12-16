import { useEffect, useRef } from "react";

type Props = {
  videoId: string;
  tocando: boolean;
  onMudarEstado?: (tocando: boolean) => void;
};

export default function Player({ videoId, tocando, onMudarEstado }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pronto = useRef(false);

  // guarda o callback mais recente sem precisar reassinar o listener
  const callback = useRef(onMudarEstado);
  useEffect(() => {
    callback.current = onMudarEstado;
  }, [onMudarEstado]);

  function enviar(mensagem: object) {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify(mensagem), "*");
  }

  // seu botão -> player
  useEffect(() => {
    if (!pronto.current) return;
    enviar({
      event: "command",
      func: tocando ? "playVideo" : "pauseVideo",
      args: "",
    });
  }, [tocando]);

  // player -> seu botão
  useEffect(() => {
    function aoReceber(e: MessageEvent) {
      if (e.source !== iframeRef.current?.contentWindow) return;

      try {
        const dados = typeof e.data === "string" ? JSON.parse(e.data) : e.data;

        if (dados?.event === "onStateChange") {
          if (dados.info === 1) callback.current?.(true);                      // tocando
          if (dados.info === 2 || dados.info === 0) callback.current?.(false); // pausado ou fim
        }
      } catch {
        // mensagens que não são do player são ignoradas
      }
    }

    window.addEventListener("message", aoReceber);
    return () => window.removeEventListener("message", aoReceber);
  }, []);

  // música nova: o iframe recarrega e precisa ficar "não pronto" de novo
  useEffect(() => {
    pronto.current = false;
  }, [videoId]);

  return (
    <iframe
      ref={iframeRef}
      width="100%"
      height="220"
      src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1`}
      allow="autoplay; encrypted-media"
      style={{ border: 0, borderRadius: 12 }}
      onLoad={() => {
        pronto.current = true;
        // pede ao player para começar a enviar eventos
        enviar({ event: "listening", id: 1, channel: "widget" });
      }}
    />
  );
}