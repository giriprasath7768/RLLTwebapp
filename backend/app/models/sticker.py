from typing import Optional
from sqlmodel import Field, SQLModel
from sqlalchemy import Column, BigInteger

class UserStickerData(SQLModel, table=True):
    user_id: int = Field(primary_key=True, foreign_key="user.id")
    selected_isi: str = "0"
    selected_mdl: str = "1"
    selected_fct: str = "1"
    selected_number_after: str = "0"
    selected_color_index: int = 0
    is_submitted: bool = False
    start_date_millis: int = Field(default=0, sa_column=Column(BigInteger()))
    captured_day_limit: int = 30
