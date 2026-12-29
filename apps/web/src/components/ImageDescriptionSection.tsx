"use client";

import { Box, Stack, Typography } from "@mui/material";
import type {
  CardOrientation,
  DrawnCard,
  SupportedLanguage,
} from "@cometpisces/tarot-kit";
import { getLocalizedText } from "@cometpisces/tarot-kit";

import { TarotCardImage } from "@/components/TarotCardImage";
import { getCardImageUrl } from "@/lib/cardImages";
import { getOrientationLabel, getUiText } from "@/lib/glossary";
import OrientationChip from "./OrientationChip";

interface ImageDescriptionSectionProps {
  drawnCard: DrawnCard;
  orientation?: CardOrientation;
  language: SupportedLanguage;
  direction?: "row" | "column";
  /** Semantic level of the card name (visual size is unchanged). */
  titleComponent?: "h2" | "h3";
}

export default function ImageDescriptionSection({
  drawnCard,
  orientation,
  language,
  direction = "row",
  titleComponent = "h2",
}: ImageDescriptionSectionProps) {
  const card = drawnCard.card;
  const activeOrientation = orientation ?? drawnCard.orientation;
  const isColumn = direction === "column";
  const orientationLabel = getOrientationLabel(activeOrientation, language);
  const text = getUiText(language).details;

  return (
    <Stack sx={{ pt: 1.5 }}>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap",
          mb: 1.25,
          textAlign: "center",
        }}
      >
        <Typography
          variant="h5"
          component={titleComponent}
          sx={{
            fontWeight: 700,
            lineHeight: 1.15,
          }}
        >
          {getLocalizedText(card.name, language)}
        </Typography>

        <OrientationChip
          orientation={activeOrientation}
          label={orientationLabel}
        />
      </Stack>

      <Stack
        direction={direction}
        spacing={isColumn ? 2.5 : 3}
        sx={{ alignItems: isColumn ? "center" : "flex-start" }}
      >
        <Box
          sx={{
            width: isColumn ? "100%" : 160,
            flexShrink: 0,
            textAlign: "center",
          }}
        >
          <TarotCardImage
            imageUrl={getCardImageUrl(card.id)}
            alt={getLocalizedText(card.name, language)}
            isReversed={activeOrientation === "reversed"}
            glowColor="rgba(139,124,246,0.24)"
            sx={{ mx: "auto" }}
          />
          <Typography
            variant="caption"
            sx={{
              display: "block",
              color: "text.secondary",
              textTransform: "uppercase",
              mt: 1,
            }}
          >
            {text.keyword}
          </Typography>
          <Typography
            variant="h6"
            component="p"
            sx={{
              fontFamily: "var(--font-display)",
              color: "primary.light",
            }}
          >
            {getLocalizedText(card.coreKeyword, language)}
          </Typography>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0, pt: isColumn ? 0 : 0.5 }}>
          <Stack spacing={2.4}>
            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "secondary.main",
                  letterSpacing: 1,
                  fontWeight: 700,
                }}
              >
                {text.description}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, lineHeight: 1.8 }}
              >
                {getLocalizedText(card.description, language)}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "secondary.main",
                  letterSpacing: 1,
                  fontWeight: 700,
                }}
              >
                {text.meaning}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, lineHeight: 1.8 }}
              >
                {getLocalizedText(card.meaning[activeOrientation], language)}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Stack>
    </Stack>
  );
}
