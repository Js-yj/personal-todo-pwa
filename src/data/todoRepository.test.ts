import { describe, expect, it } from "vitest";
import { createLocalTodoRepository } from "./todoRepository";

describe("local todo repository", () => {
  it("creates, lists, updates, soft deletes, and restores todos", async () => {
    const repository = createLocalTodoRepository("2026-05-19T00:00:00.000Z");
    const sections = await repository.listSections();

    const created = await repository.createTodo({
      title: "Pay bill",
      sectionId: sections[1].id,
      isImportant: true,
      isUrgent: true,
      dueDate: "2026-05-19"
    });

    expect(created).toMatchObject({
      title: "Pay bill",
      sectionId: sections[1].id,
      isImportant: true,
      isUrgent: true,
      isCompleted: false
    });
    expect((await repository.listTodos()).map((todo) => todo.id)).toContain(created.id);

    await repository.updateTodo(created.id, { isCompleted: true });
    expect((await repository.listTodos()).find((todo) => todo.id === created.id)).toMatchObject({
      isCompleted: true,
      completedAt: "2026-05-19T00:00:00.000Z"
    });

    await repository.updateTodo(created.id, { isCompleted: false });
    expect((await repository.listTodos()).find((todo) => todo.id === created.id)).toMatchObject({
      isCompleted: false,
      completedAt: null
    });

    await repository.deleteTodo(created.id);
    expect((await repository.listTodos()).find((todo) => todo.id === created.id)).toBeUndefined();
    expect((await repository.listTodos({ includeDeleted: true })).find((todo) => todo.id === created.id)?.deletedAt).toBe(
      "2026-05-19T00:00:00.000Z"
    );

    await repository.restoreTodo(created.id);
    expect((await repository.listTodos()).find((todo) => todo.id === created.id)?.deletedAt).toBeNull();
  });

  it("creates, updates, and deletes custom sections", async () => {
    const repository = createLocalTodoRepository("2026-05-19T00:00:00.000Z");

    const section = await repository.createSection({ name: "写作", color: "#7c3aed" });
    expect(section).toMatchObject({ name: "写作", color: "#7c3aed", position: 4 });

    const updated = await repository.updateSection(section.id, { name: "论文", color: "#0891b2" });
    expect(updated).toMatchObject({ name: "论文", color: "#0891b2" });

    await repository.deleteSection(section.id);
    expect((await repository.listSections()).map((item) => item.id)).not.toContain(section.id);
  });
});
