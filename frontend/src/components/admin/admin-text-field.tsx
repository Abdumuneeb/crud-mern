import MuiTextField, { type TextFieldProps } from "@mui/material/TextField";
import type { OutlinedInputProps } from "@mui/material/OutlinedInput";
import type { InputHTMLAttributes } from "react";

type AdminTextFieldProps = TextFieldProps & {
  InputProps?: Partial<OutlinedInputProps>;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
};

export default function AdminTextField({ InputProps, inputProps, ...props }: AdminTextFieldProps) {
  return <MuiTextField {...props} slotProps={{ ...props.slotProps, input: InputProps, htmlInput: inputProps }} />;
}
