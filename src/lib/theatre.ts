/**
 * Theatre.js project + sheets.
 *
 * Open any page with `?studio` in development to launch the Theatre Studio
 * editor (see components/providers/TheatreStudio.tsx). Tweak values or author
 * keyframes there, then export the project state (Studio → select the
 * "AeroVault" project → Export) and replace `src/theatre/state.json` with it.
 * Production reads that file; Studio keeps unsaved edits in localStorage.
 */
import { getProject, type ISheet } from "@theatre/core";
import state from "@/theatre/state.json";

export const PROJECT_ID = "AeroVault";

export const project = getProject(PROJECT_ID, { state });

/** Main scroll-driven scene. Its sequence is scrubbed by scroll. */
export const experienceSheet: ISheet = project.sheet("Experience");

/** Product showcase scene. */
export const showcaseSheet: ISheet = project.sheet("Showcase");
