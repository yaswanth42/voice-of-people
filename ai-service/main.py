from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from textblob import TextBlob
import re
import random
import nltk

# Ensure corpora are downloaded for TextBlob
nltk.download('punkt', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('punkt_tab', quiet=True)

app = FastAPI(title="Voice of the People - AI Service")

class TextRequest(BaseModel):
    text: str

class ComplaintParseRequest(BaseModel):
    text: str

# Comprehensive categorization mapping
def categorize_text(text: str) -> str:
    text = text.lower()
    if any(word in text for word in ['road', 'pothole', 'street', 'highway', 'traffic', 'bridge', 'pavement']):
        return "Transportation & Roads"
    if any(word in text for word in ['water', 'pipe', 'leak', 'supply', 'plumbing', 'drainage', 'sewage']):
        return "Water Supply"
    if any(word in text for word in ['power', 'electricity', 'outage', 'wire', 'light', 'pole', 'transformer']):
        return "Power & Electricity"
    if any(word in text for word in ['garbage', 'trash', 'waste', 'clean', 'dump', 'dustbin', 'sanitation']):
        return "Waste & Sanitation"
    if any(word in text for word in ['police', 'crime', 'safety', 'theft', 'robbery', 'security', 'harassment']):
        return "Public Safety"
    if any(word in text for word in ['hospital', 'clinic', 'doctor', 'health', 'medical', 'ambulance', 'disease']):
        return "Health Services"
    if any(word in text for word in ['park', 'tree', 'garden', 'recreation', 'playground', 'greenery']):
        return "Parks & Recreation"
    if any(word in text for word in ['school', 'college', 'teacher', 'education', 'student', 'class']):
        return "Education"
    return "Other"

def determine_priority(text: str, sentiment_polarity: float) -> str:
    text = text.lower()
    if 'emergency' in text or 'danger' in text or 'accident' in text or 'critical' in text:
        return "Critical"
    
    # Negative sentiment implies higher frustration
    if sentiment_polarity < -0.5:
        return "High"
    elif sentiment_polarity < 0:
        return "Medium"
    else:
        return "Low"

@app.post("/predict/category")
async def predict_category(req: TextRequest):
    category = categorize_text(req.text)
    return {"category": category}

@app.post("/predict/sentiment")
async def predict_sentiment(req: TextRequest):
    blob = TextBlob(req.text)
    polarity = blob.sentiment.polarity
    
    if polarity > 0.1:
        sentiment = "Positive"
    elif polarity < -0.1:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"
        
    return {"sentiment": sentiment, "score": polarity}

@app.post("/predict/priority")
async def predict_priority(req: TextRequest):
    blob = TextBlob(req.text)
    polarity = blob.sentiment.polarity
    priority = determine_priority(req.text, polarity)
    return {"priority": priority}

@app.post("/parse-chat")
async def parse_chat(req: ComplaintParseRequest):
    # This is a mock for extracting structured data from unstructured text
    # In production, this should call an LLM (OpenAI/Gemini/Local LLM)
    text = req.text
    category = categorize_text(text)
    
    # Attempt to find location-like words (very naive mock)
    location = "Unknown Location"
    words = text.split()
    if "near" in text.lower():
        idx = text.lower().find("near")
        location_text = text[idx:]
        location = location_text[:30] # take next 30 chars
    
    return {
        "title": f"{category} Issue reported via Assistant",
        "description": text,
        "location": location,
        "category": category
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
