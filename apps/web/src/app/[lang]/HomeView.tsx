"use client";

import Link from "next/link";
import { getAllCards, type SupportedLanguage } from "@cometpisces/tarot-kit";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { getUiText } from "@/lib/glossary";
import { localizedHref } from "@/lib/i18n";

const cards = getAllCards();
const majorCount = cards.filter((c) => c.arcana === "major").length;
const minorCount = cards.filter((c) => c.arcana === "minor").length;

export function HomeView({ language }: { language: SupportedLanguage }) {
  const text = getUiText(language);

  return (
    <Container maxWidth="xs" sx={{ py: 4, px: 2.25 }}>
      <Stack spacing={3.25}>
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: language === "zh" ? 400 : 700,
              fontFamily:
                language === "zh"
                  ? "var(--font-chinese-display)"
                  : "var(--font-display)",
              mb: 0.4,
            }}
          >
            {text.common.appName}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {text.home.subtitle}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(244,213,141,0.2)",
            backgroundImage:
              "radial-gradient(circle at top right, rgba(124,108,246,0.22), transparent 52%)",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {text.home.stats({
              total: cards.length,
              major: majorCount,
              minor: minorCount,
            })}
          </Typography>
        </Paper>

        <Stack direction="column" spacing={2}>
          <Button
            component={Link}
            href={localizedHref(language, "/daily")}
            variant="contained"
            color="primary"
            fullWidth
            sx={{ boxShadow: "0 0 24px rgba(124,108,246,0.35)" }}
          >
            {text.home.daily}
          </Button>
          <Button
            component={Link}
            href={localizedHref(language, "/cards")}
            variant="outlined"
            color="primary"
            fullWidth
          >
            {text.home.library}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
