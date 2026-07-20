import MuiStack, { type StackProps } from "@mui/material/Stack";
import type { ResponsiveStyleValue } from "@mui/system";
import type { CSSProperties } from "react";

type AdminStackProps = StackProps & {
  alignItems?: ResponsiveStyleValue<CSSProperties["alignItems"]>;
  justifyContent?: ResponsiveStyleValue<CSSProperties["justifyContent"]>;
  gap?: ResponsiveStyleValue<number | string>;
};

export default function AdminStack({ alignItems, justifyContent, gap, sx, ...props }: AdminStackProps) {
  return (
    <MuiStack
      {...props}
      sx={{
        ...(sx as object),
        ...(alignItems !== undefined ? { alignItems } : {}),
        ...(justifyContent !== undefined ? { justifyContent } : {}),
        ...(gap !== undefined ? { gap } : {}),
      }}
    />
  );
}
