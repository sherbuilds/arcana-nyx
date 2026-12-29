"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  getAllCards,
  getDeckByScope,
  getRandomOrientation,
  shuffleCards,
  type DeckScope,
  type DrawnCard,
  type SupportedLanguage,
  type TarotCard,
} from "@cometpisces/tarot-kit";
import {
  clearDailyDraw,
  loadDailyDraw,
  loadDailyHistory,
  saveDailyDraw,
  type DailyHistoryRecord,
} from "@/lib/storage";
import { CardDetailsDialog } from "@/components/CardDetailsDialog";
import ImageDescriptionSection from "@/components/ImageDescriptionSection";
import { getDeckScopeOptions, getUiText } from "@/lib/glossary";
import { DailyDeckGrid } from "./components/DailyDeckGrid";
import { DailyHistoryPanel } from "./components/DailyHistoryPanel";
import { DeckScopeSelector } from "./components/DeckScopeSelector";
import { getOrientationTab } from "./utils";

// Reset exists to test the daily lock locally; users get one draw per day.
const SHOW_RESET = process.env.NODE_ENV === "development";

export function DailyView({ language }: { language: SupportedLanguage }) {
  const [drawnCard, setDrawnCard] = useState<DrawnCard | null>(null);
  const [deckScope, setDeckScope] = useState<DeckScope>("full");
  const [deckCards, setDeckCards] = useState<TarotCard[]>([]);
  const [resultOpen, setResultOpen] = useState(false);
  const [orientationTab, setOrientationTab] = useState(0);
  const [dailyHistory, setDailyHistory] = useState<DailyHistoryRecord[]>([]);
  // Today's draw lives in localStorage, so nothing below the header renders
  // until it has been read (avoids flashing the deck before a saved draw).
  const [isMounted, setIsMounted] = useState(false);
  // The card that opened the dialog is gone once drawn, so focus returns here.
  const viewDetailsRef = useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const text = getUiText(language).daily;
  const deckScopeOptions = getDeckScopeOptions(language);

  useEffect(() => {
    const storedDailyDraw = loadDailyDraw();

    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of localStorage after mount */
    setDailyHistory(loadDailyHistory());
    if (storedDailyDraw) {
      setDrawnCard(storedDailyDraw.card);
      setOrientationTab(getOrientationTab(storedDailyDraw.card.orientation));
      setResultOpen(true);
    } else {
      setDeckCards(getDeckByScope(getAllCards(), "full", true));
    }
    setIsMounted(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const handleSelectCard = (card: TarotCard) => {
    if (drawnCard) {
      return;
    }

    const nextCard: DrawnCard = {
      card,
      orientation: getRandomOrientation(),
    };

    setDrawnCard(nextCard);
    setOrientationTab(getOrientationTab(nextCard.orientation));
    setResultOpen(true);
    setDeckCards([]);
    setDailyHistory(saveDailyDraw(nextCard, deckScope));
  };

  const handleSelectScope = (scope: DeckScope) => {
    setDeckScope(scope);
    setDeckCards(getDeckByScope(getAllCards(), scope, true));
  };

  const handleOpenResults = () => {
    if (drawnCard) {
      setOrientationTab(getOrientationTab(drawnCard.orientation));
    }
    setResultOpen(true);
  };

  const handleClear = () => {
    clearDailyDraw();
    setDrawnCard(null);
    setResultOpen(false);
    setDeckCards(getDeckByScope(getAllCards(), deckScope, true));
  };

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
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {text.subtitle}
          </Typography>
        </Box>

        {/* Card deck picker (shown until today's card is drawn) */}
        {isMounted && !drawnCard && (
          <Stack spacing={2}>
            <DeckScopeSelector
              options={deckScopeOptions}
              selectedScope={deckScope}
              canShuffle={deckCards.length > 0}
              deckHint={text.deckHint}
              shuffleLabel={text.shuffle}
              onSelectScope={handleSelectScope}
              onShuffle={() => setDeckCards(shuffleCards)}
            />

            <DailyDeckGrid
              cards={deckCards}
              language={language}
              onSelectCard={handleSelectCard}
            />
          </Stack>
        )}

        {/* Today's card */}
        {drawnCard && (
          <Stack spacing={3}>
            <Stack direction="row" spacing={1.25}>
              <Button
                ref={viewDetailsRef}
                variant="contained"
                color="primary"
                onClick={handleOpenResults}
              >
                {text.viewDetails}
              </Button>
              {SHOW_RESET && (
                <Button variant="outlined" onClick={handleClear}>
                  {text.reset}
                </Button>
              )}
            </Stack>

            <ImageDescriptionSection
              drawnCard={drawnCard}
              language={language}
              direction="column"
            />

            <CardDetailsDialog
              open={resultOpen}
              card={drawnCard.card}
              orientationTab={orientationTab}
              language={language}
              drawnOrientation={drawnCard.orientation}
              isFullScreen={isSmall}
              onClose={() => setResultOpen(false)}
              onExited={() => viewDetailsRef.current?.focus()}
              onOrientationChange={setOrientationTab}
            />
          </Stack>
        )}

        {isMounted && (
          <DailyHistoryPanel
            records={dailyHistory}
            language={language}
            title={text.historyTitle}
            emptyLabel={text.historyEmpty}
          />
        )}
      </Stack>
    </Container>
  );
}
