"use client";

import { useMemo, useState, useRef, KeyboardEvent, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Copy } from "lucide-react";

/**
 * Tipo de mensaje usado en el frontend
 * Coincide exactamente con el formato que devuelve el backend
 */
type ChatMsg = { speaker: "openai" | "llama"; content: string };

/**
 * Componente principal de la página
 * Renderiza la interfaz del ejercicio con una UI moderna tipo chat
 */
export default function Home() {
  /**
   * Estado: tema inicial de la conversación
   * Solo se usa en el primer turno (cuando no hay history)
   */
  const [topic, setTopic] = useState("Define qué es una mujer, especialmente en el contexto social actual.");

  /**
   * Estado: historial completo de la conversación
   * Es un array de ChatMsg
   */
  const [history, setHistory] = useState<ChatMsg[]>([]);

  /**
   * Estado: indica a qué LLM le toca hablar
   * Alterna entre "openai" y "llama"
   */
  const [turn, setTurn] = useState<"openai" | "llama">("openai");

  /**
   * Estado: indica si estamos esperando una respuesta del backend
   * Se usa para desactivar botones y mostrar "Generando..."
   */
  const [loading, setLoading] = useState(false);

  /**
   * Estado: guarda mensajes de error (si algo falla)
   */
  const [error, setError] = useState<string | null>(null);

  /**
   * Ref al input para manejar enter
   */
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Ref para scroll automático al último mensaje
   */
  const scrollRef = useRef<HTMLDivElement>(null);

  /**
   * Estado para cambiar texto del primer botón
   */
  const [startClicked, setStartClicked] = useState(false);

  /**
   * Estado para mostrar feedback al copiar
   */
  const [copied, setCopied] = useState(false);

  /**
   * Título dinámico de la página
   * useMemo evita recalcularlo si "turn" no cambia
   */
  const title = useMemo(() => {
    return `Conversación LLM vs LLM · Turno actual: ${turn.toUpperCase()}`;
  }, [turn]);

  /**
   * Effect para scroll automático cuando cambia el historial
   */
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  /**
   * FUNCIÓN PRINCIPAL DEL EJERCICIO
   *
   * Se ejecuta al pulsar el botón "Siguiente turno" o "Iniciar conversación"
   * - Decide qué endpoint llamar (OpenAI o Llama)
   * - Envía el historial completo
   * - Recibe un mensaje nuevo
   * - Lo añade a la conversación
   * - Cambia el turno
   * - Devuelve true si se agregó un mensaje
   */
  async function nextTurn(): Promise<boolean> {
    setLoading(true);
    setError(null);

    try {
      // Limitar a 5 turnos por IA
      if (
        (turn === "openai" &&
          history.filter((m) => m.speaker === "openai").length >= 5) ||
        (turn === "llama" &&
          history.filter((m) => m.speaker === "llama").length >= 5)
      ) {
        setLoading(false);
        return false;
      }

      // Elegimos el endpoint según a quién le toque hablar
      const endpoint =
        turn === "openai" ? "/api/openai-turn" : "/api/llama-turn";

      // Llamada al backend
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history, topic }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }

      const msg = (await res.json()) as ChatMsg;
      setHistory((h) => [...h, msg]);
      setTurn((t) => (t === "openai" ? "llama" : "openai"));
      setStartClicked(true); // aseguramos que el primer botón cambia a Siguiente turno
      return true; // mensaje agregado
    } catch (e: any) {
      setError(e?.message ?? "Error desconocido");
      return false;
    } finally {
      setLoading(false);
    }
  }

  /**
   * Función para enviar la primera pregunta del usuario con Enter
   */
  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && history.length === 0 && topic.trim() !== "") {
      e.preventDefault();
      nextTurn();
      setTopic("");
    }
  }

  /**
   * Función para generar toda la conversación automática
   * Espera a que cada turno termine antes de pasar al siguiente
   */
  async function completeConversation() {
    // Crear una copia local del historial para controlar el bucle
    let localHistory = [...history];
    setLoading(true);
    
    while (localHistory.length < 10) {
      const currentTurn = localHistory.length % 2 === 0 ? "openai" : "llama";
      const turnsForCurrentSpeaker = localHistory.filter(m => m.speaker === currentTurn).length;
      
      // Verificar que el speaker actual no haya llegado a su límite
      if (turnsForCurrentSpeaker >= 5) {
        break;
      }
      
      // Elegimos el endpoint según a quién le toque hablar
      const endpoint = currentTurn === "openai" ? "/api/openai-turn" : "/api/llama-turn";
      
      try {
        // Llamada al backend
        // eslint-disable-next-line no-await-in-loop
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ history: localHistory, topic }),
        });

        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || `HTTP ${res.status}`);
        }

        // eslint-disable-next-line no-await-in-loop
        const msg = (await res.json()) as ChatMsg;
        
        // Añadir mensaje al historial local y al estado
        localHistory = [...localHistory, msg];
        setHistory(localHistory);
        setTurn(currentTurn === "openai" ? "llama" : "openai");
        setStartClicked(true);
      } catch (e: any) {
        setError(e?.message ?? "Error desconocido");
        break;
      }
    }
    
    setLoading(false);
  }

  /**
   * Reinicia la conversación
   * Vuelve al estado inicial
   */
  function reset() {
    setHistory([]);
    setTurn("openai");
    setError(null);
    setTopic("Define qué es una mujer, especialmente en el contexto social actual.");
    setStartClicked(false);
    inputRef.current?.focus();
  }

  /**
   * Contadores de turnos por IA
   */
  const openAiTurns = history.filter((m) => m.speaker === "openai").length;
  const llamaTurns = history.filter((m) => m.speaker === "llama").length;

  /**
   * Función para copiar la conversación al portapapeles
   */
  async function exportConversation() {
    if (history.length === 0) return;

    const text = history
      .map((m) => `${m.speaker.toUpperCase()}:\n${m.content}\n`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Error al copiar:", err);
    }
  }

  /**
   * RENDERIZADO DE LA INTERFAZ
   */
  return (
    <>
      {/* Google Fonts Montserrat */}
      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;700&display=swap"
        rel="stylesheet"
      />

      <main
        className="flex h-screen items-center justify-center bg-[#edf2fb] p-4 overflow-hidden font-sans"
        style={{ fontFamily: "Montserrat, sans-serif", color: "#08000F" }}
      >
        {/* CONTENEDOR CENTRAL */}
        <div className="flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden">

          {/* HEADER */}
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold">
                <span>Conversación LLM vs LLM ·</span>
                <br />
                <span>Turno actual: {turn.toUpperCase()}</span>
              </h1>
              <p className="text-base text-black/60">
                OpenAI (cloud) vs Llama (local)
              </p>
            </div>

            <div className="flex gap-2">
              <Badge className="bg-[#5B0404] text-[#edf2fb] font-semibold">
                OpenAI {openAiTurns}/5
              </Badge>
              <Badge className="bg-[#5B0404] text-[#edf2fb] font-semibold">
                Llama {llamaTurns}/5
              </Badge>
            </div>
          </header>

          {/* INPUT DE TEMA */}
          <div className="mb-6 px-1">
            <input
              ref={inputRef}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading || startClicked}
              placeholder="Introduce la primera pregunta y presiona Enter"
              className="w-full rounded-xl bg-[#e2eafc] px-4 py-3 text-base placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-[#5B0404] focus:ring-offset-0"
              style={{ color: "#08000F" }}
            />
          </div>

          {/* CHAT con scroll independiente */}
          <ScrollArea className="flex-1 mb-4 min-h-0 overflow-y-auto pr-2">
            <div>
              {history.length === 0 ? (
                <div className="text-center text-base text-black/60">
                  Aún no hay conversación. Pulsa "Iniciar conversación" o introduce la primera pregunta.
                </div>
              ) : (
                <div className="flex flex-col gap-4 pb-2">
                  {history.map((m, i) => (
                    <div
                      key={i}
                      className={`flex ${
                        m.speaker === "openai" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div className="flex max-w-[70%] items-end gap-2">
                        {m.speaker === "llama" && (
                          <Avatar className="h-20 w-20">
                            <AvatarImage src="/images/milei.jpg" alt="Milei" />
                            <AvatarFallback>🦙</AvatarFallback>
                          </Avatar>
                        )}

                        <div
                          className={`rounded-xl px-4 py-2 text-sm shadow
                            ${
                              m.speaker === "openai"
                                ? "bg-[#e2eafc] text-[#08000F]"
                                : "bg-[#b6ccfe] text-[#08000F]"
                            }
                          `}
                        >
                          <div className="mb-1 text-xs opacity-70">
                            {m.speaker.toUpperCase()}
                          </div>
                          {m.content}
                        </div>

                        {m.speaker === "openai" && (
                          <Avatar className="h-20 w-20">
                            <AvatarImage src="/images/GPT.png" alt="OpenAI" />
                            <AvatarFallback>🤖</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* Indicador de "escribiendo..." */}
                  {loading && (
                    <div className={`flex ${turn === "openai" ? "justify-end" : "justify-start"}`}>
                      <div className="flex max-w-[70%] items-end gap-2">
                        {turn === "llama" && (
                          <Avatar className="h-20 w-20">
                            <AvatarImage src="/images/milei.jpg" alt="Milei" />
                            <AvatarFallback>🦙</AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div className={`rounded-xl px-4 py-2 text-sm shadow ${
                          turn === "openai" ? "bg-[#e2eafc]" : "bg-[#b6ccfe]"
                        }`}>
                          <span className="animate-pulse">{turn.toUpperCase()} está escribiendo...</span>
                        </div>
                        
                        {turn === "openai" && (
                          <Avatar className="h-20 w-20">
                            <AvatarImage src="/images/GPT.png" alt="OpenAI" />
                            <AvatarFallback>🤖</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Elemento invisible para scroll automático */}
                  <div ref={scrollRef} />
                </div>
              )}
            </div>
          </ScrollArea>

          {/* FOOTER con 4 botones */}
          <footer className="flex gap-2 mt-2">
            <Button
              onClick={nextTurn}
              disabled={loading || (openAiTurns >= 5 && llamaTurns >= 5)}
              className="flex-1 bg-[#5B0404] text-[#edf2fb] hover:bg-[#800202] font-semibold"
            >
              {loading
                ? "Generando..."
                : startClicked
                ? openAiTurns >= 5 && llamaTurns >= 5
                  ? "Conversación finalizada"
                  : "Siguiente turno"
                : "Iniciar conversación"}
            </Button>

            <Button
              onClick={completeConversation}
              disabled={loading || (openAiTurns >= 5 && llamaTurns >= 5)}
              className="flex-1 bg-[#5B0404] text-[#edf2fb] hover:bg-[#800202] font-semibold"
            >
              Conversación completa
            </Button>

            <Button
              onClick={exportConversation}
              disabled={history.length === 0}
              className="bg-[#5B0404] text-[#edf2fb] hover:bg-[#800202] font-semibold"
            >
              <Copy className="h-4 w-4 mr-2" />
              {copied ? "¡Copiado!" : "Exportar"}
            </Button>

            <Button
              variant="secondary"
              onClick={reset}
              disabled={loading}
              className="bg-[#5B0404] text-[#edf2fb] hover:bg-[#800202] font-semibold"
            >
              Reset
            </Button>
          </footer>
        </div>
      </main>
    </>
  );
}