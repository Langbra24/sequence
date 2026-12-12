"use client"

import { useSyncExternalStore } from "react"
import { DesktopIcon } from "@phosphor-icons/react"

import { IntroDialog } from "@/components/shell/introduction"
import { Button } from "@/components/ui/button"
import { isWideViewport, WIDE_VIEWPORT_QUERY } from "@/lib/viewport"

/** Set once a phone visitor closes the intro, so it greets them only once. A
 *  UI flag, not project state, so it doesn't belong in IndexedDB. */
const SEEN_KEY = "sequence:phone-intro-seen"
const CHANGE_EVENT = "sequence:phone-intro-change"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE_VIEWPORT_QUERY)
  query.addEventListener("change", onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    query.removeEventListener("change", onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function readSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1"
  } catch {
    // Storage blocked (private mode in some browsers): show it every time.
    return false
  }
}

function setSeen(seen: boolean) {
  try {
    if (seen) localStorage.setItem(SEEN_KEY, "1")
    else localStorage.removeItem(SEEN_KEY)
  } catch {
    // Nothing to remember it in; the event below still updates this page.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Up on a phone's first visit, and whenever "About Sequence" reopens it.
 *  The server snapshot is "not up", so the notice paints from the server
 *  HTML and the dialog arrives with its own entrance, never as a flash. */
function usePhoneIntroShowing(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !isWideViewport() && !readSeen(),
    () => false,
  )
}

/**
 * v1 of the product app is desktop-only, on purpose.
 *
 * A canvas tool with left and right panels has no honest mobile layout, and
 * none has been designed. Saying so plainly beats a half-considered squeeze.
 * The marketing site is a separate concern and stays responsive.
 *
 * A phone's first visit gets the same introduction the editor shows, led by
 * that news, so a visitor from a shared link still learns what Sequence is.
 */
export function DesktopOnlyNotice({ className }: { className?: string }) {
  const introShowing = usePhoneIntroShowing()

  return (
    <div className={className}>
      <div
        inert={introShowing || undefined}
        className="flex min-h-svh flex-col items-center justify-center gap-3 px-8 text-center"
      >
        <span className="font-heading text-lg font-medium">Sequence</span>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          Sequence needs a wider screen for now. Laying out a book means seeing both facing pages at
          once, so open this on a desktop. A mobile-friendly version will come in a future update.
        </p>
        <Button variant="outline" className="mt-2 h-11 px-5" onClick={() => setSeen(false)}>
          About Sequence
        </Button>
      </div>

      {introShowing ? (
        <IntroDialog
          className="fixed"
          dismissLabel="Got it"
          onDismiss={() => setSeen(true)}
          notice={<DesktopOnlyCallout />}
        />
      ) : null}
    </div>
  )
}

function DesktopOnlyCallout() {
  return (
    <div className="flex gap-3 rounded-lg border bg-muted/40 p-3">
      <DesktopIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">Desktop only, for now</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The editor needs a screen at least 768px wide, so open Sequence on a computer to make a
          book. Phones will be supported in a future update.
        </p>
      </div>
    </div>
  )
}
