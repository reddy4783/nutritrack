import os
import logging
from fastapi import HTTPException, status
from fastapi.params import Depends
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
security = HTTPBearer()

class AuthService:
    def __init__(self):
        self.project_id = os.getenv("GOOGLE_CLOUD_PROJECT")
        if not self.project_id:
            logger.warning("GOOGLE_CLOUD_PROJECT environment variable not set")
            try:
                import json
                cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
                if cred_path and os.path.exists(cred_path):
                    with open(cred_path, 'r') as f:
                        creds = json.load(f)
                        self.project_id = creds.get('project_id')
                        if self.project_id:
                            logger.info(f"Project ID loaded from service account: {self.project_id}")
            except Exception as e:
                logger.error(f"Failed to load project ID from service account: {e}")

    async def verify_token(self, credentials: HTTPAuthorizationCredentials = Depends(security)):
        try:
            if not credentials or not credentials.credentials:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid authentication credentials"
                )
            token = credentials.credentials

            auth_req = google_requests.Request()
            decoded_token = id_token.verify_firebase_token(
                token, auth_req)

            if not decoded_token:
                raise ValueError('Invalid token')
                
            uid = decoded_token.get('sub') or decoded_token.get('uid')
            if not uid:
                raise ValueError('User ID not found in token')
                
            return decoded_token
            
        except ValueError as e:
            logger.error(f"Token verification failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid authentication token: {str(e)}"
            )
        except Exception as e:
            logger.error(f"Token verification error: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )
