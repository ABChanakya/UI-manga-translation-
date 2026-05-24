import { useEffect, useState, useCallback } from 'react';
import { useStore } from '../lib/store';

export interface TourStep {
  title: string;
  body: string;
  deepDive: string; // Progressive disclosure deep dive
  selector: string;
  position: 'right' | 'left' | 'top' | 'bottom';
}

export const TOUR_STEPS: TourStep[] = [
  {
    title: "Dual-Persona Controller",
    body: "Instantly swap between the Translation Studio workspace and the live fan Reader Portal.",
    deepDive: "Translation Studio is for deep letters alignment, OCR, and inpainting. The Reader Portal optimizes font layout, image streams, and reading analytics for active subscribers.",
    selector: "#sidebar-mode-studio",
    position: "right"
  },
  {
    title: "Review & Quality Canvas",
    body: "The core workbook of YOMU. Translate, redraw, mask, or fine-tune individual text bubbles.",
    deepDive: "Features interactive redrawing tools with standard action lines, custom masking, layered layout filters, and side-by-side translation memory lookup.",
    selector: "#sidebar-link-review",
    position: "right"
  },
  {
    title: "Cast Voice Profiles",
    body: "Calibrate exact speech synthesis styles for major storyboard character entities.",
    deepDive: "Configures register levels (archaic, formal, casual, military) and honorific policies (-sama, -dono, -kun) mapped directly to designated machine voice synthesis modules.",
    selector: "#sidebar-btn-character-roster",
    position: "right"
  },
  {
    title: "A/B Evaluation Harness",
    body: "The AI side-by-side comparative model grading panel. Compare model outputs side-by-side.",
    deepDive: "Tests custom quantized models against public giants on dimensions like grammatical consistency, cultural preservation rate, and system throughput indexes.",
    selector: "#sidebar-link-abharness",
    position: "right"
  },
  {
    title: "Global Style Theme Switcher",
    body: "Switch custom high-contrast color palettes (Ink Red, Neon Cyan, Volt Green).",
    deepDive: "Changes global color tokens dynamically across panels, updating focus bands, badges, button scales, and drawing grid halftone lines.",
    selector: "#sidebar-btn-theme",
    position: "right"
  },
  {
    title: "Workspace Parameters",
    body: "Fine-tune layout spaces, halftone backplate sizes, and sound effect engine options.",
    deepDive: "Provides deep administrative configurations, system logs, memory thresholds, keyboard shortcut sheets, and reset capability triggers.",
    selector: "#sidebar-link-settings",
    position: "right"
  }
];

export interface SimpleRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export const useTourStepper = () => {
  const { tourStep, setTourStep, isTourActive, setTourActive, addToast } = useStore();
  const [highlightRect, setHighlightRect] = useState<SimpleRect | null>(null);

  const currentStep = TOUR_STEPS[tourStep];

  // Callback caches
  const completeTour = useCallback(() => {
    setTourActive(false);
    addToast('success', 'Workspace Tour Complete!', 'You are fully calibrated to lead fan translations on YOMU.');
  }, [setTourActive, addToast]);

  const nextStep = useCallback(() => {
    if (tourStep < TOUR_STEPS.length - 1) {
      setTourStep(tourStep + 1);
    } else {
      completeTour();
    }
  }, [tourStep, setTourStep, completeTour]);

  const backStep = useCallback(() => {
    if (tourStep > 0) {
      setTourStep(tourStep - 1);
    }
  }, [tourStep, setTourStep]);

  const skipTour = useCallback(() => {
    setTourActive(false);
    addToast('info', 'Workspace Tour Skipped', 'You can restart the onboarding guide anytime from the Command Palette or Settings.');
  }, [setTourActive, addToast]);

  // Recalculate target element boundary box for the dashed highlighter
  useEffect(() => {
    if (!isTourActive || !currentStep) {
      setHighlightRect(null);
      return;
    }

    let frameId: number;

    const updateRect = () => {
      const activeElement = document.querySelector(currentStep.selector);
      if (activeElement) {
        const rect = activeElement.getBoundingClientRect();
        
        // Value Guarding: compare to prevent layout loop updates
        setHighlightRect((prev) => {
          if (
            prev &&
            prev.top === rect.top &&
            prev.left === rect.left &&
            prev.width === rect.width &&
            prev.height === rect.height
          ) {
            return prev;
          }
          return {
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            right: rect.right,
            bottom: rect.bottom
          };
        });
        
        // Scroll target seamlessly in context
        activeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        setHighlightRect(null);
      }
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(updateRect);
    };

    // Run first measurement immediately
    updateRect();
    
    // Safety buffer for async dynamic views rendering
    const timeoutId = setTimeout(scheduleUpdate, 350);

    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('scroll', scheduleUpdate, { passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('scroll', scheduleUpdate);
    };
  }, [tourStep, isTourActive, currentStep]);

  return {
    steps: TOUR_STEPS,
    currentStepIndex: tourStep,
    currentStep,
    nextStep,
    backStep,
    skipTour,
    highlightRect,
    totalSteps: TOUR_STEPS.length,
    isTourActive
  };
};
