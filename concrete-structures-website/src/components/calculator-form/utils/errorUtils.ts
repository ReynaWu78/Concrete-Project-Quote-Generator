import type { FieldErrors } from "react-hook-form";

// Recursively collects all error messages from a react-hook-form errors object.
export function collectErrorMessages(errors: FieldErrors): string[] {
  const messages: string[] = [];

  const defaultMsg = (type?: string) => {
    switch (type) {
      case "required":
        return "This field is required.";
      case "min":
        return "Value is too small.";
      case "max":
        return "Value is too large.";
      case "minLength":
        return "Input is too short.";
      case "maxLength":
        return "Input is too long.";
      case "pattern":
        return "Invalid format.";
      case "validate":
        return "Invalid value.";
      default:
        return "Invalid value.";
    }
  };

  for (const key in errors) {
    const err: any = (errors as any)[key];
    if (!err) continue;

    if (typeof err === "object" && ("type" in err || "message" in err) && !Array.isArray(err)) {
      const msg = err.message || defaultMsg(err.type);
      messages.push(msg);
      continue;
    }

    if (Array.isArray(err)) {
      err.forEach((child) => {
        if (!child) return;
        if (typeof child === "object" && ("type" in child || "message" in child)) {
          const msg = child.message || defaultMsg(child.type);
          messages.push(msg);
        } else {
          messages.push(...collectErrorMessages(child as FieldErrors));
        }
      });
      continue;
    }

    if (typeof err === "object") {
      messages.push(...collectErrorMessages(err as FieldErrors));
    }
  }
  return messages;
}