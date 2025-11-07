from pydantic import BaseModel, EmailStr, ConfigDict

class UserBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    email: EmailStr
    username: str

class PasswordChange(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    current_password: str
    new_password: str

class User(UserBase):
    id: int
    is_active: bool

class Token(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    access_token: str
    token_type: str

class TokenData(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    username: str | None = None 