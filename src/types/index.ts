export type ItemType = "purchase" | "task" | "event";

export type ItemStatus = "new" | "planned" | "in_progress" | "done" | "archived";

export type MemberRole = "owner" | "member";

export interface Family {
  id: string;
  name: string;
  owner_id: string;
  invite_code: string;
  created_at: string;
}

export interface FamilyMember {
  family_id: string;
  user_id: string;
  display_name: string;
  role: MemberRole;
  joined_at: string;
}

export interface Item {
  id: string;
  family_id: string;
  title: string;
  note: string | null;
  type: ItemType;
  status: ItemStatus;
  created_by: string;
  assignee_id: string | null;
  due_at: string | null;
  category: string | null;
  estimated_cost: number | null;
  actual_cost: number | null;
  effort_minutes: number | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface BudgetLimit {
  id: string;
  family_id: string;
  category: string;
  month: string; // 'YYYY-MM-01'
  limit_amount: number;
}

export const TYPE_LABELS: Record<ItemType, string> = {
  purchase: "Покупка",
  task: "Задача",
  event: "Событие",
};

export const STATUS_LABELS: Record<ItemStatus, string> = {
  new: "Новое",
  planned: "Запланировано",
  in_progress: "В работе",
  done: "Готово",
  archived: "Архив",
};
