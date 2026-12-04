"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type ScreenReaderInstructions,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { groupByStatus, moveTask as moveTaskPure } from "@/lib/domain/task";
import { TASK_STATUSES, TASK_STATUS_LABELS, type Task, type TaskStatus } from "@/lib/domain/types";
import { moveTaskAction } from "@/app/actions/tasks";
import { cn } from "@/lib/cn";

const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    "To pick up a task card, press space or enter. While dragging, use the arrow keys to move it between columns and positions. Press space or enter again to drop it, or escape to cancel.",
};

function isTaskStatus(value: string): value is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(value);
}

export function KanbanBoard({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const grouped = groupByStatus(tasks);
  const taskTitle = (id: string) => tasks.find((t) => t.id === id)?.title ?? "task";

  const announcements: Announcements = {
    onDragStart({ active }) {
      return `Picked up ${taskTitle(String(active.id))}.`;
    },
    onDragOver({ active, over }) {
      if (!over) return `${taskTitle(String(active.id))} is no longer over a column.`;
      const status = isTaskStatus(String(over.id)) ? String(over.id) : tasks.find((t) => t.id === over.id)?.status;
      const label = status ? TASK_STATUS_LABELS[status as TaskStatus] : "a column";
      return `${taskTitle(String(active.id))} is over the ${label} column.`;
    },
    onDragEnd({ active, over }) {
      if (!over) return `${taskTitle(String(active.id))} was dropped.`;
      const status = isTaskStatus(String(over.id)) ? String(over.id) : tasks.find((t) => t.id === over.id)?.status;
      const label = status ? TASK_STATUS_LABELS[status as TaskStatus] : "a column";
      return `${taskTitle(String(active.id))} was dropped in the ${label} column.`;
    },
    onDragCancel({ active }) {
      return `Moving ${taskTitle(String(active.id))} was cancelled.`;
    },
  };

  function resolveDestination(activeId: string, overId: string): { status: TaskStatus; index: number } | null {
    const status = isTaskStatus(overId) ? overId : tasks.find((t) => t.id === overId)?.status;
    if (!status) return null;

    // moveTask() expects the index within the destination column *after* the
    // dragged task has been removed from wherever it currently sits.
    const destination = grouped[status].filter((t) => t.id !== activeId);
    if (isTaskStatus(overId)) return { status, index: destination.length };

    const overIndex = destination.findIndex((t) => t.id === overId);
    return { status, index: overIndex === -1 ? destination.length : overIndex };
  }

  function applyMove(taskId: string, toStatus: TaskStatus, toIndex: number) {
    const previous = tasks;
    const next = moveTaskPure(tasks, taskId, toStatus, toIndex);
    setTasks(next);

    moveTaskAction(taskId, toStatus, toIndex).catch(() => {
      setTasks(previous);
    });
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const destination = resolveDestination(activeId, String(over.id));
    if (!destination) return;

    applyMove(activeId, destination.status, destination.index);
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{ screenReaderInstructions, announcements }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {TASK_STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={grouped[status]}
            onStatusChange={(taskId, toStatus) => applyMove(taskId, toStatus, grouped[toStatus].length)}
          />
        ))}
      </div>
      <DragOverlay>{activeTask ? <TaskCardContent task={activeTask} /> : null}</DragOverlay>
    </DndContext>
  );
}

function Column({
  status,
  tasks,
  onStatusChange,
}: {
  status: TaskStatus;
  tasks: Task[];
  onStatusChange: (taskId: string, toStatus: TaskStatus) => void;
}) {
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <div ref={setNodeRef} className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-3">
      <h3 className="px-1 text-sm font-semibold text-muted-foreground">
        {TASK_STATUS_LABELS[status]} · {tasks.length}
      </h3>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-10 flex-col gap-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onStatusChange={onStatusChange} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function TaskCard({
  task,
  onStatusChange,
}: {
  task: Task;
  onStatusChange: (taskId: string, toStatus: TaskStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex flex-col gap-2 rounded-2xl border border-border bg-background p-3 shadow-sm",
        isDragging && "opacity-50",
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab text-left text-sm font-medium active:cursor-grabbing"
      >
        {task.title}
      </button>

      <label className="sr-only" htmlFor={`status-${task.id}`}>
        Move &quot;{task.title}&quot; to a different column
      </label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}
        className="h-9 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {TASK_STATUSES.map((s) => (
          <option key={s} value={s}>
            {TASK_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    </div>
  );
}

function TaskCardContent({ task }: { task: Task }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-3 text-sm font-medium shadow-md">
      {task.title}
    </div>
  );
}
