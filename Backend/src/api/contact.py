from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel, EmailStr
import smtplib
from email.mime.text import MIMEText
import os

router = APIRouter()

# Modèle pour les données du contact
class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    message: str

# Fonction d'envoi d'email
def send_email_notification(name: str, email: str, message: str):
    sender = os.getenv("CONTACT_SENDER_EMAIL")
    recipient = os.getenv("CONTACT_RECEIVER_EMAIL", sender)
    app_password = os.getenv("CONTACT_EMAIL_PASSWORD")

    if not sender or not app_password:
        raise HTTPException(status_code=500, detail="Email configuration missing on server.")

    subject = f"New contact message from {name}"
    body = f"From: {name} <{email}>\n\n{message}"

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = recipient

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender, app_password)
            server.sendmail(sender, recipient, msg.as_string())
    except Exception as e:
        print("Email sending failed:", e)
        raise HTTPException(status_code=500, detail="Failed to send email.")

# Endpoint /contact
@router.post("/contact")
def contact(message: ContactMessage, background_tasks: BackgroundTasks):
    background_tasks.add_task(
        send_email_notification,
        message.name,
        message.email,
        message.message,
    )
    return {"detail": "Message sent successfully"}
