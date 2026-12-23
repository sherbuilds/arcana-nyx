"use client";

import Image from "next/image";
import { Box, Typography } from "@mui/material";
import type { SupportedLanguage, TarotCard } from "@cometpisces/tarot-kit";
import { getUiText } from "@/lib/glossary";
import {
  CARD_ASPECT_RATIO,
  CARD_BACK_IMAGE,
  cardFocusRing,
} from "@/lib/cardImages";

interface DailyDeckGridProps {
  cards: TarotCard[];
  language: SupportedLanguage;
  onSelectCard: (card: TarotCard) => void;
}

export function DailyDeckGrid({
  cards,
  language,
  onSelectCard,
}: DailyDeckGridProps) {
  const text = getUiText(language).daily;

  return (
    <>
      <Box
        sx={{
          display: "grid",
          // Six columns keeps the full 78-card deck to about one screen of
          // page scroll, without a second scroll area inside the page.
          gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
          gap: 0.75,
        }}
      >
        {cards.map((card, index) => (
          <Box
            key={card.id}
            component="button"
            onClick={() => onSelectCard(card)}
            // Face-down cards must not reveal their identity to screen readers or tooltips.
            aria-label={text.faceDownCard(index + 1, cards.length)}
            sx={{
              border: "none",
              p: 0,
              borderRadius: 1.25,
              overflow: "hidden",
              cursor: "pointer",
              position: "relative",
              aspectRatio: CARD_ASPECT_RATIO,
              boxShadow:
                "0 10px 24px rgba(0,0,0,0.32), 0 0 18px rgba(139,124,246,0.16)",
              transition: "transform 200ms ease, box-shadow 200ms ease",
              background: "transparent",
              "&:focus-visible": cardFocusRing,
              "@media (prefers-reduced-motion: reduce)": { transition: "none" },
              "&:hover": {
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
        ))}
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
