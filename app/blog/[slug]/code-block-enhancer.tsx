"use client";

import { useEffect } from "react";

async function copyTextToClipboard(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback below when Clipboard API is blocked or unavailable
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function CodeBlockEnhancer() {
  useEffect(() => {
    const copyTimers = new WeakMap<HTMLElement, number>();

    function handleCopyClick(button: HTMLElement) {
      const encodedCode = button.getAttribute("data-code");
      if (!encodedCode) return;

      const code = decodeURIComponent(encodedCode);
      void copyTextToClipboard(code).then(() => {
        const label = button.querySelector(".copy-label");
        const copyIcon = button.querySelector(".copy-icon");
        const checkIcon = button.querySelector(".check-icon");

        const existingTimer = copyTimers.get(button);
        if (existingTimer) {
          window.clearTimeout(existingTimer);
        }

        if (label) label.textContent = "Copied!";
        copyIcon?.classList.add("hidden");
        checkIcon?.classList.remove("hidden");
        button.classList.add("border-teal-400", "text-teal-300", "bg-teal-950/50");

        const timerId = window.setTimeout(() => {
          if (label) label.textContent = "Copy";
          copyIcon?.classList.remove("hidden");
          checkIcon?.classList.add("hidden");
          button.classList.remove(
            "border-teal-400",
            "text-teal-300",
            "bg-teal-950/50"
          );
          copyTimers.delete(button);
        }, 2000);

        copyTimers.set(button, timerId);
      });
    }

    function handleWrapClick(button: HTMLElement) {
      const block = button.closest("[data-code-block]");
      if (!block) return;

      const isWrapped = block.classList.toggle("code-block--wrapped");
      button.setAttribute("aria-pressed", String(isWrapped));
      const label = button.querySelector(".wrap-label");
      if (label) {
        label.textContent = isWrapped ? "Unwrap" : "Wrap";
      }
      button.classList.toggle("border-teal-400", isWrapped);
      button.classList.toggle("text-teal-300", isWrapped);
      button.classList.toggle("bg-teal-950/50", isWrapped);
    }

    function handleExpandClick(button: HTMLElement) {
      const block = button.closest("[data-code-block]");
      if (!block) return;

      const isCollapsed = block.classList.toggle("code-block--collapsed");
      const isExpanded = !isCollapsed;
      const lineCount = block.getAttribute("data-line-count") || "";

      block.querySelectorAll(".code-expand-btn").forEach((btn) => {
        btn.setAttribute("aria-expanded", String(isExpanded));
        const label = btn.querySelector(".expand-label");
        if (!label) return;

        if (btn.closest(".code-block-fade")) {
          label.textContent = lineCount
            ? `Show all ${lineCount} lines`
            : "Show all lines";
        } else {
          label.textContent = isExpanded ? "Collapse" : "Expand";
        }
      });
    }

    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const copyBtn = target.closest(".copy-code-btn") as HTMLElement | null;
      if (copyBtn) {
        handleCopyClick(copyBtn);
        return;
      }

      const wrapBtn = target.closest(".code-wrap-btn") as HTMLElement | null;
      if (wrapBtn) {
        handleWrapClick(wrapBtn);
        return;
      }

      const expandBtn = target.closest(".code-expand-btn") as HTMLElement | null;
      if (expandBtn) {
        handleExpandClick(expandBtn);
      }
    }

    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, []);

  return null;
}
