import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Card from "./components/Card.jsx";

const NAME = "Subuola";
const TITLE = `Will you be my Valentine, ${NAME}? 💖`;
const SUBTITLE =
  "I made this just for you... because you're my favorite person.";

const PLEA_TEXTS = [
  "Pookie please 🥺",
  "Eiii no be so 😭",
  "Don't break my heart o 💔",
  "Chai Subuola nau 🥺💔",
  "Try again… but say yes 😌",
  "I'm literally blushing rn 😳",
  "Come onnn my love 😩💗",
];

const MAX_YES_SCALE = 1.6;
const YES_SCALE_STEP = 0.06;
const LOVE_METER_MAX = 8;

export default function App() {
  const [stage, setStage] = useState("intro");
  const [noCount, setNoCount] = useState(0);
  const [currentPleaText, setCurrentPleaText] = useState("");
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 });
  const [sadKey, setSadKey] = useState(0);
  const [curiousOk, setCuriousOk] = useState(true);
  const [happyOk, setHappyOk] = useState(true);

  const buttonsAreaRef = useRef(null);
  const noButtonRef = useRef(null);

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const left = (i * 7) % 100;
      const delay = (i % 6) * 0.2;
      const duration = 2.8 + (i % 5) * 0.3;
      return { id: i, left, delay, duration };
    });
  }, []);

  const floaters = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      const left = (i * 11) % 100;
      const size = 16 + (i % 4) * 6;
      const delay = (i % 5) * 0.6;
      const duration = 6 + (i % 4) * 1.4;
      const opacity = 0.25 + (i % 3) * 0.15;
      return { id: i, left, size, delay, duration, opacity };
    });
  }, []);

  const placeNoButton = useCallback((countDodge = true) => {
    const area = buttonsAreaRef.current;
    const btn = noButtonRef.current;
    if (!area || !btn) return;

    const areaRect = area.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    const maxX = Math.max(0, areaRect.width - btnRect.width);
    const maxY = Math.max(0, areaRect.height - btnRect.height);

    const x = Math.random() * maxX;
    const y = Math.random() * maxY;

    setNoButtonPosition({ x, y });

    if (countDodge) {
      setNoCount((c) => c + 1);
      setSadKey((k) => k + 1);
      setCurrentPleaText((prev) => {
        const nextIndex =
          (PLEA_TEXTS.indexOf(prev) + 1 + PLEA_TEXTS.length) %
          PLEA_TEXTS.length;
        return PLEA_TEXTS[nextIndex];
      });
    }
  }, []);

  useEffect(() => {
    placeNoButton(false);
    const handleResize = () => placeNoButton(false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [placeNoButton]);

  const handleNoDodge = (event) => {
    event.preventDefault();
    placeNoButton(true);
  };

  const handleYes = () => {
    setStage("yes");
  };

  const handleReplay = () => {
    setStage("intro");
    setNoCount(0);
    setCurrentPleaText("");
    setSadKey(0);
    placeNoButton(false);
  };

  const yesScale = Math.min(MAX_YES_SCALE, 1 + noCount * YES_SCALE_STEP);
  const yesGlow = Math.min(0.6, 0.2 + noCount * 0.06);
  const loveMeter = Math.min(1, noCount / LOVE_METER_MAX);

  return (
    <div className="app" data-stage={stage}>
      <Card>
        <div className="view view-intro" aria-hidden={stage !== "intro"}>
          <div className="intro-wrap">
            <button
              className="envelope"
              type="button"
              onClick={() => setStage("ask")}
              aria-label="Open the envelope"
            >
              <span className="envelope-back" />
              <span className="envelope-letter">
                <span className="envelope-letter-title">Tap to open</span>
                <span className="envelope-letter-heart">💌</span>
              </span>
              <span className="envelope-front" />
              <span className="envelope-flap" />
            </button>
            <p className="intro-caption">A little surprise is waiting for you.</p>
          </div>
        </div>

        <div className="floaters" aria-hidden="true">
          {floaters.map((floater) => (
            <span
              key={floater.id}
              className="floater"
              style={{
                "--left": `${floater.left}%`,
                "--size": `${floater.size}px`,
                "--delay": `${floater.delay}s`,
                "--duration": `${floater.duration}s`,
                "--opacity": floater.opacity,
              }}
            >
              ♥
            </span>
          ))}
        </div>

        <div className="view view-ask" aria-hidden={stage !== "ask"}>
          <h1 className="title">{TITLE}</h1>
          <p className="subtitle">{SUBTITLE}</p>
          <div className="love-meter" aria-hidden="true">
            <span className="love-meter-label">Love meter</span>
            <div className="love-meter-track">
              <span className="love-meter-fill" style={{ "--fill": loveMeter }} />
              <span className="love-meter-hearts">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>💗</span>
                ))}
              </span>
            </div>
          </div>

          <div className="image-wrap" aria-hidden="true">
            {curiousOk ? (
              <img
                src="/assets/curious.gif"
                alt="Curious cartoon"
                className="sticker"
                onError={() => setCuriousOk(false)}
              />
            ) : (
              <div className="sticker-fallback" role="img" aria-label="Curious">
                🐣
              </div>
            )}
          </div>

          <div className="plea" aria-live="polite">
            {currentPleaText ? (
              <div className="plea-bubble">
                <span>{currentPleaText}</span>
                <span key={sadKey} className="sad-emoji" aria-hidden="true">
                  😿
                </span>
              </div>
            ) : (
              <div className="plea-placeholder" />
            )}
          </div>

          <div className="buttons-area" ref={buttonsAreaRef}>
            <button
              className="btn yes"
              onClick={handleYes}
              style={{
                "--yes-scale": yesScale,
                "--yes-glow": yesGlow,
              }}
              aria-label="Yes, be my Valentine"
            >
              Yes 💘
            </button>

            <button
              ref={noButtonRef}
              className="btn no"
              onPointerDown={handleNoDodge}
              onPointerEnter={handleNoDodge}
              onClick={(event) => event.preventDefault()}
              style={{
                "--x": `${noButtonPosition.x}px`,
                "--y": `${noButtonPosition.y}px`,
              }}
              aria-label="No, sorry"
            >
              No 🙃
            </button>
          </div>
        </div>

        <div className="view view-yes" aria-hidden={stage !== "yes"}>
          <div className="confetti" aria-hidden="true">
            {confettiPieces.map((piece) => (
              <span
                key={piece.id}
                className="confetti-piece"
                style={{
                  "--left": `${piece.left}%`,
                  "--delay": `${piece.delay}s`,
                  "--duration": `${piece.duration}s`,
                }}
              />
            ))}
          </div>

          <h1 className="title">
            Type shittt 🤭🫨😂, I Knew you would say YES! 😍💞
          </h1>
          <p className="subtitle">
            You make my days softer and my heart louder.
          </p>

          <div className="image-wrap" aria-hidden="true">
            <img
              src="/assets/love.png"
              alt="Love illustration"
              className="sticker love"
            />
          </div>

          <button
            className="btn replay"
            onClick={handleReplay}
            aria-label="Replay"
          >
            Replay 💖
          </button>
        </div>
      </Card>
    </div>
  );
}
