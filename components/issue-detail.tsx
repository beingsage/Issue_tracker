"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Calendar, User, Flag, Activity } from "lucide-react"

interface Issue {
  id: string
  title: string
  description: string
  status: "open" | "in-progress" | "closed"
  priority: "low" | "medium" | "high"
  assignee: string
  createdAt: string
  updatedAt: string
}

interface IssueDetailProps {
  issue: Issue
  onClose: () => void
}

export function IssueDetail({ issue, onClose }: IssueDetailProps) {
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
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onClose} className="hover:bg-muted">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Issues
            </Button>
            <div className="h-6 w-px bg-border" />
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Issue Details</h1>
              <p className="text-sm text-muted-foreground font-mono">ID: {issue.id}</p>
            </div>
          </div>
          <Button className="bg-primary hover:bg-primary/90">
            <Edit className="w-4 h-4 mr-2" />
            Edit Issue
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Title and Description */}
            <Card className="p-6 bg-card border-border">
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground mb-2">{issue.title}</h2>
                  <div className="flex items-center space-x-3">
                    <Badge className={`${getStatusBadge(issue.status)} border`}>
                      <Activity className="w-3 h-3 mr-1" />
                      {issue.status.replace("-", " ")}
                    </Badge>
                    <Badge className={`${getPriorityBadge(issue.priority)} border`}>
                      <Flag className="w-3 h-3 mr-1" />
                      {issue.priority} priority
                    </Badge>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <h3 className="text-sm font-medium text-foreground mb-2">Description</h3>
                  <div className="text-muted-foreground leading-relaxed">
                    {issue.description || "No description provided."}
                  </div>
                </div>
              </div>
            </Card>

            {/* Full JSON Display */}
            <Card className="p-6 bg-card border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Raw JSON Data</h3>
              <div className="bg-muted/30 rounded-lg p-4 border border-border">
                <pre className="text-sm text-foreground overflow-x-auto">
                  <code>{JSON.stringify(issue, null, 2)}</code>
                </pre>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Issue Metadata */}
            <Card className="p-6 bg-card border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Issue Information</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Assignee</p>
                    <p className="text-sm text-muted-foreground">{issue.assignee || "Unassigned"}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Created</p>
                    <p className="text-sm text-muted-foreground">{formatDate(issue.createdAt)}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Last Updated</p>
                    <p className="text-sm text-muted-foreground">{formatDate(issue.updatedAt)}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Status History */}
            <Card className="p-6 bg-card border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Status History</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg border border-border">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Issue created</p>
                    <p className="text-xs text-muted-foreground">{formatDate(issue.createdAt)}</p>
                  </div>
                </div>

                {issue.status !== "open" && (
                  <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg border border-border">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        Status changed to {issue.status.replace("-", " ")}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(issue.updatedAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6 bg-card border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start border-border bg-transparent">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Issue
                </Button>
                <Button variant="outline" className="w-full justify-start border-border bg-transparent">
                  <Activity className="w-4 h-4 mr-2" />
                  Change Status
                </Button>
                <Button variant="outline" className="w-full justify-start border-border bg-transparent">
                  <User className="w-4 h-4 mr-2" />
                  Reassign
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
