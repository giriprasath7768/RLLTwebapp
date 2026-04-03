from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.database import get_session
from app.models.user import User, UserRead, UserCreate, PinVerify, ForgotPinRequest, PinChangeRequest
import bcrypt
import random
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/users", tags=["users"])

@router.post("/register", response_model=UserRead)
def register_user(*, session: Session = Depends(get_session), user: UserCreate):
    db_user = session.exec(select(User).where(User.username == user.username)).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    db_user_email = session.exec(select(User).where(User.email == user.email)).first()
    if db_user_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user_mobile = session.exec(select(User).where(User.mobile == user.mobile)).first()
    if db_user_mobile:
        raise HTTPException(status_code=400, detail="Mobile number already registered")
    
    hashed_pin = bcrypt.hashpw(user.pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Safely convert to dictionary and manually append the hashed pin
    user_data = user.dict(exclude={"pin"})
    new_user = User(**user_data, hashed_pin=hashed_pin)
    
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    return new_user

@router.post("/verify-pin")
def verify_pin(*, session: Session = Depends(get_session), verify_data: PinVerify):
    db_user = session.exec(select(User).where(User.email == verify_data.email)).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check regular pin
    if bcrypt.checkpw(verify_data.pin.encode('utf-8'), db_user.hashed_pin.encode('utf-8')):
        return {
            "success": True, "message": "PIN verified successfully", 
            "user": {"id": db_user.id, "username": db_user.username, "email": db_user.email, "mobile": db_user.mobile}
        }
    
    # Check temporary pin
    if db_user.temp_pin_hash and db_user.temp_pin_expiry:
        if datetime.now(timezone.utc) <= db_user.temp_pin_expiry.replace(tzinfo=timezone.utc):
            if bcrypt.checkpw(verify_data.pin.encode('utf-8'), db_user.temp_pin_hash.encode('utf-8')):
                return {
                    "success": True, "message": "Temporary PIN verified successfully",
                    "user": {"id": db_user.id, "username": db_user.username, "email": db_user.email, "mobile": db_user.mobile}
                }
        
    raise HTTPException(status_code=401, detail="Invalid or expired PIN")

@router.post("/forgot-pin")
def forgot_pin(*, session: Session = Depends(get_session), request: ForgotPinRequest):
    db_user = session.exec(select(User).where(User.email == request.email)).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Email not found")
        
    # Generate random 4 digit PIN
    temp_pin = str(random.randint(0, 9999)).zfill(4)
    hashed_temp_pin = bcrypt.hashpw(temp_pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    db_user.temp_pin_hash = hashed_temp_pin
    db_user.temp_pin_expiry = datetime.now(timezone.utc) + timedelta(minutes=15)
    
    session.add(db_user)
    session.commit()
    
    # Mock Email delivery
    print(f"--- MOCK EMAIL --- Sent to {db_user.email}: Your temporary PIN is {temp_pin}")
    
    return {
        "message": "Temporary PIN sent successfully.", 
        "temp_pin": temp_pin, 
        "user": {"id": db_user.id, "username": db_user.username, "email": db_user.email, "mobile": db_user.mobile}
    }

@router.post("/change-pin")
def change_pin(*, session: Session = Depends(get_session), request: PinChangeRequest):
    db_user = session.exec(select(User).where(User.email == request.email)).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    pin_matched = False
    
    # Check regular pin first
    if bcrypt.checkpw(request.old_pin.encode('utf-8'), db_user.hashed_pin.encode('utf-8')):
        pin_matched = True
        
    # Check temporary pin if regular didn't match
    if not pin_matched and db_user.temp_pin_hash and db_user.temp_pin_expiry:
        if datetime.now(timezone.utc) <= db_user.temp_pin_expiry.replace(tzinfo=timezone.utc):
            if bcrypt.checkpw(request.old_pin.encode('utf-8'), db_user.temp_pin_hash.encode('utf-8')):
                pin_matched = True
                
    if not pin_matched:
        raise HTTPException(status_code=401, detail="Current MPIN is incorrect")
        
    new_hashed_pin = bcrypt.hashpw(request.new_pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    db_user.hashed_pin = new_hashed_pin
    
    # Invalidate temporary PIN so it can't be reused
    db_user.temp_pin_hash = None
    db_user.temp_pin_expiry = None
    
    session.add(db_user)
    session.commit()
    
    return {"message": "MPIN changed successfully"}

@router.get("/", response_model=list[UserRead])
def read_users(*, session: Session = Depends(get_session)):
    users = session.exec(select(User)).all()
    return users
