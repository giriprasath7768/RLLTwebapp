from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.database import get_session
from app.models.sticker import UserStickerData
from app.models.user import User

router = APIRouter(prefix="/stickers", tags=["stickers"])

@router.get("/", response_model=list[UserStickerData])
def get_all_sticker_data(session: Session = Depends(get_session)):
    return session.exec(select(UserStickerData)).all()

@router.get("/{user_id}", response_model=UserStickerData)
def get_user_sticker_data(user_id: int, session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    data = session.get(UserStickerData, user_id)
    if not data:
        return UserStickerData(user_id=user_id)
    return data

@router.post("/sync", response_model=UserStickerData)
def sync_user_sticker_data(*, session: Session = Depends(get_session), data: UserStickerData):
    user = session.get(User, data.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db_data = session.get(UserStickerData, data.user_id)
    if db_data:
        db_data.selected_isi = data.selected_isi
        db_data.selected_mdl = data.selected_mdl
        db_data.selected_fct = data.selected_fct
        db_data.selected_number_after = data.selected_number_after
        db_data.selected_color_index = data.selected_color_index
        db_data.is_submitted = data.is_submitted
        db_data.start_date_millis = data.start_date_millis
        db_data.captured_day_limit = data.captured_day_limit
        session.add(db_data)
        session.commit()
        session.refresh(db_data)
        return db_data
    else:
        session.add(data)
        session.commit()
        session.refresh(data)
        return data
