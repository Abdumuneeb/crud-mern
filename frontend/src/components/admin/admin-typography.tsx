import MuiTypography, { type TypographyProps } from "@mui/material/Typography";
import type { ResponsiveStyleValue } from "@mui/system";
import type { CSSProperties } from "react";

type AdminTypographyProps = TypographyProps & {
  fontWeight?: ResponsiveStyleValue<CSSProperties["fontWeight"]>;
  fontSize?: ResponsiveStyleValue<CSSProperties["fontSize"]>;
  lineHeight?: ResponsiveStyleValue<CSSProperties["lineHeight"]>;
  letterSpacing?: ResponsiveStyleValue<CSSProperties["letterSpacing"]>;
};

export default function AdminTypography({ fontWeight, fontSize, lineHeight, letterSpacing, sx, ...props }: AdminTypographyProps) {
  return <MuiTypography {...props} sx={{ ...(sx as object), fontWeight, fontSize, lineHeight, letterSpacing }} />;
}
