from typing import Optional
from datetime import datetime
from sqlmodel import Field, SQLModel
from pydantic import EmailStr

class UserBase(SQLModel):
    username: str = Field(index=True, unique=True)
    email: EmailStr = Field(unique=True)
    mobile: str = Field(unique=True, index=True)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_pin: str
    temp_pin_hash: Optional[str] = None
    temp_pin_expiry: Optional[datetime] = None

class UserCreate(UserBase):
    pin: str

class UserRead(UserBase):
    id: int

class PinVerify(SQLModel):
    email: EmailStr
    pin: str

class ForgotPinRequest(SQLModel):
    email: EmailStr

class PinChangeRequest(SQLModel):
    email: EmailStr
    old_pin: str
    new_pin: str
