import { type NextRequest, NextResponse } from "next/server"
import type { Issue } from "@/lib/api"

// Mock data store (same as in route.ts - in a real app, this would be shared)
const issues: Issue[] = [
  {
    id: "1",
    title: "Fix login bug",
    description: "Users cannot log in with special characters in password",
    status: "open",
    priority: "high",
    assignee: "john.doe@example.com",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    title: "Add dark mode support",
    description: "Implement dark mode toggle for better user experience",
    status: "in-progress",
    priority: "medium",
    assignee: "jane.smith@example.com",
    createdAt: "2024-01-14T09:30:00Z",
    updatedAt: "2024-01-16T14:20:00Z",
  },
  {
    id: "3",
    title: "Optimize database queries",
    description: "Improve performance of user dashboard queries",
    status: "closed",
    priority: "low",
    assignee: "bob.wilson@example.com",
    createdAt: "2024-01-10T08:15:00Z",
    updatedAt: "2024-01-18T16:45:00Z",
  },
  {
    id: "4",
    title: "Update API documentation",
    description: "Add examples and improve clarity of API endpoints",
    status: "open",
    priority: "medium",
    assignee: "alice.brown@example.com",
    createdAt: "2024-01-12T11:20:00Z",
    updatedAt: "2024-01-12T11:20:00Z",
  },
  {
    id: "5",
    title: "Implement file upload feature",
    description: "Allow users to upload attachments to issues",
    status: "in-progress",
    priority: "high",
    assignee: "charlie.davis@example.com",
    createdAt: "2024-01-13T13:45:00Z",
    updatedAt: "2024-01-17T09:30:00Z",
  },
]

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const issue = issues.find((i) => i.id === params.id)

  if (!issue) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 })
  }

  return NextResponse.json(issue)
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const issueIndex = issues.findIndex((i) => i.id === params.id)

    if (issueIndex === -1) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    // Update issue
    const updatedIssue: Issue = {
      ...issues[issueIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    }

    issues[issueIndex] = updatedIssue

    return NextResponse.json(updatedIssue)
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
