import { type NextRequest, NextResponse } from "next/server"
import type { Issue, IssuesResponse } from "@/lib/api"

// Mock data store (in a real app, this would be a database)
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  // Extract query parameters
  const search = searchParams.get("search") || ""
  const status = searchParams.get("status") || ""
  const priority = searchParams.get("priority") || ""
  const assignee = searchParams.get("assignee") || ""
  const sortBy = searchParams.get("sortBy") || "updatedAt"
  const sortOrder = searchParams.get("sortOrder") || "desc"
  const page = Number.parseInt(searchParams.get("page") || "1")
  const pageSize = Number.parseInt(searchParams.get("pageSize") || "10")

  // Filter issues
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      !search ||
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      issue.description.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = !status || issue.status === status
    const matchesPriority = !priority || issue.priority === priority
    const matchesAssignee = !assignee || issue.assignee === assignee

    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
  })

  // Sort issues
  filteredIssues.sort((a, b) => {
    const aValue = a[sortBy as keyof Issue]
    const bValue = b[sortBy as keyof Issue]

    if (sortOrder === "asc") {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  // Paginate
  const totalCount = filteredIssues.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const startIndex = (page - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedIssues = filteredIssues.slice(startIndex, endIndex)

  const response: IssuesResponse = {
    issues: paginatedIssues,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages,
    },
  }

  return NextResponse.json(response)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Generate new issue
    const newIssue: Issue = {
      id: (issues.length + 1).toString(),
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      assignee: body.assignee,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    issues.push(newIssue)

    return NextResponse.json(newIssue, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
