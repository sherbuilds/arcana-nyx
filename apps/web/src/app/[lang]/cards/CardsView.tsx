"use client";

import { useState } from "react";
import {
  Box,
  ButtonBase,
  Container,
  Grid,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  getAllCards,
  getLocalizedText,
  type SupportedLanguage,
  type TarotCard,
} from "@cometpisces/tarot-kit";
import { CardDetailsDialog } from "@/components/CardDetailsDialog";
import { TarotCardImage } from "@/components/TarotCardImage";
import { cardFocusRing, getCardImageUrl } from "@/lib/cardImages";
import {
  CARD_GROUP_ORDER,
  getUiText,
  type CardsFilterValue,
} from "@/lib/glossary";

// Stable sort: each group keeps the package's order (by card number).
const groupRank = (card: TarotCard) =>
  CARD_GROUP_ORDER.indexOf(card.suit ?? "major");
const allCards = [...getAllCards()].sort((a, b) => groupRank(a) - groupRank(b));

const suitColors = {
  major: {
    color: "#F2D38B",
    glow: "rgba(242,211,139,0.25)",
  },
  wands: {
    color: "#FFB86B",
    glow: "rgba(255,184,107,0.24)",
  },
  cups: {
    color: "#8EE6D1",
    glow: "rgba(142,230,209,0.24)",
  },
  swords: {
    color: "#C8D3FF",
    glow: "rgba(200,211,255,0.22)",
  },
  pentacles: {
    color: "#A8E6A1",
    glow: "rgba(168,230,161,0.22)",
  },
} as const;

export function CardsView({ language }: { language: SupportedLanguage }) {
  const [filter, setFilter] = useState<CardsFilterValue>("all");
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [orientationTab, setOrientationTab] = useState<0 | 1>(0);
  const lang = language;
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const text = getUiText(language).cards;

  const displayed = allCards.filter((card) => {
    if (filter === "all") return true;
    if (filter === "major") return card.arcana === "major";
    return card.suit === filter;
  });

  return (
    <Container maxWidth="xs" sx={{ py: 4, px: 2.25 }}>
      <Stack spacing={3.25}>
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, mb: 0.5 }}
          >
            {text.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {text.cardCount(displayed.length)}
          </Typography>
        </Box>

        <Stack direction="column" spacing={2}>
          <ToggleButtonGroup
            value={filter}
            exclusive
            onChange={(_e, v) => {
              if (v !== null) setFilter(v);
            }}
            size="small"
            aria-label={text.filterLabel}
            sx={{
              width: "100%",
              display: "flex",
              flexWrap: "wrap",
              gap: 0.9,
              "& .MuiToggleButton-root": {
                px: 1.4,
                py: 0.5,
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.14)",
                bgcolor: "rgba(255,255,255,0.04)",
                lineHeight: 1.2,
              },
            }}
          >
            {Object.entries(text.filters).map(([value, label]) => (
              <ToggleButton key={value} value={value}>
                {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <Grid container spacing={1.8}>
          {displayed.map((card) => {
            const suitTone = suitColors[card.suit ?? "major"];
            const name = getLocalizedText(card.name, lang);

            return (
              <Grid key={card.id} size={{ xs: 6 }}>
                <ButtonBase
                  onClick={() => setSelectedCard(card)}
                  focusRipple
                  sx={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    borderRadius: 1,
                    "&.Mui-focusVisible": cardFocusRing,
                  }}
                >
                  <Box
                    sx={{
                      position: "relative",
                      transition: "transform 180ms ease, box-shadow 180ms ease",
                      "&:hover": {
                        transform: "translateY(-6px)",
                      },
                    }}
                  >
                    <TarotCardImage
                      imageUrl={getCardImageUrl(card.id)}
                      alt=""
                      glowColor={suitTone.glow}
                      maxWidth="100%"
                    />
                  </Box>
                  <Box sx={{ pt: 1.1, px: 0.5, pb: 0.3 }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, lineHeight: 1.3 }}
                    >
                      {name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: suitTone.color,
                        textTransform: "capitalize",
                      }}
                    >
                      {card.arcana === "major"
                        ? text.filters.major
                        : text.filters[card.suit ?? "all"]}
                    </Typography>
                  </Box>
                </ButtonBase>
              </Grid>
            );
          })}
        </Grid>

        {selectedCard && (
          <CardDetailsDialog
            open={!!selectedCard}
            card={selectedCard}
            orientationTab={orientationTab}
            language={lang}
            isFullScreen={isSmall}
            onClose={() => {
              setSelectedCard(null);
              setOrientationTab(0);
            }}
            onOrientationChange={(value) => setOrientationTab(value as 0 | 1)}
          />
        )}
      </Stack>
    </Container>
  );
}
