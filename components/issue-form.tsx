"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, X } from "lucide-react"
import { apiClient, type Issue } from "@/lib/api"

interface IssueFormProps {
  issue?: Issue | null
  onClose: () => void
}

export function IssueForm({ issue, onClose }: IssueFormProps) {
  const [formData, setFormData] = useState({
    title: issue?.title || "",
    description: issue?.description || "",
    status: issue?.status || "open",
    priority: issue?.priority || "medium",
    assignee: issue?.assignee || "",
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isEditing = !!issue

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = "Title is required"
    }

    if (!formData.status) {
      newErrors.status = "Status is required"
    }

    if (!formData.priority) {
      newErrors.priority = "Priority is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      if (isEditing) {
        await apiClient.updateIssue(issue.id, formData)
      } else {
        await apiClient.createIssue(formData)
      }

      onClose()
    } catch (error) {
      console.error("Error saving issue:", error)
      setErrors({ submit: "Failed to save issue. Please try again." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onClose} className="hover:bg-muted">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Issues
            </Button>
            <div className="h-6 w-px bg-border" />
            <div>
              <h1 className="text-2xl font-semibold text-foreground">
                {isEditing ? "Edit Issue" : "Create New Issue"}
              </h1>
              {isEditing && <p className="text-sm text-muted-foreground font-mono">ID: {issue.id}</p>}
            </div>
          </div>
        </div>

        {/* Form */}
        <Card className="p-6 bg-card border-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-foreground">
                Title *
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter issue title..."
                className={`bg-input border-border ${errors.title ? "border-red-500" : ""}`}
              />
              {errors.title && <p className="text-sm text-red-400">{errors.title}</p>}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium text-foreground">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Describe the issue in detail..."
                rows={6}
                className="bg-input border-border resize-none"
              />
            </div>

            {/* Status and Priority Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium text-foreground">
                  Status *
                </Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger className={`bg-input border-border ${errors.status ? "border-red-500" : ""}`}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && <p className="text-sm text-red-400">{errors.status}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority" className="text-sm font-medium text-foreground">
                  Priority *
                </Label>
                <Select value={formData.priority} onValueChange={(value) => handleInputChange("priority", value)}>
                  <SelectTrigger className={`bg-input border-border ${errors.priority ? "border-red-500" : ""}`}>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                {errors.priority && <p className="text-sm text-red-400">{errors.priority}</p>}
              </div>
            </div>

            {/* Assignee */}
            <div className="space-y-2">
              <Label htmlFor="assignee" className="text-sm font-medium text-foreground">
                Assignee
              </Label>
              <Input
                id="assignee"
                value={formData.assignee}
                onChange={(e) => handleInputChange("assignee", e.target.value)}
                placeholder="Enter assignee email..."
                className="bg-input border-border"
              />
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{errors.submit}</p>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="border-border bg-transparent"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Saving..." : isEditing ? "Update Issue" : "Create Issue"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Form Guidelines */}
        <Card className="p-4 bg-muted/30 border-border">
          <h3 className="text-sm font-medium text-foreground mb-2">Guidelines</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Title should be concise and descriptive</li>
            <li>• Use the description to provide detailed context</li>
            <li>• Set appropriate priority based on urgency and impact</li>
            <li>• Assignee should be a valid email address</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
