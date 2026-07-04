import os
import json
import logging
from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from pypdf import PdfReader
import google.generativeai as genai
from dotenv import load_dotenv

import models
from database import engine, get_db

load_dotenv(override=True)

# Setup logging
log_level_str = os.getenv("LOG_LEVEL", "INFO").upper()
log_level = getattr(logging, log_level_str, logging.INFO)
log_dir = os.getenv("LOG_DIR", "logs")
if not os.path.exists(log_dir):
    os.makedirs(log_dir)

logging.basicConfig(
    level=log_level,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.FileHandler(os.path.join(log_dir, "app.log")),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("interview_api")

models.Base.metadata.create_all(bind=engine)

debug_mode = os.getenv("DEBUG", "true").lower() == "true"
app = FastAPI(debug=debug_mode)

# Load CORS origins
allowed_origins_str = os.getenv("ALLOWED_ORIGINS", '["*"]')
try:
    allowed_origins = json.loads(allowed_origins_str)
    if not isinstance(allowed_origins, list):
        allowed_origins = ["*"]
except Exception:
    allowed_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini_model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel(gemini_model_name)

class StartSessionResponse(BaseModel):
    session_id: int
    message: str

class QuestionResponse(BaseModel):
    question_id: int
    question_text: str
    is_finished: bool

class AnswerSubmission(BaseModel):
    question_id: int
    user_answer: str

class EvaluationResponse(BaseModel):
    score: int
    feedback: str

class TopicAnalysis(BaseModel):
    topic: str
    score: int
    proficiency: str
    needs_improvement: bool
    reason: str

class TopicsAnalysisResponse(BaseModel):
    analysis: list[TopicAnalysis]

@app.post("/upload", response_model=StartSessionResponse)
async def upload_resume(
    difficulty: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    # Validate file size
    max_file_size = int(os.getenv("MAX_FILE_SIZE", 10485760))
    try:
        if hasattr(file, "size") and file.size is not None:
            file_size = file.size
        else:
            file.file.seek(0, os.SEEK_END)
            file_size = file.file.tell()
            file.file.seek(0)
            
        if file_size > max_file_size:
            raise HTTPException(
                status_code=400, 
                detail=f"File size exceeds the limit of {max_file_size} bytes."
            )
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Failed to verify file size: {e}")

    try:
        reader = PdfReader(file.file)
        resume_text = ""
        for page in reader.pages:
            resume_text += page.extract_text()
    except Exception as e:
        logger.error(f"Could not read PDF file: {e}")
        raise HTTPException(status_code=500, detail="Could not read PDF file.")
    
    session = models.InterviewSession(resume_text=resume_text, difficulty=difficulty)
    db.add(session)
    db.commit()
    db.refresh(session)
    
    logger.info(f"Started new session {session.id} with difficulty {difficulty}")
    return StartSessionResponse(session_id=session.id, message="Session started successfully.")

@app.post("/generate_question/{session_id}", response_model=QuestionResponse)
async def generate_question(session_id: int, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    qas = db.query(models.QuestionAnswer).filter(models.QuestionAnswer.session_id == session_id).all()
    
    max_questions = int(os.getenv("MAX_QUESTIONS", 10))
    if len(qas) >= max_questions:
        logger.info(f"Session {session_id} completed (reached {max_questions} questions limit)")
        return QuestionResponse(question_id=-1, question_text="", is_finished=True)
    
    history_text = "\n".join([f"Q: {qa.question_text}\nA: {qa.user_answer}" for qa in qas if qa.user_answer])
    
    prompt = f"""
    You are an AI Interviewer conducting a technical interview. 
    The candidate's difficulty level is {session.difficulty}.
    Here is the candidate's resume:
    {session.resume_text}
    
    Here is the interview history so far:
    {history_text}
    
    Ask ONE relevant interview question based on their resume and the chosen difficulty. Do not include any other text, just the question.
    """
    
    try:
        response = model.generate_content(prompt)
        question_text = response.text.strip()
    except Exception as e:
        logger.error(f"Failed to generate question from Gemini model: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate question from Gemini ({gemini_model_name})")
        
    new_qa = models.QuestionAnswer(session_id=session_id, question_text=question_text)
    db.add(new_qa)
    db.commit()
    db.refresh(new_qa)
    
    logger.info(f"Generated question {new_qa.id} for session {session_id}")
    return QuestionResponse(question_id=new_qa.id, question_text=new_qa.question_text, is_finished=False)


@app.post("/submit_answer", response_model=EvaluationResponse)
async def submit_answer(submission: AnswerSubmission, db: Session = Depends(get_db)):
    min_answer_len = int(os.getenv("MIN_ANSWER_LENGTH", 5))
    max_answer_len = int(os.getenv("MAX_ANSWER_LENGTH", 10000))
    
    if len(submission.user_answer) < min_answer_len:
        raise HTTPException(
            status_code=400, 
            detail=f"Answer is too short. Minimum required length is {min_answer_len} characters."
        )
    if len(submission.user_answer) > max_answer_len:
        raise HTTPException(
            status_code=400, 
            detail=f"Answer exceeds maximum allowed length of {max_answer_len} characters."
        )

    qa = db.query(models.QuestionAnswer).filter(models.QuestionAnswer.id == submission.question_id).first()
    if not qa:
        raise HTTPException(status_code=404, detail="Question not found")
        
    qa.user_answer = submission.user_answer
    
    prompt = f"""
    Evaluate the following answer to an interview question out of 10.
    Question: {qa.question_text}
    Answer: {submission.user_answer}
    
    Return your evaluation strictly in the following format:
    Score: <number from 0 to 10>
    Feedback: <brief feedback>
    """
    
    try:
        response = model.generate_content(prompt)
        eval_text = response.text.strip()
        
        score_line = [line for line in eval_text.split('\n') if 'Score:' in line]
        feedback_line = [line for line in eval_text.split('\n') if 'Feedback:' in line]
        
        score = 0
        if score_line:
            score_str = score_line[0].split('Score:')[1].strip()
            score = int(score_str.split('/')[0].strip()) if '/' in score_str else int(score_str)
            
        feedback = feedback_line[0].split('Feedback:')[1].strip() if feedback_line else "No feedback provided."
        
    except Exception as e:
        logger.error(f"Error processing evaluation from Gemini: {e}")
        score = 5
        feedback = "Error processing evaluation."
        
    qa.score = score
    qa.feedback = feedback
    db.commit()
    
    logger.info(f"Evaluated answer for question {qa.id}. Score: {score}")
    return EvaluationResponse(score=score, feedback=feedback)

@app.get("/results/{session_id}")
async def get_results(session_id: int, db: Session = Depends(get_db)):
    qas = db.query(models.QuestionAnswer).filter(models.QuestionAnswer.session_id == session_id).all()
    results = []
    for qa in qas:
        results.append({
            "question": qa.question_text,
            "answer": qa.user_answer,
            "score": qa.score,
            "feedback": qa.feedback
        })
    return {"results": results}

@app.get("/config")
async def get_config():
    return {
        "max_questions": int(os.getenv("MAX_QUESTIONS", 10)),
        "min_answer_length": int(os.getenv("MIN_ANSWER_LENGTH", 5)),
        "max_answer_length": int(os.getenv("MAX_ANSWER_LENGTH", 10000)),
        "max_file_size": int(os.getenv("MAX_FILE_SIZE", 10485760))
    }

@app.get("/analyze_topics/{session_id}", response_model=TopicsAnalysisResponse)
async def analyze_topics(session_id: int, db: Session = Depends(get_db)):
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    qas = db.query(models.QuestionAnswer).filter(models.QuestionAnswer.session_id == session_id).all()
    if not qas:
        raise HTTPException(status_code=400, detail="No interview questions found for this session")

    # Format QA history
    qas_text = ""
    for idx, qa in enumerate(qas):
        qas_text += f"Q{idx+1}: {qa.question_text}\n"
        qas_text += f"A{idx+1}: {qa.user_answer or 'No answer provided.'}\n"
        qas_text += f"Score: {qa.score or 0}/10\n\n"

    prompt = f"""
    You are an expert technical interviewer and career coach.
    Analyze the technical interview results below and group them into specific conceptual topics or skills (e.g. 'SQL Querying', 'System Design', 'React State Management', etc.).
    For each topic identified:
    1. Provide the topic name.
    2. Provide an average score for that topic (from 0 to 10).
    3. State their proficiency category: "Needs Practice" (score < 6), "Good" (6 to 8), or "Strong" (9 to 10).
    4. Set `needs_improvement` to true if the score is less than 7, otherwise false.
    5. Provide a brief, actionable recommendation/reason (1-2 sentences) on what they should study or what they did well.

    Here is the interview history (questions, user answers, and scores):
    {qas_text}

    Return your output strictly as a JSON object matching this structure:
    {{
      "analysis": [
        {{
          "topic": "Topic Name",
          "score": 8,
          "proficiency": "Good",
          "needs_improvement": false,
          "reason": "Detailed comment."
        }}
      ]
    }}
    Do not wrap the JSON in markdown code blocks. Return ONLY the raw JSON string.
    """

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        data = json.loads(text)
        return data
    except Exception as e:
        logger.error(f"Failed to analyze topics for session {session_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse topic proficiency analysis.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
