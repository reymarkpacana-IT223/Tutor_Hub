const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return 'Enter your email.';
  if (!EMAIL.test(email.trim())) return 'Enter a valid email, like you@ustp.edu.ph.';
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (password.length < 6) return 'The password needs at least 6 characters.';
  return undefined;
}

export function validateConfirm(password: string, confirm: string): string | undefined {
  if (confirm !== password) return 'The passwords do not match.';
  return undefined;
}

export function validateStudentId(id: string): string | undefined {
  if (!/^\d{10}$/.test(id)) return 'A student ID has 10 digits.';
  return undefined;
}

export function validateTopic(topic: string): string | undefined {
  if (topic.trim().length < 5) return 'Describe the topic in at least 5 characters.';
  return undefined;
}
