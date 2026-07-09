import { Box, Typography } from "@mui/material";

export default function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  text: string;
  align?: "left" | "center";
}) {
  return (
    <Box sx={{ maxWidth: 720, mx: align === "center" ? "auto" : 0, textAlign: align }}>
      <Typography
        component="p"
        sx={{
          color: "secondary.dark",
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 1.2,
          textTransform: "uppercase",
        }}
      >
        {eyebrow}
      </Typography>
      <Typography
        variant="h2"
        sx={{
          mt: 1,
          fontSize: { xs: 30, md: 42 },
          lineHeight: 1.08,
          color: "#10201d",
        }}
      >
        {title}
      </Typography>
      <Typography sx={{ mt: 2, color: "text.secondary", lineHeight: 1.8 }}>
        {text}
      </Typography>
    </Box>
  );
}
