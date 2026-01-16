from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import os
import sys

# Add the current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Try to import Gemini utils
try:
    from api.gemini_utils import generate_projects_with_gemini, get_project_details_with_gemini
except ImportError:
    generate_projects_with_gemini = lambda x: None
    get_project_details_with_gemini = lambda t, d, s: None

class LocalRouter(BaseHTTPRequestHandler):
    def send_success_response(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def send_error_response(self, status_code, message):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        error_response = {"error": message}
        self.wfile.write(json.dumps(error_response).encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/api/health':
            self.send_success_response({
                "status": "healthy",
                "message": "Buildyn API is running"
            })
        else:
            self.send_error_response(404, "Not Found")

    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))

        if self.path == '/api/projects':
            try:
                tech_stack = [tech.lower().strip() for tech in data.get('tech_stack', [])]
                if not tech_stack:
                    self.send_error_response(400, "Tech stack is required")
                    return

                # Try Gemini first
                result = generate_projects_with_gemini(tech_stack)
                if result:
                    result['ai_generated'] = True
                    self.send_success_response(result)
                    return

                # Fallback to static JSON
                print("Falling back to static JSON data...")
                json_path = os.path.join(os.path.dirname(__file__), 'data', 'projects.json')
                with open(json_path, 'r') as f:
                    project_data = json.load(f)
                
                result = {'ai_generated': False}
                for difficulty in ['easy', 'moderate', 'difficult']:
                    matching_projects = []
                    for project in project_data.get(difficulty, []):
                        if any(tech.lower() in tech_stack for tech in project['tech']):
                            matching_tech = [tech for tech in project['tech'] if tech.lower() in tech_stack]
                            project_copy = project.copy()
                            project_copy['matching_tech'] = matching_tech
                            matching_projects.append(project_copy)
                    result[difficulty] = matching_projects
                
                self.send_success_response(result)
                
            except Exception as e:
                self.send_error_response(500, str(e))
        
        elif self.path == '/api/project-details':
            try:
                title = data.get('title')
                description = data.get('description')
                tech_stack = data.get('tech_stack', [])
                
                if not title or not description:
                    self.send_error_response(400, "Title and description are required")
                    return
                
                # Try to fetch details from Gemini
                details = get_project_details_with_gemini(title, description, tech_stack)
                
                if not details:
                    print(f"Falling back to template for: {title}")
                    # Fallback template if Gemini fails
                    details = {
                        "overview": f"A creative take on {title}. {description}",
                        "buildSteps": [
                            { "title": "Environment Setup", "description": f"Initialize your project and set up the core folder structure for {', '.join(tech_stack)}." },
                            { "title": "Core Logic Implementation", "description": "Develop the primary functionality that handles the main user interactions." },
                            { "title": "UI/UX Development", "description": "Style your application using modern CSS principles to make it look premium." },
                            { "title": "Deployment", "description": "Host your project on a platform like Vercel or GitHub Pages to share it with the world." }
                        ],
                        "skillsLearned": tech_stack + ["Problem Solving", "UI/UX Design"],
                        "timeBreakdown": { "Setup": "2 hours", "Coding": "8 hours", "Review": "2 hours" },
                        "resources": [
                            { "label": "Documentation", "url": "https://developer.mozilla.org/" }
                        ]
                    }
                
                self.send_success_response(details)
                    
            except Exception as e:
                self.send_error_response(500, str(e))
        else:
            self.send_error_response(404, "Not Found")

def run(server_class=HTTPServer, handler_class=LocalRouter, port=5002):
    server_address = ('', port)
    httpd = server_class(server_address, handler_class)
    print(f"Backend API server running on http://localhost:{port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    httpd.server_close()

if __name__ == '__main__':
    run()
