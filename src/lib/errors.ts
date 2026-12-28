/** Перевод системных ошибок Supabase на русский. */
export function friendlySupabaseError(message: string): string {
  if (message.includes("Invalid login credentials"))
    return "Неверный email или пароль";
  if (message.includes("already registered") || message.includes("already been registered"))
    return "Не удалось создать аккаунт. Попробуйте войти или использовать другой email";
  if (message.includes("at least 6"))
    return "Пароль должен быть не короче 6 символов";
  if (message.includes("rate limit") || message.includes("too many"))
    return "Слишком много попыток — подождите немного";
  if (message.includes("session") || message.includes("expired") || message.includes("invalid"))
    return "Ссылка сброса недействительна или истекла. Запросите новую на странице входа.";
  if (message.includes("same password") || message.includes("different from"))
    return "Новый пароль должен отличаться от старого";

  // Семья
  if (message.includes("not authenticated")) return "Нужно войти";
  if (message.includes("уже состоит")) return "Вы уже состоите в семье";
  if (message.includes("не найден")) return "Код приглашения не найден";
  if (message.includes("не являетесь владельцем"))
    return "Это доступно только владельцу семьи";
  if (message.includes("нельзя удалить самого себя"))
    return "Себя удалить нельзя — используйте «Выйти из семьи»";
  if (message.includes("не может выйти из семьи с участниками"))
    return "Сначала удалите участников или передайте семью";
  if (message.includes("не состоите в семье"))
    return "Вы не состоите в семье";

  return message;
}
