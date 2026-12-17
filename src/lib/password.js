export const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include a letter, a number and a special character.";

export const PASSWORD_HINT =
  "At least 8 characters, with a letter, a number and a special character (e.g. @ # $ !).";

export function isStrongPassword(password) {
  return (
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}
