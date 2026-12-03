import type { ReactNode } from "react";
export const metadata = { title: "PBMobile License Admin", description: "License management" };
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body style={{fontFamily:"Arial,sans-serif",maxWidth:900,margin:"40px auto",padding:20}}>{children}</body></html>;
}
