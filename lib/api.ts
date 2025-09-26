// API client for Issue Tracker backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api"

export interface Issue {
  id: string
  title: string
  description: string
  status: "open" | "in-progress" | "closed"
  priority: "low" | "medium" | "high"
  assignee: string
  createdAt: string
  updatedAt: string
}

export interface IssuesResponse {
  issues: Issue[]
  pagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
}

export interface IssueFilters {
  search?: string
  status?: string
  priority?: string
  assignee?: string
  sortBy?: string
  sortOrder?: "asc" | "desc"
  page?: number
  pageSize?: number
}

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      throw error
    }
  }

  async getHealth(): Promise<{ status: string }> {
    return this.request("/health")
  }

  async getIssues(filters: IssueFilters = {}): Promise<IssuesResponse> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, value.toString())
      }
    })

    const queryString = params.toString()
    const endpoint = queryString ? `/issues?${queryString}` : "/issues"

    return this.request<IssuesResponse>(endpoint)
  }

  async getIssue(id: string): Promise<Issue> {
    return this.request<Issue>(`/issues/${id}`)
  }

  async createIssue(issue: Omit<Issue, "id" | "createdAt" | "updatedAt">): Promise<Issue> {
    return this.request<Issue>("/issues", {
      method: "POST",
      body: JSON.stringify(issue),
    })
  }

  async updateIssue(id: string, issue: Partial<Omit<Issue, "id" | "createdAt" | "updatedAt">>): Promise<Issue> {
    return this.request<Issue>(`/issues/${id}`, {
      method: "PUT",
      body: JSON.stringify(issue),
    })
  }
}

export const apiClient = new ApiClient()
