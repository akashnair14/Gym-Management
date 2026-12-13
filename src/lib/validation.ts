export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return "Enter a valid email address (e.g. alex@gym.com).";
  }
  return null;
}

export function validatePassword(
  password: string,
  { requireStrong = false }: { requireStrong?: boolean } = {}
): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (requireStrong) {
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      return "Password must include both uppercase and lowercase letters.";
    }
    if (!/\d/.test(password)) {
      return "Password must include at least one number.";
    }
  }
  return null;
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Full name is required.";
  if (trimmed.length < 2) return "Full name must be at least 2 characters.";
  return null;
}
