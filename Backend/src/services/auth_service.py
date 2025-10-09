from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from ..models.user import User
from ..schemas.user import TokenData
from ..utils.security import (
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    create_access_token
)

class AuthService:
    def __init__(self, db: Session):
        self.db = db

    def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """
        Authenticate user by username and password
        """
        # Try to find user by username first
        user = self.db.query(User).filter(User.username == username).first()
        if not user:
            # If not found, try email
            user = self.db.query(User).filter(User.email == username).first()
            if not user:
                return None
        
        if user.password != password:  # Compare password directly
            return None
        return user

    def create_access_token_for_user(self, user: User) -> str:
        """
        Create access token for authenticated user
        """
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        return create_access_token(
            data={"sub": user.username},  # Use username as token subject
            expires_delta=access_token_expires
        )

    def get_current_user(self, token: str) -> Optional[User]:
        """
        Get current user from token
        """
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            username: str = payload.get("sub")
            if username is None:
                return None
            token_data = TokenData(username=username)
        except JWTError:
            return None
        
        user = self.db.query(User).filter(User.username == token_data.username).first()
        if user is None:
            return None
        return user 