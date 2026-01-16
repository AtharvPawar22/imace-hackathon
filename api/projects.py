from http.server import BaseHTTPRequestHandler
import json
import os
import sys

# Add current dir to path for Vercel
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from api.gemini_utils import generate_projects_with_gemini
except ImportError:
    generate_projects_with_gemini = lambda x: None

class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_POST(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode('utf-8'))
            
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
            json_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'projects.json')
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
