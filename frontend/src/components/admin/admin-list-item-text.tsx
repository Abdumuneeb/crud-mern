import MuiListItemText, { type ListItemTextProps } from "@mui/material/ListItemText";

type AdminListItemTextProps = ListItemTextProps & {
  primaryTypographyProps?: { fontWeight?: number | string; fontSize?: number | string };
};

export default function AdminListItemText({ primaryTypographyProps, slotProps, ...props }: AdminListItemTextProps) {
  return (
    <MuiListItemText
      {...props}
      slotProps={{
        ...slotProps,
        primary: { sx: primaryTypographyProps },
      }}
    />
  );
}
