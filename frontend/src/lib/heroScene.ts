import { clamp, smooth } from "@/lib/road";
import type { ScrollScene } from "@/types/components";

// Montant vertical du D de « and », en em : le zoom entre dans ce trait orange.
const STEM = { x: 0.115, width: 0.14, height: 0.7 };

/** Avancement d'une étape de la scène, de 0 à 1. */
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

/** La voiture part par la gauche, puis le nom du site approche jusqu'à couvrir l'écran. */
export function nameScene(stage: HTMLElement): ScrollScene {
  const hero = stage.querySelector<HTMLElement>(".hero")!;
  const name = stage.querySelector<HTMLElement>(".hero-name")!;
  const letters = name.querySelectorAll(".hero-word > span")[1].firstChild!;
  const car = stage.querySelector<HTMLElement>(".xray")!;
  const texts = stage.querySelector<HTMLElement>(".hero-texts")!;
  let full = 1; // agrandissement qui couvre l'écran
  let move = [0, 0]; // du trait du D au centre de l'écran

  function measure() {
    const { scale, translate } = name.style;
    name.style.scale = name.style.translate = "none";
    const page = hero.getBoundingClientRect();
    const title = name.getBoundingClientRect();
    const letter = document.createRange();
    letter.setStart(letters, 2);
    letter.setEnd(letters, 3);
    const size = parseFloat(getComputedStyle(name).fontSize);
    const x = letter.getBoundingClientRect().left + STEM.x * size;
    const y = title.top + title.height / 2;
    name.style.scale = scale;
    name.style.translate = translate;

    const top = Math.min(0, window.innerHeight - page.height);
    hero.style.top = `${top}px`; // hero plus haut que l'écran : épinglé par le bas
    name.style.transformOrigin = `${x - title.left}px ${y - title.top}px`;
    move = [page.left + page.width / 2 - x, window.innerHeight / 2 - top - (y - page.top)];
    full = 1.15 * Math.max(page.width / (STEM.width * size), window.innerHeight / (STEM.height * size));
  }

  function draw(t: number) {
    const leave = part(t, 0, 0.36) ** 1.6; // démarre doucement, puis accélère
    const zoom = part(t, 0.26, 0.86);
    const center = smooth(zoom / 0.6);
    hero.toggleAttribute("data-moving", t > 0);
    car.style.setProperty("--leave", leave.toFixed(4));
    texts.style.opacity = String(1 - part(t, 0.04, 0.2));
    texts.style.visibility = t < 0.2 ? "" : "hidden"; // plus de lien cliquable une fois effacé
    name.style.translate = `${move[0] * center}px ${move[1] * center}px`;
    name.style.scale = String(full ** zoom ** 1.5);
    hero.style.opacity = String(1 - part(t, 0.88, 1));
    hero.style.visibility = t < 1 ? "" : "hidden";
  }

  return { measure, draw };
}
