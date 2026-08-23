import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notifyTaskAssigned } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { canManageTasks, canUpdateOwnTaskStatus } from "@/lib/task-permissions";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const body = await req.json();
    const existingTask = await prisma.task.findUnique({
      where: { id },
      select: { assigneeId: true },
    });

    if (!existingTask) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    const isTaskManager = canManageTasks(session.user?.role);
    const isOwnStatusUpdate =
      canUpdateOwnTaskStatus(session.user?.role) &&
      existingTask.assigneeId === session.user?.id &&
      Object.keys(body).length === 1 &&
      Object.prototype.hasOwnProperty.call(body, "status");

    if (!isTaskManager && !isOwnStatusUpdate) {
      return NextResponse.json(
        { message: "Only task managers can update tasks" },
        { status: 403 }
      );
    }

    const { dueDate, ...otherData } = body;
    
    const updateData = { ...otherData };
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        assignee: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } }
      }
    });

    const assignmentChanged =
      Object.prototype.hasOwnProperty.call(body, "assigneeId") &&
      body.assigneeId !== existingTask.assigneeId;

    if (assignmentChanged) {
      try {
        await notifyTaskAssigned({
          taskId: updatedTask.id,
          taskTitle: updatedTask.title,
          assigneeId: updatedTask.assigneeId,
        });
      } catch (notificationError) {
        console.error("Task assignment notification error:", notificationError);
      }
    }

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("PUT Task error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!canManageTasks(session.user?.role)) {
      return NextResponse.json(
        { message: "Only task managers can delete tasks" },
        { status: 403 }
      );
    }

    const { id } = await params;
    await prisma.task.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("DELETE Task error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
