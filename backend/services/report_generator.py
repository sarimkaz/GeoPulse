import google.generativeai as genai
from config import settings

# Initialize Gemini (Free Tier)
genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

REPORT_PROMPTS = {
    "ceo_brief": "Generate a 1-page CEO intelligence brief on current geopolitical risks and their business impact. Be concise, executive-grade.",
    "risk_assessment": "Generate a comprehensive risk assessment report covering all active geopolitical threats and quantified business risks.",
    "supply_chain": "Generate a supply chain disruption analysis covering current threats to global trade routes, ports, and logistics.",
    "energy": "Generate an energy market intelligence report covering oil, gas, and electricity supply risks from current geopolitical events.",
}

def generate_geopolitical_report(report_type: str, context: str = "") -> str:
    """
    Core engine function that takes a report type and optional context,
    pings the Gemini API, and returns a fully formatted text report.
    """
    # Fallback to ceo_brief if an invalid type is passed
    base_prompt = REPORT_PROMPTS.get(report_type, REPORT_PROMPTS["ceo_brief"])
    
    full_prompt = f"""
    You are a strategic intelligence analyst at a top-tier risk consulting firm. 
    Generate a professional, data-driven executive report based on this directive:
    
    {base_prompt}
    
    Additional Context Provided:
    {context if context else "No additional context provided."}
    
    Format the output beautifully using Markdown with clear sections, bullet points, and high-impact terminology.
    """
    
    try:
        response = model.generate_content(full_prompt)
        return response.text
    except Exception as e:
        return f"Error generating report via Gemini engine: {str(e)}"