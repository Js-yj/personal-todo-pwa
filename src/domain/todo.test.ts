import { describe, expect, it } from "vitest";
import {
  applyQuadrant,
  createDefaultSections,
  getQuadrant,
  groupTodosBySection,
  quadrantMeta,
  selectCompactTodos,
  selectVisibleTodos
} from "./todo";
import type { Section, Todo } from "../types";

const sections: Section[] = [
  { id: "work", name: "工作", color: "#0f766e", position: 0, createdAt: "2026-05-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z" },
  { id: "life", name: "生活", color: "#f97316", position: 1, createdAt: "2026-05-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z" }
];

function todo(overrides: Partial<Todo>): Todo {
  return {
    id: "todo-" + (overrides.title ?? "item"),
    sectionId: "work",
    title: "Item",
    notes: "",
    dueDate: null,
    isImportant: false,
    isUrgent: false,
    isPinned: false,
    isCompleted: false,
    completedAt: null,
    position: 0,
    deletedAt: null,
    createdAt: "2026-05-01T00:00:00.000Z",
    updatedAt: "2026-05-01T00:00:00.000Z",
    ...overrides
  };
}

describe("todo domain", () => {
  it("derives every Eisenhower quadrant from important and urgent flags", () => {
    expect(getQuadrant({ isImportant: true, isUrgent: true })).toBe("important-urgent");
    expect(getQuadrant({ isImportant: true, isUrgent: false })).toBe("important-not-urgent");
    expect(getQuadrant({ isImportant: false, isUrgent: true })).toBe("not-important-urgent");
    expect(getQuadrant({ isImportant: false, isUrgent: false })).toBe("not-important-not-urgent");
    expect(quadrantMeta["important-urgent"].label).toBe("重要且紧急");
  });

  it("applies a quadrant by updating only importance and urgency flags", () => {
    expect(applyQuadrant(todo({ isPinned: true }), "important-not-urgent")).toMatchObject({
      isImportant: true,
      isUrgent: false,
      isPinned: true
    });
  });

  it("selects today tasks with pinned, overdue, and due today first", () => {
    const todos = [
      todo({ title: "Tomorrow", dueDate: "2026-05-20", position: 0 }),
      todo({ title: "Today", dueDate: "2026-05-19", position: 2 }),
      todo({ title: "Completed", dueDate: "2026-05-19", isCompleted: true, completedAt: "2026-05-19T05:00:00.000Z" }),
      todo({ title: "Overdue", dueDate: "2026-05-17", position: 1 }),
      todo({ title: "Pinned", isPinned: true, position: 3 }),
      todo({ title: "Deleted", dueDate: "2026-05-19", deletedAt: "2026-05-19T06:00:00.000Z" })
    ];

    expect(selectVisibleTodos(todos, { view: "today", today: "2026-05-19" }).map((item) => item.title)).toEqual([
      "Pinned",
      "Overdue",
      "Today"
    ]);
  });

  it("filters completed tasks by completion date", () => {
    const todos = [
      todo({ title: "Open" }),
      todo({ title: "Done last", isCompleted: true, completedAt: "2026-05-18T10:00:00.000Z" }),
      todo({ title: "Done first", isCompleted: true, completedAt: "2026-05-19T10:00:00.000Z" })
    ];

    expect(selectVisibleTodos(todos, { view: "completed", today: "2026-05-19" }).map((item) => item.title)).toEqual([
      "Done first",
      "Done last"
    ]);
  });

  it("groups open tasks by configured section order", () => {
    const grouped = groupTodosBySection(
      [
        todo({ title: "Home", sectionId: "life" }),
        todo({ title: "Office", sectionId: "work" }),
        todo({ title: "Hidden", sectionId: "life", deletedAt: "2026-05-19T00:00:00.000Z" })
      ],
      sections
    );

    expect(grouped.map((group) => [group.section.name, group.todos.map((item) => item.title)])).toEqual([
      ["工作", ["Office"]],
      ["生活", ["Home"]]
    ]);
  });

  it("selects compact tasks by pinned, due, urgency, importance, and position", () => {
    const todos = [
      todo({ title: "Later", position: 9 }),
      todo({ title: "Important", isImportant: true, position: 4 }),
      todo({ title: "Pinned", isPinned: true, position: 8 }),
      todo({ title: "Due", dueDate: "2026-05-19", position: 6 }),
      todo({ title: "Urgent", isUrgent: true, position: 2 })
    ];

    expect(selectCompactTodos(todos, "2026-05-19", 4).map((item) => item.title)).toEqual([
      "Pinned",
      "Due",
      "Urgent",
      "Important"
    ]);
  });

  it("creates stable default sections with colors", () => {
    expect(createDefaultSections("2026-05-19T00:00:00.000Z").map((section) => [section.name, section.color])).toEqual([
      ["工作", "#0f766e"],
      ["生活", "#f97316"],
      ["学习", "#2563eb"],
      ["健康", "#be123c"]
    ]);
  });
});
