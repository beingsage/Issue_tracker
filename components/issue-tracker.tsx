"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, ChevronLeft, ChevronRight, Edit, AlertCircle } from "lucide-react"
import { IssueDetail } from "./issue-detail"
import { IssueForm } from "./issue-form"
import { apiClient, type Issue, type IssueFilters } from "@/lib/api"

interface PaginationInfo {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export function IssueTracker() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [showIssueForm, setShowIssueForm] = useState(false)
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null)

  // Filters and search
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [assigneeFilter, setAssigneeFilter] = useState("")
  const [sortBy, setSortBy] = useState("updatedAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Pagination
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  })

  const fetchIssues = async () => {
    setLoading(true)
    setError(null)

    try {
      const filters: IssueFilters = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        sortBy,
        sortOrder,
        ...(search && { search }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(priorityFilter !== "all" && { priority: priorityFilter }),
        ...(assigneeFilter && { assignee: assigneeFilter }),
      }

      const data = await apiClient.getIssues(filters)
      setIssues(data.issues)
      setPagination(data.pagination)
    } catch (error) {
      console.error("Failed to fetch issues:", error)
      setError("Failed to load issues. Please check if the backend server is running.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIssues()
  }, [pagination.page, search, statusFilter, priorityFilter, assigneeFilter, sortBy, sortOrder])

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(column)
      setSortOrder("desc")
    }
  }

  const handleRowClick = (issue: Issue) => {
    setSelectedIssue(issue)
  }

  const handleEditClick = (e: React.MouseEvent, issue: Issue) => {
    e.stopPropagation()
    setEditingIssue(issue)
    setShowIssueForm(true)
  }

  const handleCreateIssue = () => {
    setEditingIssue(null)
    setShowIssueForm(true)
  }

  const handleFormClose = () => {
    setShowIssueForm(false)
    setEditingIssue(null)
    fetchIssues() // Refresh the list
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      open: "bg-green-500/10 text-green-400 border-green-500/20",
      "in-progress": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      closed: "bg-red-500/10 text-red-400 border-red-500/20",
    }
    return variants[status as keyof typeof variants] || variants.open
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      high: "bg-red-500/10 text-red-400 border-red-500/20",
      medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      low: "bg-green-500/10 text-green-400 border-green-500/20",
    }
    return variants[priority as keyof typeof variants] || variants.medium
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (selectedIssue) {
    return <IssueDetail issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
  }

  if (showIssueForm) {
    return <IssueForm issue={editingIssue} onClose={handleFormClose} />
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Issue Tracker</h1>
            <p className="text-muted-foreground mt-1">Manage and track project issues</p>
          </div>
          <Button onClick={handleCreateIssue} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Create Issue
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="p-4 bg-red-500/10 border-red-500/20">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          </Card>
        )}

        {/* Filters */}
        <Card className="p-6 bg-card border-border">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search issues..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-input border-border"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="All Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Filter by assignee..."
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="bg-input border-border"
            />

            <Select
              value={`${sortBy}-${sortOrder}`}
              onValueChange={(value) => {
                const [field, order] = value.split("-")
                setSortBy(field)
                setSortOrder(order as "asc" | "desc")
              }}
            >
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="updatedAt-desc">Updated (Newest)</SelectItem>
                <SelectItem value="updatedAt-asc">Updated (Oldest)</SelectItem>
                <SelectItem value="createdAt-desc">Created (Newest)</SelectItem>
                <SelectItem value="createdAt-asc">Created (Oldest)</SelectItem>
                <SelectItem value="title-asc">Title (A-Z)</SelectItem>
                <SelectItem value="title-desc">Title (Z-A)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Issues Table */}
        <Card className="bg-card border-border">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-muted/50">
                <TableHead className="text-muted-foreground font-medium">ID</TableHead>
                <TableHead className="text-muted-foreground font-medium">Title</TableHead>
                <TableHead className="text-muted-foreground font-medium">Status</TableHead>
                <TableHead className="text-muted-foreground font-medium">Priority</TableHead>
                <TableHead className="text-muted-foreground font-medium">Assignee</TableHead>
                <TableHead className="text-muted-foreground font-medium">Updated</TableHead>
                <TableHead className="text-muted-foreground font-medium w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Loading issues...
                  </TableCell>
                </TableRow>
              ) : issues.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No issues found
                  </TableCell>
                </TableRow>
              ) : (
                issues.map((issue) => (
                  <TableRow
                    key={issue.id}
                    className="border-border hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleRowClick(issue)}
                  >
                    <TableCell className="font-mono text-sm text-muted-foreground">{issue.id.slice(0, 8)}</TableCell>
                    <TableCell className="font-medium text-foreground max-w-xs truncate">{issue.title}</TableCell>
                    <TableCell>
                      <Badge className={`${getStatusBadge(issue.status)} border`}>
                        {issue.status.replace("-", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getPriorityBadge(issue.priority)} border`}>{issue.priority}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{issue.assignee || "Unassigned"}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatDate(issue.updatedAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleEditClick(e, issue)}
                        className="h-8 w-8 p-0 hover:bg-muted"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <div className="text-sm text-muted-foreground">
                Showing {(pagination.page - 1) * pagination.pageSize + 1} to{" "}
                {Math.min(pagination.page * pagination.pageSize, pagination.totalCount)} of {pagination.totalCount}{" "}
                issues
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="border-border"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <div className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.totalPages}
                  className="border-border"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
