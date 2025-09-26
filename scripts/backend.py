from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import uuid
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# In-memory storage for issues (in production, you'd use a database)
issues_db = []

# Sample data for testing
sample_issues = [
    {
        "id": str(uuid.uuid4()),
        "title": "Fix login bug",
        "description": "Users cannot log in with special characters in password",
        "status": "open",
        "priority": "high",
        "assignee": "john.doe@example.com",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-16T14:20:00Z"
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Add dark mode support",
        "description": "Implement dark mode theme across the application",
        "status": "in-progress",
        "priority": "medium",
        "assignee": "jane.smith@example.com",
        "createdAt": "2024-01-10T09:15:00Z",
        "updatedAt": "2024-01-18T11:45:00Z"
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Update documentation",
        "description": "Update API documentation with new endpoints",
        "status": "closed",
        "priority": "low",
        "assignee": "bob.wilson@example.com",
        "createdAt": "2024-01-05T16:00:00Z",
        "updatedAt": "2024-01-20T13:30:00Z"
    }
]

# Initialize with sample data
issues_db.extend(sample_issues)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "ok"})

@app.route('/issues', methods=['GET'])
def get_issues():
    """Get all issues with optional search, filtering, sorting, and pagination"""
    # Get query parameters
    search = request.args.get('search', '').lower()
    status_filter = request.args.get('status', '')
    priority_filter = request.args.get('priority', '')
    assignee_filter = request.args.get('assignee', '')
    sort_by = request.args.get('sortBy', 'updatedAt')
    sort_order = request.args.get('sortOrder', 'desc')
    page = int(request.args.get('page', 1))
    page_size = int(request.args.get('pageSize', 10))
    
    # Start with all issues
    filtered_issues = issues_db.copy()
    
    # Apply search filter
    if search:
        filtered_issues = [issue for issue in filtered_issues 
                         if search in issue['title'].lower() or search in issue['description'].lower()]
    
    # Apply status filter
    if status_filter:
        filtered_issues = [issue for issue in filtered_issues if issue['status'] == status_filter]
    
    # Apply priority filter
    if priority_filter:
        filtered_issues = [issue for issue in filtered_issues if issue['priority'] == priority_filter]
    
    # Apply assignee filter
    if assignee_filter:
        filtered_issues = [issue for issue in filtered_issues if issue['assignee'] == assignee_filter]
    
    # Apply sorting
    reverse_sort = sort_order == 'desc'
    if sort_by in ['createdAt', 'updatedAt']:
        filtered_issues.sort(key=lambda x: x[sort_by], reverse=reverse_sort)
    else:
        filtered_issues.sort(key=lambda x: x.get(sort_by, ''), reverse=reverse_sort)
    
    # Apply pagination
    total_count = len(filtered_issues)
    start_index = (page - 1) * page_size
    end_index = start_index + page_size
    paginated_issues = filtered_issues[start_index:end_index]
    
    return jsonify({
        "issues": paginated_issues,
        "pagination": {
            "page": page,
            "pageSize": page_size,
            "totalCount": total_count,
            "totalPages": (total_count + page_size - 1) // page_size
        }
    })

@app.route('/issues/<issue_id>', methods=['GET'])
def get_issue(issue_id):
    """Get a single issue by ID"""
    issue = next((issue for issue in issues_db if issue['id'] == issue_id), None)
    if not issue:
        return jsonify({"error": "Issue not found"}), 404
    return jsonify(issue)

@app.route('/issues', methods=['POST'])
def create_issue():
    """Create a new issue"""
    data = request.get_json()
    
    # Validate required fields
    if not data or not data.get('title'):
        return jsonify({"error": "Title is required"}), 400
    
    # Create new issue with auto-generated fields
    new_issue = {
        "id": str(uuid.uuid4()),
        "title": data['title'],
        "description": data.get('description', ''),
        "status": data.get('status', 'open'),
        "priority": data.get('priority', 'medium'),
        "assignee": data.get('assignee', ''),
        "createdAt": datetime.utcnow().isoformat() + 'Z',
        "updatedAt": datetime.utcnow().isoformat() + 'Z'
    }
    
    issues_db.append(new_issue)
    return jsonify(new_issue), 201

@app.route('/issues/<issue_id>', methods=['PUT'])
def update_issue(issue_id):
    """Update an existing issue"""
    issue = next((issue for issue in issues_db if issue['id'] == issue_id), None)
    if not issue:
        return jsonify({"error": "Issue not found"}), 404
    
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    # Update fields if provided
    if 'title' in data:
        issue['title'] = data['title']
    if 'description' in data:
        issue['description'] = data['description']
    if 'status' in data:
        issue['status'] = data['status']
    if 'priority' in data:
        issue['priority'] = data['priority']
    if 'assignee' in data:
        issue['assignee'] = data['assignee']
    
    # Always update the updatedAt timestamp
    issue['updatedAt'] = datetime.utcnow().isoformat() + 'Z'
    
    return jsonify(issue)

if __name__ == '__main__':
    print("Starting Issue Tracker Backend...")
    print("Available endpoints:")
    print("  GET /health")
    print("  GET /issues")
    print("  GET /issues/<id>")
    print("  POST /issues")
    print("  PUT /issues/<id>")
    print("\nServer running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
