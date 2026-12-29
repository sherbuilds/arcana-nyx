"use client";

import { Box, Typography, Stack, Divider, Chip } from "@mui/material";
import type {
  TarotCardReadingAspects,
  CardOrientation,
  SupportedLanguage,
} from "@cometpisces/tarot-kit";
import { getLocalizedText } from "@cometpisces/tarot-kit";
import { getUiText } from "@/lib/glossary";

interface ReadingAspectSectionProps {
  /** The reading aspects object from TarotCard */
  readingAspects: TarotCardReadingAspects;
  /** Current card orientation (upright or reversed) */
  orientation: CardOrientation;
  /** Current language */
  language: SupportedLanguage;
}

/**
 * Displays the 5 reading aspects of a tarot card based on orientation
 */
export function ReadingAspectSection({
  readingAspects,
  orientation,
  language,
}: ReadingAspectSectionProps) {
  const aspects: Array<keyof TarotCardReadingAspects> = [
    "currentSituation",
    "innerState",
    "rootCause",
    "development",
    "advice",
  ];
  const text = getUiText(language).details;

  return (
    <Stack>
      <Typography
        variant="h5"
        component="h3"
        sx={{
          mb: 1,
          fontFamily: "var(--font-display)",
          color: "secondary.main",
          textAlign: "center",
        }}
      >
        {text.aspectsTitle}
      </Typography>

      <Stack spacing={0.5}>
        {aspects.map((aspect, index) => (
          <Box key={aspect}>
            {index > 0 && <Divider sx={{ mb: 1.5, opacity: 0.3 }} />}
            <Typography
              variant="h6"
              component="h4"
              sx={{
                color: "primary.light",
                mb: 0.5,
                fontSize: "1rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              {text.aspects[aspect]}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 0.5,
              }}
            >
              {getLocalizedText(readingAspects[aspect][orientation], language)
                .split("/")
                .map((phrase, idx) => (
                  <Chip
                    key={idx}
                    label={phrase.trim()}
                    size="small"
                    sx={{
                      bgcolor: "rgba(139,124,246,0.08)",
                      color: "text.primary",
                      border: "1px solid rgba(169,154,255,0.22)",
                      fontSize: "0.82rem",
                      fontWeight: 500,
                      lineHeight: 1,
                      height: "auto",
                      minHeight: 26,
                      "& .MuiChip-label": {
                        whiteSpace: "normal",
                        px: 1,
                        py: 0.35,
                      },
                    }}
                  />
                ))}
            </Box>
          </Box>
        ))}
      </Stack>
    </Stack>
  );
}
