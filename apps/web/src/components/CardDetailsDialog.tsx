"use client";

import { useId } from "react";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Dialog,
  DialogContent,
  IconButton,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import {
  getLocalizedText,
  type CardOrientation,
  type SupportedLanguage,
  type TarotCard,
} from "@cometpisces/tarot-kit";
import { CardDetailsTabs } from "@/components/CardDetailsTabs";
import { visuallyHidden } from "@/lib/a11y";
import { getOrientationLabel, getUiText } from "@/lib/glossary";

interface CardDetailsDialogProps {
  open: boolean;
  card: TarotCard;
  orientationTab: number;
  language: SupportedLanguage;
  /** The orientation the user drew, marked on its tab (Daily Draw only). */
  drawnOrientation?: CardOrientation;
  isFullScreen?: boolean;
  onClose: () => void;
  /** Called once the close transition has finished. */
  onExited?: () => void;
  onOrientationChange: (value: number) => void;
  /** Shown above the tabs and announced as the dialog's description. */
  notice?: string;
}

const ORIENTATIONS: CardOrientation[] = ["upright", "reversed"];

export function CardDetailsDialog({
  open,
  card,
  orientationTab,
  language,
  drawnOrientation,
  isFullScreen = false,
  onClose,
  onExited,
  onOrientationChange,
  notice,
}: CardDetailsDialogProps) {
  const orientation = ORIENTATIONS[orientationTab] ?? "upright";
  const text = getUiText(language).details;
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const noticeId = `${baseId}-notice`;
  const orientationPanelId = `${baseId}-orientation-panel`;
  const orientationTabId = (index: number) => `${baseId}-orientation-${index}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={notice ? noticeId : undefined}
      maxWidth="sm"
      fullWidth
      fullScreen={isFullScreen}
      // Focus is returned by the caller in onExited when it provides one,
      // because the element that opened the dialog may no longer exist.
      disableRestoreFocus={!!onExited}
      slotProps={{
        transition: { onExited },
        paper: {
          sx: {
            bgcolor: "background.default",
            backgroundImage:
              "radial-gradient(circle at top, rgba(139,124,246,0.14), transparent 38%)",
            maxHeight: isFullScreen ? "88vh" : "90vh",
            // Bottom sheet on phones; a normal rounded dialog elsewhere.
            borderRadius: isFullScreen ? "28px 28px 0 0" : 4,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.65)",
            position: isFullScreen ? "fixed" : undefined,
            left: isFullScreen ? 0 : undefined,
            right: isFullScreen ? 0 : undefined,
            bottom: isFullScreen ? 0 : undefined,
            margin: isFullScreen ? 0 : undefined,
          },
        },
      }}
    >
      {/* Stable accessible name, present whichever section is shown. */}
      <Box component="h2" id={titleId} sx={visuallyHidden}>
        {getLocalizedText(card.name, language)}
      </Box>

      <IconButton
        onClick={onClose}
        aria-label={text.close}
        sx={{
          position: "absolute",
          right: 10,
          top: 10,
          color: "text.secondary",
          zIndex: 5,
          "&:hover": {
            bgcolor: "rgba(255,255,255,0.08)",
          },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent
        sx={{
          p: 0,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          maxHeight: isFullScreen ? "88vh" : "90vh",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 3,
            px: { xs: 2, sm: 3 },
            pt: 2.5,
            bgcolor: "background.default",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {notice && (
            <Typography id={noticeId} variant="body2" sx={{ pr: 5, mb: 1.5 }}>
              {notice}
            </Typography>
          )}
          <Tabs
            value={orientationTab}
            onChange={(_, value) => onOrientationChange(value)}
            variant="fullWidth"
            aria-label={text.orientationTabsLabel}
            sx={{
              minHeight: 44,
              pr: 4,
              "& .MuiTab-root": {
                minHeight: 44,
                fontWeight: 700,
                color: "text.secondary",
              },
              "& .Mui-selected": {
                color: "primary.light",
              },
              "& .MuiTabs-indicator": {
                height: 2,
                borderRadius: 999,
              },
            }}
          >
            {ORIENTATIONS.map((value, index) => (
              <Tab
                key={value}
                id={orientationTabId(index)}
                aria-controls={orientationPanelId}
                label={
                  <Box
                    component="span"
                    sx={{ display: "inline-flex", alignItems: "center" }}
                  >
                    {getOrientationLabel(value, language)}
                    {drawnOrientation === value && (
                      <>
                        <Box
                          component="span"
                          aria-hidden="true"
                          sx={{
                            width: 6,
                            height: 6,
                            ml: 0.75,
                            borderRadius: "50%",
                            bgcolor: "secondary.main",
                          }}
                        />
                        <Box component="span" sx={visuallyHidden}>
                          {` (${text.yourDraw})`}
                        </Box>
                      </>
                    )}
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Box>

        <Box
          role="tabpanel"
          id={orientationPanelId}
          aria-labelledby={orientationTabId(orientationTab)}
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
          }}
        >
          {/* Keyed by card only, so the section survives an orientation switch. */}
          <CardDetailsTabs
            key={card.id}
            drawnCard={{ card, orientation }}
            orientation={orientation}
            language={language}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
