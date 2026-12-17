export const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include a letter, a number and a special character.";

export function isStrongPassword(password) {
  return (
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}
