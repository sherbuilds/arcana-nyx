"use client";

import { useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  getAllCards,
  getCardById,
  getDeckByScope,
  getRandomOrientation,
  shuffleCards,
  type DeckScope,
  type DrawnCard,
  type SupportedLanguage,
  type TarotCard,
} from "@cometpisces/tarot-kit";
import { CardDetailsDialog } from "@/components/CardDetailsDialog";
import ImageDescriptionSection from "@/components/ImageDescriptionSection";
import { getDeckScopeOptions, getUiText, type UiText } from "@/lib/glossary";
import { DailyDeckGrid } from "./components/DailyDeckGrid";
import { DailyHistoryPanel } from "./components/DailyHistoryPanel";
import { DeckScopeSelector } from "./components/DeckScopeSelector";
import { useDailyDraw, type DailyEvent } from "./useDailyDraw";
import {
  activeSelectionId,
  getOrientationTab,
  type PendingSelection,
} from "./utils";

// Reset exists to test the daily lock locally; users get one draw per day.
const SHOW_RESET = process.env.NODE_ENV === "development";

type Notice = keyof UiText["daily"]["notices"];

const newDeck = (scope: DeckScope) =>
  getDeckByScope(getAllCards(), scope, true);

export function DailyView({ language }: { language: SupportedLanguage }) {
  const [deckScope, setDeckScope] = useState<DeckScope>("full");
  const [deckCards, setDeckCards] = useState<TarotCard[]>(() =>
    newDeck("full"),
  );
  // A chosen, unconfirmed card. Kept with the day it was chosen on, so it
  // never carries over a midnight. UI state only: never saved.
  const [selection, setSelection] = useState<PendingSelection | null>(null);
  const [committing, setCommitting] = useState(false);
  const committingRef = useRef(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [orientationTab, setOrientationTab] = useState(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  // The card that opened the dialog is gone once drawn, so focus returns here.
  const viewDetailsRef = useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const text = getUiText(language).daily;
  const deckScopeOptions = getDeckScopeOptions(language);

  const handleEvent = (event: DailyEvent) => {
    if (event.type === "loaded") {
      // A saved draw for today opens straight away, as before.
      const record = event.state.todayRecord;
      if (record) {
        setOrientationTab(getOrientationTab(record.orientation));
        setResultOpen(true);
      }
    } else if (event.type === "drawnElsewhere") {
      setSelection(null);
      setNotice("drawnElsewhere");
    } else {
      setSelection(null);
      setResultOpen(false);
      setDeckCards(newDeck(deckScope));
      setNotice("newDay");
    }
  };

  const { state, commit, clearToday } = useDailyDraw(handleEvent);
  const record = state?.todayRecord ?? null;

  const drawnCard = useMemo<DrawnCard | null>(() => {
    const card = record && getCardById(record.cardId);
    return record && card ? { card, orientation: record.orientation } : null;
  }, [record]);

  const activeSelection = activeSelectionId(selection, state, deckCards);
  const selectedIndex = deckCards.findIndex(
    (card) => card.id === activeSelection,
  );

  const modeNotice: Notice | null =
    state?.mode === "unavailable"
      ? "notSaved"
      : state?.mode === "unsupported"
        ? "newerVersion"
        : null;
  const shownNotice = notice ?? modeNotice;

  const handleSelect = (cardId: string) => {
    if (!state || committingRef.current) {
      return;
    }
    setSelection({ cardId, day: state.today });
    setNotice(null);
  };

  const handleClearSelection = () => {
    // Keep focus in the deck: the Clear button disappears with the selection.
    groupRef.current
      ?.querySelector<HTMLButtonElement>("[aria-checked=true]")
      ?.focus();
    setSelection(null);
  };

  const handleSelectScope = (scope: DeckScope) => {
    if (committingRef.current) {
      return;
    }
    setDeckScope(scope);
    setDeckCards(newDeck(scope));
    setSelection(null);
  };

  const handleShuffle = () => {
    if (committingRef.current) {
      return;
    }
    setDeckCards(shuffleCards);
    setSelection(null);
  };

  const handleReveal = async () => {
    // The ref guards against a second click or key press in the same tick.
    if (!activeSelection || committingRef.current) {
      return;
    }
    committingRef.current = true;
    setCommitting(true);
    setNotice(null);
    try {
      const result = await commit({
        cardId: activeSelection,
        orientation: getRandomOrientation(),
        deckScope,
      });
      if (result.status === "existing") {
        setNotice("drawnElsewhere");
      } else if (result.status === "unsaved") {
        setNotice(
          result.reason === "unsupported" ? "newerVersion" : "notSaved",
        );
      }
      // Revealed only now: from the stored draw, or explicitly as unsaved.
      setOrientationTab(getOrientationTab(result.record.orientation));
      setResultOpen(true);
    } finally {
      committingRef.current = false;
      setCommitting(false);
      setSelection(null);
    }
  };

  const handleOpenResults = () => {
    if (drawnCard) {
      setOrientationTab(getOrientationTab(drawnCard.orientation));
    }
    setResultOpen(true);
  };

  const handleReset = async () => {
    await clearToday();
    setResultOpen(false);
    setDeckCards(newDeck(deckScope));
    setNotice(null);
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
          {/* Always present (and empty takes no space), so new notices are
              announced. */}
          <Box role="status">
            {shownNotice && (
              <Paper
                elevation={0}
                sx={{
                  mt: 2,
                  p: 1.5,
                  bgcolor: "rgba(139,124,246,0.1)",
                  border: "1px solid rgba(139,124,246,0.35)",
                }}
              >
                <Typography variant="body2">
                  {text.notices[shownNotice]}
                </Typography>
              </Paper>
            )}
          </Box>
        </Box>

        {/* Card deck picker (shown until today's card is drawn). Nothing
            renders until storage has been read, so a saved draw never
            flashes the deck first. */}
        {state && !record && (
          <Stack spacing={2}>
            <DeckScopeSelector
              options={deckScopeOptions}
              selectedScope={deckScope}
              canShuffle={deckCards.length > 0}
              deckHint={text.deckHint}
              shuffleLabel={text.shuffle}
              onSelectScope={handleSelectScope}
              onShuffle={handleShuffle}
            />

            <DailyDeckGrid
              cards={deckCards}
              language={language}
              selectedId={activeSelection}
              locked={committing}
              groupRef={groupRef}
              onSelect={handleSelect}
            />

            <Paper
              elevation={0}
              sx={{
                // Stays in view above the fixed bottom navigation.
                position: "sticky",
                bottom: 64,
                zIndex: 1,
                p: 1.25,
                display: "flex",
                alignItems: "center",
                gap: 1,
                bgcolor: "rgba(24,28,43,0.94)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(139,124,246,0.35)",
                borderRadius: 3,
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ flex: 1 }}
              >
                {selectedIndex >= 0
                  ? text.chosen(selectedIndex + 1, deckCards.length)
                  : text.choosePrompt}
              </Typography>
              {activeSelection && (
                <Button
                  size="small"
                  onClick={handleClearSelection}
                  disabled={committing}
                >
                  {text.clearSelection}
                </Button>
              )}
              <Button
                variant="contained"
                color="primary"
                onClick={handleReveal}
                disabled={!activeSelection || committing}
              >
                {committing ? text.revealing : text.reveal}
              </Button>
            </Paper>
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
                <Button variant="outlined" onClick={handleReset}>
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
              // The page's status region is hidden while the dialog is
              // open, so a notice about this draw travels with it.
              notice={
                shownNotice && shownNotice !== "newDay"
                  ? text.notices[shownNotice]
                  : undefined
              }
            />
          </Stack>
        )}

        {state && (
          <Typography variant="caption" color="text.secondary">
            {text.resetNote}
          </Typography>
        )}

        {state && (
          <DailyHistoryPanel
            records={state.records}
            language={language}
            title={text.historyTitle}
            emptyLabel={text.historyEmpty}
          />
        )}
      </Stack>
    </Container>
  );
}
