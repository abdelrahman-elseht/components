import * as React from "react"
import { createRoot } from "react-dom/client"
import * as M from "./morphing-dialog-optimised"

function Demo() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <M.MorphingDialog>
        <M.MorphingDialogTrigger className="demo-card p-4">
          <div
            aria-hidden
            style={{ height: 120, borderRadius: 12, marginBottom: 12, background: "linear-gradient(135deg, #fc4c01, #ffb27a)" }}
          />
          <M.MorphingDialogTitle className="text-base">Quarterly report</M.MorphingDialogTitle>
          <M.MorphingDialogSubtitle>Click to open</M.MorphingDialogSubtitle>
        </M.MorphingDialogTrigger>

        <M.MorphingDialogContainer>
          <M.MorphingDialogContent className="demo-card m-auto pointer-events-auto" style={{ width: "min(92vw, 28rem)" }}>
            <div
              aria-hidden
              style={{ height: 180, background: "linear-gradient(135deg, #fc4c01, #ffb27a)" }}
            />
            <div className="p-5">
              <M.MorphingDialogTitle className="text-xl">Quarterly report</M.MorphingDialogTitle>
              <M.MorphingDialogSubtitle className="mb-3">Revenue and costs, Q4</M.MorphingDialogSubtitle>
              <M.MorphingDialogDescription blur={false}>
                Revenue rose 12 percent on last quarter. Costs stayed flat. Press Escape or the close button to return.
              </M.MorphingDialogDescription>
            </div>
            <M.MorphingDialogClose />
          </M.MorphingDialogContent>
        </M.MorphingDialogContainer>
      </M.MorphingDialog>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<Demo />)
