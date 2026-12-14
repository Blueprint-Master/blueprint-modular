"use client";
import { useEffect } from "react";

/** Android 1.0.4 opens /dashboard. Keep the web dashboard intact for all other callers.
 * The referrer selects a public route only. It never authenticates anyone. */
export function AndroidLaunch() {
  useEffect(() => {
    if (
      /^android-app:\/\/com[.]blueprintmodular[.]app(?:\/|$)/.test(
        document.referrer,
      )
    ) {
      location.replace("/studio");
    }
  }, []);
  return null;
}
