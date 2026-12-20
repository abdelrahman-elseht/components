import * as React from "react"
import { createRoot } from "react-dom/client"
import * as M from "././morphing-dialog-optimised"

function Demo() {
  return (
    <M.MorphingDialog>
      <M.MorphingDialogTrigger>
        <M.MorphingDialogTitle>Open</M.MorphingDialogTitle>
      </M.MorphingDialogTrigger>
      <M.MorphingDialogContainer>
        <M.MorphingDialogContent>
          <M.MorphingDialogTitle>Title</M.MorphingDialogTitle>
          <M.MorphingDialogDescription>Body</M.MorphingDialogDescription>
          <M.MorphingDialogClose />
        </M.MorphingDialogContent>
      </M.MorphingDialogContainer>
    </M.MorphingDialog>
  )
}

createRoot(document.getElementById("root")!).render(<Demo />)
