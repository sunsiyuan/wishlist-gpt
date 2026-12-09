import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LAUNCH_NAME, LAUNCH_ORIGIN } from "../../lib/launch";

export const metadata: Metadata = {
  metadataBase: new URL(LAUNCH_ORIGIN),
  title: { default: LAUNCH_NAME, template: `%s · ${LAUNCH_NAME}` },
};

export default function LaunchLayout({ children }: { children: ReactNode }) {
  return children;
}
