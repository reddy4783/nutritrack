import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv
import logging
from datetime import datetime

load_dotenv()

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.email_address = os.getenv("EMAIL_ADDRESS", "devendrapg1234@gmail.com")
        self.email_password = os.getenv("EMAIL_PASSWORD", "tqrswzlnzabbkmiw")
        
        if not self.email_address or not self.email_password:
            logger.warning("Email credentials not configured. Email functionality will be disabled.")
    
    async def send_email(self, to_email: str, subject: str, html_content: str, text_content: str = None):
        """Send an email with both HTML and text content"""
        if not self.email_address or not self.email_password:
            logger.warning("Email not sent - credentials not configured")
            return
        
        try:
            # Create message
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = self.email_address
            msg["To"] = to_email
            
            # Add text and HTML parts
            if text_content:
                text_part = MIMEText(text_content, "plain")
                msg.attach(text_part)
            
            html_part = MIMEText(html_content, "html")
            msg.attach(html_part)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.email_address, self.email_password)
                server.send_message(msg)
            
            logger.info(f"Email sent successfully to {to_email}")
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            raise
    
    async def send_welcome_email(self, user_email: str, user_name: str):
        """Send welcome email to new user"""
        subject = "Welcome to NutriTrack! 🎉"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to NutriTrack</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .button {{ display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
                .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to NutriTrack!</h1>
                    <p>Your journey to better health starts now</p>
                </div>
                <div class="content">
                    <h2>Hi {user_name}! 👋</h2>
                    <p>Thank you for joining NutriTrack! We're excited to help you on your health and nutrition journey.</p>
                    
                    <h3>What's Next?</h3>
                    <ul>
                        <li>✅ Complete your profile setup</li>
                        <li>🍎 Get your personalized meal plan</li>
                        <li>📊 Start tracking your progress</li>
                        <li>🎯 Achieve your health goals</li>
                    </ul>
                    
                    <p>Our AI-powered platform will provide you with personalized nutrition recommendations, meal plans, and insights to help you reach your health goals.</p>
                    
                    <a href="http://localhost:3000/dashboard" class="button">Go to Dashboard</a>
                    
                    <p>If you have any questions, feel free to reach out to our support team. We're here to help!</p>
                    
                    <p>Best regards,<br>The NutriTrack Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 NutriTrack. All rights reserved.</p>
                    <p>This email was sent to {user_email}</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Welcome to NutriTrack!
        
        Hi {user_name}!
        
        Thank you for joining NutriTrack! We're excited to help you on your health and nutrition journey.
        
        What's Next?
        - Complete your profile setup
        - Get your personalized meal plan
        - Start tracking your progress
        - Achieve your health goals
        
        Our AI-powered platform will provide you with personalized nutrition recommendations, meal plans, and insights to help you reach your health goals.
        
        Visit your dashboard: http://localhost:3000/dashboard
        
        If you have any questions, feel free to reach out to our support team. We're here to help!
        
        Best regards,
        The NutriTrack Team
        """
        
        await self.send_email(user_email, subject, html_content, text_content)
    
    async def send_login_notification(self, user_email: str, ip_address: str):
        """Send login notification email"""
        subject = "NutriTrack Login Notification"
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Login Notification</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .info-box {{ background: white; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0; }}
                .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🔐 Login Notification</h1>
                </div>
                <div class="content">
                    <p>Hello!</p>
                    <p>We wanted to let you know that your NutriTrack account was accessed.</p>
                    
                    <div class="info-box">
                        <h3>Login Details:</h3>
                        <p><strong>Time:</strong> {current_time}</p>
                        <p><strong>IP Address:</strong> {ip_address}</p>
                        <p><strong>Email:</strong> {user_email}</p>
                    </div>
                    
                    <p>If this was you, no action is needed. If you didn't log in, please secure your account immediately by changing your password.</p>
                    
                    <p>Stay healthy!<br>The NutriTrack Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 NutriTrack. All rights reserved.</p>
                    <p>This is an automated security notification.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        NutriTrack Login Notification
        
        Hello!
        
        We wanted to let you know that your NutriTrack account was accessed.
        
        Login Details:
        Time: {current_time}
        IP Address: {ip_address}
        Email: {user_email}
        
        If this was you, no action is needed. If you didn't log in, please secure your account immediately by changing your password.
        
        Stay healthy!
        The NutriTrack Team
        """
        
        await self.send_email(user_email, subject, html_content, text_content)

    async def send_profile_update_email(self, user_email: str, user_name: str):
        """Send profile update confirmation email"""
        subject = "Profile Updated Successfully! ✅"
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Profile Updated</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .success-icon {{ font-size: 48px; margin-bottom: 20px; }}
                .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="success-icon">✅</div>
                    <h1>Profile Updated Successfully!</h1>
                </div>
                <div class="content">
                    <h2>Hi {user_name}! 👋</h2>
                    <p>Your NutriTrack profile has been updated successfully.</p>
                    
                    <div style="background: white; padding: 15px; border-left: 4px solid #10b981; margin: 20px 0;">
                        <h3>Update Details:</h3>
                        <p><strong>Updated at:</strong> {current_time}</p>
                        <p><strong>Account:</strong> {user_email}</p>
                    </div>
                    
                    <p>Your personalized meal plans and recommendations will be updated based on your new information.</p>
                    
                    <p>If you didn't make these changes, please contact our support team immediately.</p>
                    
                    <p>Keep up the great work on your health journey!</p>
                    
                    <p>Best regards,<br>The NutriTrack Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 NutriTrack. All rights reserved.</p>
                    <p>This email was sent to {user_email}</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Profile Updated Successfully!
        
        Hi {user_name}!
        
        Your NutriTrack profile has been updated successfully.
        
        Update Details:
        Updated at: {current_time}
        Account: {user_email}
        
        Your personalized meal plans and recommendations will be updated based on your new information.
        
        If you didn't make these changes, please contact our support team immediately.
        
        Keep up the great work on your health journey!
        
        Best regards,
        The NutriTrack Team
        """
        
        await self.send_email(user_email, subject, html_content, text_content)

    async def send_account_deletion_email(self, user_email: str, user_name: str):
        """Send account deletion confirmation email"""
        subject = "Account Deletion Confirmation - NutriTrack"
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Account Deleted</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .warning-icon {{ font-size: 48px; margin-bottom: 20px; }}
                .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="warning-icon">⚠️</div>
                    <h1>Account Deletion Confirmed</h1>
                </div>
                <div class="content">
                    <h2>Hi {user_name},</h2>
                    <p>Your NutriTrack account has been successfully deleted as requested.</p>
                    
                    <div style="background: white; padding: 15px; border-left: 4px solid #ef4444; margin: 20px 0;">
                        <h3>Deletion Details:</h3>
                        <p><strong>Deleted at:</strong> {current_time}</p>
                        <p><strong>Account:</strong> {user_email}</p>
                    </div>
                    
                    <h3>What happens next:</h3>
                    <ul>
                        <li>✅ All your personal data has been permanently removed</li>
                        <li>✅ Your meal plans and preferences have been deleted</li>
                        <li>✅ Your account cannot be recovered</li>
                        <li>✅ You will no longer receive emails from us</li>
                    </ul>
                    
                    <p>We're sorry to see you go! If you change your mind, you can always create a new account at any time.</p>
                    
                    <p>Thank you for being part of the NutriTrack community. We wish you all the best on your health journey!</p>
                    
                    <p>Best regards,<br>The NutriTrack Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 NutriTrack. All rights reserved.</p>
                    <p>This is the final email you will receive from us.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        Account Deletion Confirmed
        
        Hi {user_name},
        
        Your NutriTrack account has been successfully deleted as requested.
        
        Deletion Details:
        Deleted at: {current_time}
        Account: {user_email}
        
        What happens next:
        - All your personal data has been permanently removed
        - Your meal plans and preferences have been deleted
        - Your account cannot be recovered
        - You will no longer receive emails from us
        
        We're sorry to see you go! If you change your mind, you can always create a new account at any time.
        
        Thank you for being part of the NutriTrack community. We wish you all the best on your health journey!
        
        Best regards,
        The NutriTrack Team
        """
        
        await self.send_email(user_email, subject, html_content, text_content)

# Initialize email service
email_service = EmailService()
