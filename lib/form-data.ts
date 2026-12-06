export function textField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function rawTextField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function optionalTextField(
  formData: FormData,
  key: string,
): string | undefined {
  const value = textField(formData, key);
  return value.length > 0 ? value : undefined;
}

export function uuidField(formData: FormData, key: string): string {
  return textField(formData, key);
}

export function uuidListField(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function booleanField(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

export function requireTrimmed(
  value: string,
  label: string,
  max: number,
  errors: Record<string, string>,
  field: string,
  min = 1,
): void {
  if (!value) {
    errors[field] = `${label} es obligatorio.`;
  } else if (value.length < min) {
    errors[field] = `${label} debe tener al menos ${min} caracteres.`;
  } else if (value.length > max) {
    errors[field] = `${label} no puede superar ${max} caracteres.`;
  }
}
