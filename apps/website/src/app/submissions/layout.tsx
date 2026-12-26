import { Toaster } from "sonner";
import type { ReactNode } from "react";

export default function SubmissionsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      {children}
      <Toaster position="bottom-center" richColors />
    </>
  );
}
