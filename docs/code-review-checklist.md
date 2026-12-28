# Чек-лист ревью кода (2026-12-28)

Составлен по итогам полного ревью проекта «Наша полка». Пункты отсортированы по приоритету.

---

## 🔴 Существенные

- [x] **1. Запрос в middleware на каждый HTTP-запрос** ✅
  - Файл: `src/lib/supabase/middleware.ts`
  - Решение: статус семьи кешируется в сессионной cookie `x-family-status` (`has` / `none`). При первом запросе после логина — один запрос в БД, все последующие переходы обходятся без запроса. Cookie сбрасывается при logout.

- [x] **2. Отсутствие пагинации на полке** ✅
  - Файл: `src/app/page.tsx`
  - Решение: постраничная загрузка по 30 элементов (`?page=N`), счётчик «Показано X–Y из Z», кнопки «Показать ещё» и «Показать все» (`?all=1`).

- [x] **3. Неполная инвалидация кеша в Server Actions** ✅
  - Файл: `src/app/actions.ts`
  - Решение: `revalidatePath("/today")` и `revalidatePath("/load")` добавлены в `updateItemAction`, `closeItemAction`, `deleteItemAction` и `quickAddItemAction`.

---

## 🟡 Умеренные

- [x] **4. `BottomNav` видна на `/reset-password`** ✅
  - Файл: `src/components/BottomNav.tsx`
  - Решение: `/reset-password` добавлен в условие скрытия навигации.

- [x] **5. Дублирование `friendlyError`** ✅
  - Файлы: `src/lib/errors.ts` (новый), `src/components/auth/AuthForm.tsx`, `src/app/family/actions.ts`, `src/app/onboarding/actions.ts`, `src/components/auth/ResetPasswordForm.tsx`
  - Решение: все варианты `friendlyError` объединены в `friendlySupabaseError` в `src/lib/errors.ts`; старые функции удалены.

- [x] **6. `select("*")` везде — избыточная выборка колонок** ✅
  - Файлы: `src/app/page.tsx`, `src/app/today/page.tsx`, `src/app/load/page.tsx`, `src/app/budget/page.tsx`
  - Решение: `select("*")` заменён на явный список колонок во всех списковых запросах.

- [x] **7. Непоследовательные сигнатуры Server Actions** ✅
  - Файлы: `src/app/actions.ts`, `src/components/items/ItemCardForm.tsx`
  - Решение: `closeItemAction(id, actualCost?)` → `closeItemAction(id, formData?)` — теперь все экшены принимают `FormData` как стандартный контракт.

---

## 🟢 Мелкие

- [ ] **8. Неочевидная `toLocalInput` — нужен комментарий**
  - Файл: `src/components/items/ItemCardForm.tsx` (строка 21–26)

- [ ] **9. `leave_family` — нет предупреждения о безвозвратном удалении семьи**
  - Файл: `src/components/family/FamilyClient.tsx`

- [ ] **10. `navigator.clipboard.writeText` без fallback на HTTP**
  - Файл: `src/components/family/FamilyClient.tsx` (строка 17–25)

- [x] **11. Проверить Tailwind-цвета в `tailwind.config.js`** ✅
  - Подтверждено: все цвета определены корректно.

- [x] **12. Форма закрытия использует `item.type` из БД** ✅
  - Подтверждено: осознанное и правильное решение.

---

## 📊 Статистика

| Приоритет | Количество | Статус |
|-----------|-----------|--------|
| 🔴 Существенные | 3 | 3/3 ✅ |
| 🟡 Умеренные | 4 | 4/4 ✅ |
| 🟢 Мелкие | 3 | 0/3 |
| ✅ Подтверждено (не баг) | 2 | — |
| **Итого исправлено** | **7** | — |

> 🟢 Мелкие пункты 8–10 оставлены на будущее — они не критичны для работы приложения.
