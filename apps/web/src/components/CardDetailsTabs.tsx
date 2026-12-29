"use client";

import { useId, useState } from "react";
import { Box, Tab, Tabs } from "@mui/material";
import type {
  CardOrientation,
  DrawnCard,
  SupportedLanguage,
} from "@cometpisces/tarot-kit";
import { ReadingAspectSection } from "@/components/ReadingAspectSection";
import { ContextualMeaningSection } from "@/components/ContextualMeaningSection";
import ImageDescriptionSection from "@/components/ImageDescriptionSection";
import { getUiText } from "@/lib/glossary";

interface CardDetailsTabsProps {
  drawnCard: DrawnCard;
  orientation: CardOrientation;
  language: SupportedLanguage;
}

const SWIPE_THRESHOLD = 40;

export function CardDetailsTabs({
  drawnCard,
  orientation,
  language,
}: CardDetailsTabsProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const text = getUiText(language).details;
  const maxStep = text.sectionTabs.length - 1;
  const baseId = useId();
  const panelId = `${baseId}-section-panel`;
  const tabId = (index: number) => `${baseId}-section-${index}`;

  const handleNext = () => {
    setActiveStep((current) => Math.min(current + 1, maxStep));
  };

  const handleBack = () => {
    setActiveStep((current) => Math.max(current - 1, 0));
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    setTouchStartX(event.changedTouches[0].clientX);
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;

    const touchEndX = event.changedTouches[0].clientX;
    const deltaX = touchStartX - touchEndX;

    if (deltaX > SWIPE_THRESHOLD) {
      handleNext();
    } else if (deltaX < -SWIPE_THRESHOLD) {
      handleBack();
    }

    setTouchStartX(null);
  };

  return (
    <Box
      sx={{
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        flex: 1,
      }}
    >
      {/* Focusable so keyboard users can scroll the section content. */}
      <Box
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId(activeStep)}
        tabIndex={0}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: { xs: 2, sm: 3 },
          py: 3,
          touchAction: "pan-y",
          outline: "none",
          "&:focus-visible": {
            boxShadow: "inset 0 0 0 2px #F2D38B",
          },
        }}
      >
        {activeStep === 0 && (
          <ImageDescriptionSection
            drawnCard={drawnCard}
            orientation={orientation}
            language={language}
            titleComponent="h3"
          />
        )}

        {activeStep === 1 && (
          <ReadingAspectSection
            readingAspects={drawnCard.card.readingAspects}
            orientation={orientation}
            language={language}
          />
        )}

        {activeStep === 2 && (
          <ContextualMeaningSection
            contextualMeanings={drawnCard.card.contextualMeanings}
            orientation={orientation}
            language={language}
          />
        )}
      </Box>

      <Box
        sx={{
          position: "sticky",
          bottom: 0,
          zIndex: 2,
          px: { xs: 1, sm: 2 },
          py: { xs: 0.75, sm: 1 },
          bgcolor: "background.default",
          borderTop: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Tabs
          value={activeStep}
          onChange={(_, value: number) => setActiveStep(value)}
          variant="fullWidth"
          aria-label={text.sectionTabsLabel}
          sx={{
            minHeight: 40,

            "& .MuiTabs-indicator": {
              height: 2,
              borderRadius: 999,
              bgcolor: "secondary.main",
              boxShadow: "0 0 10px rgba(242,211,139,0.45)",
            },

            "& .MuiTab-root": {
              minHeight: 40,
              px: { xs: 0.5, sm: 1 },
              py: 0.75,
              color: "text.secondary",
              fontSize: { xs: "0.68rem", sm: "0.74rem" },
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: 0.25,
              textTransform: "uppercase",
              transition:
                "color 160ms ease, background-color 160ms ease, text-shadow 160ms ease",
            },

            "& .MuiTab-root:hover": {
              color: "text.primary",
            },

            "& .MuiTab-root.Mui-selected": {
              color: "secondary.main",
              textShadow: "0 0 10px rgba(242,211,139,0.35)",
            },
          }}
        >
          {text.sectionTabs.map(({ icon, label }, index) => (
            <Tab
              key={label}
              id={tabId(index)}
              aria-controls={panelId}
              label={
                <span>
                  <span aria-hidden="true">{icon} </span>
                  {label}
                </span>
              }
            />
          ))}
        </Tabs>
      </Box>
    </Box>
  );
}
