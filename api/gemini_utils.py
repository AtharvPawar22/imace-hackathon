import google.generativeai as genai
import os
import json

# Configure the Gemini API
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def generate_projects_with_gemini(tech_stack):
    """Generates project ideas using Gemini API."""
    if not api_key:
        return None
    
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    You are a senior developer mentor. Generate 3 unique project ideas for each difficulty level (easy, moderate, difficult) based on the user's tech stack: {', '.join(tech_stack)}.
    
    For each project, provide:
    - title: catchy, memorable name
    - description: 2-3 sentences explaining the project
    - tech: array of technologies used (ensure they align with the user's stack or are logical additions)
    - funFactor: why this project is enjoyable to build
    - learningOutcome: key skills the user will gain
    - estimatedHours: realistic time to complete (just the number)
    
    Format the response as a valid JSON object with keys "easy", "moderate", "difficult", each containing an array of 3 project objects.
    Do not include any extra text or markdown formatting outside the JSON.
    """
    
    try:
        response = model.generate_content(prompt)
        # Clean potential markdown formatting
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        
        return json.loads(text.strip())
    except Exception as e:
        print(f"Gemini API Error: {str(e)}")
        return None

def get_project_details_with_gemini(project_title, project_description, tech_stack):
    """Generates detailed build guidance for a specific project."""
    if not api_key:
        return None
    
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    prompt = f"""
    The user wants to build the following project:
    Title: {project_title}
    Description: {project_description}
    Tech Stack: {', '.join(tech_stack)}
    
    Provide a detailed build guide in JSON format:
    {{
        "overview": "3-4 sentences on why this project is valuable and what problem it solves.",
        "buildSteps": [
            {{ "title": "Step title", "description": "Detailed description of what to do in this step." }}
        ],
        "skillsLearned": [ "Skill 1", "Skill 2" ],
        "timeBreakdown": {{ "Planning": "X hours", "Development": "Y hours", "Polishing": "Z hours" }},
        "resources": [ {{ "label": "Resource name", "url": "URL to documentation or tutorial" }} ]
    }}
    
    Generate 5-7 actionable build steps. Provide real documentation URLs for the resources where possible.
    Do not include any extra text or markdown formatting outside the JSON.
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
            
        return json.loads(text.strip())
    except Exception as e:
        print(f"Gemini API Error: {str(e)}")
        return None
