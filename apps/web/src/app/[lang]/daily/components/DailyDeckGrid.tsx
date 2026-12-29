"use client";

import { useState, type KeyboardEvent, type RefObject } from "react";
import Image from "next/image";
import { Box, Typography } from "@mui/material";
import type { SupportedLanguage, TarotCard } from "@cometpisces/tarot-kit";
import { getUiText } from "@/lib/glossary";
import {
  CARD_ASPECT_RATIO,
  CARD_BACK_IMAGE,
  cardFocusRing,
} from "@/lib/cardImages";

const COLUMNS = 6;

interface DailyDeckGridProps {
  cards: TarotCard[];
  language: SupportedLanguage;
  selectedId: string | null;
  /** While a draw is being confirmed, the selection cannot change. */
  locked: boolean;
  groupRef: RefObject<HTMLDivElement | null>;
  onSelect: (cardId: string) => void;
}

const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: COLUMNS,
  ArrowUp: -COLUMNS,
};

/**
 * The face-down deck as a radio group (MW-008): one tab stop. Arrow keys move
 * through the cards (up and down by row), and Home and End jump to the ends.
 * Choosing a card only selects it; "Reveal my card" confirms the draw.
 */
export function DailyDeckGrid({
  cards,
  language,
  selectedId,
  locked,
  groupRef,
  onSelect,
}: DailyDeckGridProps) {
  const text = getUiText(language).daily;
  const [focusIndex, setFocusIndex] = useState(0);
  const selectedIndex = cards.findIndex((card) => card.id === selectedId);
  const tabIndexTarget =
    selectedIndex >= 0 ? selectedIndex : Math.min(focusIndex, cards.length - 1);

  const moveTo = (index: number) => {
    const buttons =
      groupRef.current?.querySelectorAll<HTMLButtonElement>("[role=radio]");
    const target = buttons?.[index];
    if (!target) {
      return;
    }
    target.focus();
    setFocusIndex(index);
    if (!locked) {
      onSelect(cards[index].id);
    }
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const last = cards.length - 1;
    let next: number | null = null;
    if (event.key in KEY_STEPS) {
      next = Math.max(0, Math.min(last, index + KEY_STEPS[event.key]));
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    }
    if (next !== null) {
      event.preventDefault();
      moveTo(next);
    }
  };

  return (
    <>
      <Box
        ref={groupRef}
        role="radiogroup"
        aria-label={text.deckLabel}
        sx={{
          display: "grid",
          // Six columns keeps the full 78-card deck to about one screen of
          // page scroll, without a second scroll area inside the page.
          gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))`,
          gap: 0.75,
        }}
      >
        {cards.map((card, index) => {
          const selected = index === selectedIndex;
          return (
            <Box
              key={card.id}
              component="button"
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={locked || undefined}
              tabIndex={index === tabIndexTarget ? 0 : -1}
              onClick={() => {
                setFocusIndex(index);
                if (!locked) {
                  onSelect(card.id);
                }
              }}
              onKeyDown={(event: KeyboardEvent) => handleKeyDown(event, index)}
              // Face-down cards must not reveal their identity to screen readers or tooltips.
              aria-label={text.faceDownCard(index + 1, cards.length)}
              sx={{
                border: "none",
                p: 0,
                borderRadius: 1.25,
                overflow: "hidden",
                cursor: locked ? "default" : "pointer",
                position: "relative",
                aspectRatio: CARD_ASPECT_RATIO,
                boxShadow: selected
                  ? "0 0 0 2px #8B7CF6, 0 12px 26px rgba(0,0,0,0.4), 0 0 26px rgba(139,124,246,0.6)"
                  : "0 10px 24px rgba(0,0,0,0.32), 0 0 18px rgba(139,124,246,0.16)",
                transform: selected ? "translateY(-6px)" : "none",
                transition: "transform 200ms ease, box-shadow 200ms ease",
                background: "transparent",
                "&:focus-visible": cardFocusRing,
                "@media (prefers-reduced-motion: reduce)": {
                  transition: "none",
                },
                "&:hover": selected
                  ? undefined
                  : {
                      transform: "translateY(-4px)",
                      boxShadow:
                        "0 14px 28px rgba(0,0,0,0.38), 0 0 24px rgba(139,124,246,0.28)",
                    },
              }}
            >
              <Image
                src={CARD_BACK_IMAGE}
                alt=""
                fill
                sizes="(max-width: 430px) 17vw, 72px"
                style={{ objectFit: "cover" }}
              />
            </Box>
          );
        })}
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: "center" }}
      >
        {text.cardsAvailable(cards.length)}
      </Typography>
    </>
  );
}
